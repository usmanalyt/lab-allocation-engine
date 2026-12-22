import express from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest, requireAuth } from '../middleware/auth';

const router = express.Router();

// Get all users for the tenant
router.get('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const users = await prisma.user.findMany({
      where: { tenant_id: req.user!.tenantId },
      select: {
        id: true,
        name: true,
        email: true,
        university_id: true,
        role: true,
        created_at: true,
      },
      orderBy: { created_at: 'desc' },
    });
    res.json(users);
  } catch (error) {
    console.error("Failed to fetch users", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// Update user role
router.put('/:id/role', requireAuth, async (req: AuthRequest, res) => {
  if (req.user?.role !== 'STAFF' && req.user?.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ error: "Only admins can change roles" });
  }

  const id = req.params.id;
  if (typeof id !== 'string') return res.status(400).json({ error: 'Invalid user ID' });

  const { role } = req.body;

  if (!['STUDENT', 'STAFF'].includes(role)) {
    return res.status(400).json({ error: "Invalid role" });
  }

  try {
    const updatedUser = await prisma.user.update({
      where: { 
        id,
        tenant_id: req.user!.tenantId
      },
      data: { role },
      select: {
        id: true,
        name: true,
        email: true,
        university_id: true,
        role: true,
        created_at: true,
      }
    });

    res.json(updatedUser);
  } catch (error) {
    console.error("Failed to update user role", error);
    res.status(500).json({ error: "Failed to update user role" });
  }
});

export default router;
