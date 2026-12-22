import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { requireAuth, requireStaff, requireAdmin, AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';
import { RequestStatus } from '@prisma/client';
import { reserveAssetInventory } from '../lib/inventory';

const router = Router();

class InventoryUnavailableError extends Error {}

export const CreateRequestSchema = z.object({
  asset_id: z.string().uuid(),
  quantity: z.number().int().min(1).default(1),
  start_time: z.string().datetime(),
  end_time: z.string().datetime(),
  purpose: z.string().optional(),
}).refine(data => new Date(data.end_time) > new Date(data.start_time), {
  path: ['end_time'],
  message: 'End time must be after start time.',
});

router.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  const requests = await prisma.request.findMany({
    where: { 
      user_id: req.user!.userId,
      tenant_id: req.user!.tenantId 
    },
    include: { asset: true },
    orderBy: { start_time: 'desc' },
  });
  res.json(requests);
});

router.get('/all', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  const requests = await prisma.request.findMany({
    where: { tenant_id: req.user!.tenantId },
    include: { asset: true, user: { select: { name: true, university_id: true } } },
    orderBy: { created_at: 'desc' },
  });
  res.json(requests);
});

router.post('/', requireAuth, async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const data = CreateRequestSchema.parse(req.body);
    const tenant_id = req.user!.tenantId;
    const outcome = await prisma.$transaction(async tx => {
      const asset = await tx.asset.findFirst({
        where: { id: data.asset_id, tenant_id },
      });

      if (!asset) return { kind: 'not-found' as const };

      const reserved = await reserveAssetInventory(tx.asset, asset.id, tenant_id, data.quantity);
      if (!reserved) return { kind: 'insufficient-stock' as const };

      const initialStatus = asset.tier === 'HIGH_VALUE'
        ? RequestStatus.PENDING_DEPT_HEAD
        : RequestStatus.PENDING;

      const request = await tx.request.create({
        data: {
          tenant_id,
          user_id: req.user!.userId,
          asset_id: data.asset_id,
          quantity: data.quantity,
          start_time: new Date(data.start_time),
          end_time: new Date(data.end_time),
          purpose: data.purpose,
          status: initialStatus,
        },
        include: { asset: true },
      });

      await tx.notification.create({
        data: {
          tenant_id,
          user_id: req.user!.userId,
          title: 'Request Submitted',
          message: `You have successfully submitted a request for ${asset.name}.`,
        },
      });

      const admins = await tx.user.findMany({
        where: {
          tenant_id,
          role: 'SUPER_ADMIN',
          id: { not: req.user!.userId },
        },
        select: { id: true },
      });

      if (admins.length > 0) {
        await tx.notification.createMany({
          data: admins.map(admin => ({
            tenant_id,
            user_id: admin.id,
            title: 'New Booking Request',
            message: `A new request for ${asset.name} has been submitted and requires review.`,
          })),
        });
      }

      return { kind: 'created' as const, request };
    });

    if (outcome.kind === 'not-found') {
      return res.status(404).json({ error: 'Asset not found in your organization' });
    }
    if (outcome.kind === 'insufficient-stock') {
      return res.status(400).json({ error: 'Not enough stock available' });
    }

    return res.status(201).json(outcome.request);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Invalid data', details: error.issues });
    return res.status(500).json({ error: 'Failed to create request' });
  }
});

router.put('/:id/status', requireAuth, requireAdmin, async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const { status } = z.object({ status: z.enum(['PENDING', 'PENDING_DEPT_HEAD', 'APPROVED', 'REJECTED', 'COLLECTED', 'PENDING_RETURN', 'RETURNED', 'OVERDUE', 'CANCELLED']) }).parse(req.body);
    const requestId = req.params.id as string;
    const tenant_id = req.user!.tenantId;

    const outcome = await prisma.$transaction(async tx => {
      const existing = await tx.request.findFirst({
        where: { id: requestId, tenant_id },
        include: { asset: true },
      });
      if (!existing) return { kind: 'not-found' as const };
      if (existing.status === status) return { kind: 'unchanged' as const, request: existing };

      const terminalStates = new Set<RequestStatus>([
        RequestStatus.REJECTED,
        RequestStatus.CANCELLED,
        RequestStatus.RETURNED,
      ]);
      const wasTerminal = terminalStates.has(existing.status);
      const isTerminal = terminalStates.has(status);

      const changed = await tx.request.updateMany({
        where: { id: requestId, tenant_id, status: existing.status },
        data: { status },
      });
      if (changed.count !== 1) return { kind: 'conflict' as const };

      if (!wasTerminal && isTerminal) {
        await tx.asset.update({
          where: { id: existing.asset_id },
          data: { available: { increment: existing.quantity } },
        });
      } else if (wasTerminal && !isTerminal) {
        const reserved = await reserveAssetInventory(
          tx.asset,
          existing.asset_id,
          tenant_id,
          existing.quantity,
        );
        if (!reserved) throw new InventoryUnavailableError();
      }

      const updatedRequest = await tx.request.findFirst({
        where: { id: requestId, tenant_id },
        include: { asset: true },
      });
      if (!updatedRequest) throw new Error('Updated request could not be loaded.');

      const statusMessages: Partial<Record<RequestStatus, { title: string; message: string }>> = {
        APPROVED: { title: 'Request Approved', message: `Your request for ${existing.asset.name} has been approved!` },
        REJECTED: { title: 'Request Rejected', message: `Your request for ${existing.asset.name} was rejected.` },
        RETURNED: { title: 'Return Verified', message: `Your return for ${existing.asset.name} has been verified.` },
      };
      const statusMessage = statusMessages[status];

      if (statusMessage) {
        await tx.notification.create({
          data: {
            tenant_id,
            user_id: existing.user_id,
            title: statusMessage.title,
            message: statusMessage.message,
          },
        });
      }

      return { kind: 'updated' as const, request: updatedRequest };
    });

    if (outcome.kind === 'not-found') {
      return res.status(404).json({ error: 'Request not found in your organization.' });
    }
    if (outcome.kind === 'conflict') {
      return res.status(409).json({ error: 'Request status changed; reload and try again.' });
    }

    return res.json(outcome.request);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Invalid request status.' });
    if (error instanceof InventoryUnavailableError) {
      return res.status(409).json({ error: 'Not enough stock available for this status transition.' });
    }
    return res.status(500).json({ error: 'Failed to update request status' });
  }
});

router.put('/:id/initiate-return', requireAuth, async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const { return_image_url } = z.object({ return_image_url: z.string() }).parse(req.body);
    const requestId = req.params.id as string;
    const tenant_id = req.user!.tenantId;

    const existing = await prisma.request.findFirst({ where: { id: requestId, tenant_id, user_id: req.user!.userId } });
    if (!existing) return res.status(404).json({ error: 'Request not found.' });

    const updatedRequest = await prisma.request.update({
      where: { id: requestId },
      data: { 
        status: RequestStatus.PENDING_RETURN,
        return_image_url 
      },
    });

    return res.json(updatedRequest);
  } catch (error: any) {
    console.error("Error initiating return:", error);
    return res.status(500).json({ error: error.message || String(error) });
  }
});

export default router;
