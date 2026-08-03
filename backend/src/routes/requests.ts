import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { requireAuth, requireStaff, requireAdmin, AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';
import { RequestStatus } from '@prisma/client';

const router = Router();

const CreateRequestSchema = z.object({
  asset_id: z.string().uuid(),
  quantity: z.number().int().min(1).default(1),
  start_time: z.string().datetime(),
  end_time: z.string().datetime(),
  purpose: z.string().optional(),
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
    
    const asset = await prisma.asset.findUnique({ 
      where: { id: data.asset_id } 
    });

    if (!asset || asset.tenant_id !== tenant_id) {
      return res.status(404).json({ error: 'Asset not found in your organization' });
    }
    
    if (asset.available < data.quantity) {
      return res.status(400).json({ error: 'Not enough stock available' });
    }

    let initialStatus: RequestStatus = RequestStatus.PENDING;
    if (asset.tier === 'HIGH_VALUE') {
      initialStatus = RequestStatus.PENDING_DEPT_HEAD;
    }

    const request = await prisma.request.create({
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
      include: { asset: true }
    });

    await prisma.asset.update({
      where: { id: data.asset_id },
      data: { available: { decrement: data.quantity } }
    });

    // Notify the user who made the request
    await prisma.notification.create({
      data: {
        tenant_id,
        user_id: req.user!.userId,
        title: 'Request Submitted',
        message: `You have successfully submitted a request for ${asset.name}.`
      }
    });

    // Notify all admins (SUPER_ADMIN) in the tenant about the new request
    // Exclude the requester to prevent double notifications if an admin submits a test request
    const admins = await prisma.user.findMany({
      where: {
        tenant_id,
        role: 'SUPER_ADMIN',
        id: { not: req.user!.userId }
      },
      select: { id: true }
    });

    if (admins.length > 0) {
      const adminNotifications = admins.map((admin: any) => ({
        tenant_id,
        user_id: admin.id,
        title: 'New Booking Request',
        message: `A new request for ${asset.name} has been submitted and requires review.`
      }));
      await prisma.notification.createMany({
        data: adminNotifications
      });
    }

    return res.status(201).json(request);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Invalid data', details: (error as any).errors });
    return res.status(500).json({ error: 'Failed to create request' });
  }
});

router.put('/:id/status', requireAuth, requireAdmin, async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const { status } = z.object({ status: z.enum(['PENDING', 'PENDING_DEPT_HEAD', 'APPROVED', 'REJECTED', 'COLLECTED', 'PENDING_RETURN', 'RETURNED', 'OVERDUE', 'CANCELLED']) }).parse(req.body);
    const requestId = req.params.id as string;
    const tenant_id = req.user!.tenantId;

    const existing = await prisma.request.findFirst({ where: { id: requestId, tenant_id }, include: { asset: true } });
    if (!existing) return res.status(404).json({ error: 'Request not found in your organization.' });

    const updatedRequest = await prisma.request.update({
      where: { id: requestId },
      data: { status },
      include: { asset: true }
    });

    if (existing.status !== status) {
      const terminalStates = ['REJECTED', 'CANCELLED', 'RETURNED'];
      const wasTerminal = terminalStates.includes(existing.status);
      const isTerminal = terminalStates.includes(status);
      
      if (!wasTerminal && isTerminal) {
        await prisma.asset.update({
          where: { id: existing.asset_id },
          data: { available: { increment: existing.quantity } }
        });
      } else if (wasTerminal && !isTerminal) {
        await prisma.asset.update({
          where: { id: existing.asset_id },
          data: { available: { decrement: existing.quantity } }
        });
      }
    }

    const assetName = existing.asset.name;
    const statusMessages: Record<string, {title: string, message: string}> = {
      'APPROVED': { title: 'Request Approved', message: `Your request for ${assetName} has been approved!` },
      'REJECTED': { title: 'Request Rejected', message: `Your request for ${assetName} was rejected.` },
      'RETURNED': { title: 'Return Verified', message: `Your return for ${assetName} has been verified.` }
    };

    if (statusMessages[status]) {
      await prisma.notification.create({
        data: {
          tenant_id,
          user_id: existing.user_id,
          title: statusMessages[status].title,
          message: statusMessages[status].message
        }
      });
    }

    return res.json(updatedRequest);
  } catch (error) {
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
