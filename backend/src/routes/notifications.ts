import express from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest, requireAuth } from '../middleware/auth';

const router = express.Router();

// Get all notifications for the user
router.get('/', requireAuth, async (req: AuthRequest, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { 
        user_id: req.user!.userId,
        tenant_id: req.user!.tenantId
      },
      orderBy: { created_at: 'desc' },
      take: 20 // Only fetch latest 20
    });
    res.json(notifications);
  } catch (error) {
    console.error("Failed to fetch notifications", error);
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

// Mark notification as read
router.put('/:id/read', requireAuth, async (req: AuthRequest, res) => {
  const id = req.params.id;
  if (typeof id !== 'string') return res.status(400).json({ error: 'Invalid notification ID' });

  try {
    const notification = await prisma.notification.update({
      where: { 
        id,
        user_id: req.user!.userId,
        tenant_id: req.user!.tenantId
      },
      data: { read: true }
    });
    res.json(notification);
  } catch (error) {
    console.error("Failed to mark notification read", error);
    res.status(500).json({ error: "Failed to update notification" });
  }
});

export default router;
