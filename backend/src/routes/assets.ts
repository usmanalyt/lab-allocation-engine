import { Router, Response } from 'express';
import { z } from 'zod';
import { requireAuth, requireStaff, AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';
import { AssetCategory } from '@prisma/client';

const router = Router();

// GET all assets (Public/Authenticated)
router.get('/', requireAuth, async (req: AuthRequest, res: Response) => {
  const { category } = req.query;
  const tenant_id = req.user!.tenantId;
  
  const whereClause: any = { tenant_id };
  if (category) {
    whereClause.category = category as AssetCategory;
  }
  
  const assets = await prisma.asset.findMany({
    where: whereClause,
    orderBy: { name: 'asc' },
  });
  res.json(assets);
});

const AssetSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  category: z.enum(['CLASSROOM', 'PROJECTOR', 'EXTENSION_WIRE', 'IOT_EQUIPMENT', 'LAB_TOOL']),
  quantity: z.number().int().min(1),
  available: z.number().int().min(0),
  image_url: z.string().optional(),
  specifications: z.any().optional(),
  qr_code: z.string().optional(),
  status: z.string().optional(),
});

// POST new asset (Staff only)
router.post('/', requireAuth, requireStaff, async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const data = AssetSchema.parse(req.body);
    const tenant_id = req.user!.tenantId;
    
    const asset = await prisma.asset.create({ 
      data: { ...data, tenant_id } 
    });
    return res.status(201).json(asset);
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Invalid payload', details: (error as any).errors });
    return res.status(500).json({ error: 'Failed to create asset' });
  }
});

// PUT update asset (Staff only)
router.put('/:id', requireAuth, requireStaff, async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const data = AssetSchema.partial().parse(req.body);
    const tenant_id = req.user!.tenantId;

    const existing = await prisma.asset.findFirst({ where: { id: req.params.id as string, tenant_id } });
    if (!existing) return res.status(404).json({ error: 'Asset not found in your tenant.' });

    const asset = await prisma.asset.update({
      where: { id: req.params.id as string },
      data,
    });
    return res.json(asset);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update asset' });
  }
});

// DELETE asset (Staff only)
router.delete('/:id', requireAuth, requireStaff, async (req: AuthRequest, res: Response): Promise<any> => {
  try {
    const tenant_id = req.user!.tenantId;
    const existing = await prisma.asset.findFirst({ where: { id: req.params.id as string, tenant_id } });
    if (!existing) return res.status(404).json({ error: 'Asset not found in your tenant.' });

    await prisma.asset.delete({ where: { id: req.params.id as string } });
    return res.json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete asset' });
  }
});

export default router;
