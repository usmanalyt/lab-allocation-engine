import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';

export interface AuthRequest extends Request {
  user?: { userId: string; role: Role; tenantId: string };
}

export type Permission = 
  | 'VIEW_DASHBOARD'
  | 'MANAGE_ASSETS'
  | 'APPROVE_STANDARD_REQUESTS'
  | 'APPROVE_HIGH_VALUE_REQUESTS'
  | 'MANAGE_TENANT';

const RolePermissions: Record<Role, Permission[]> = {
  STUDENT: [],
  STAFF: ['VIEW_DASHBOARD', 'MANAGE_ASSETS'], // Staff can manage their assets but cannot approve others' requests anymore
  SUPER_ADMIN: ['VIEW_DASHBOARD', 'MANAGE_ASSETS', 'APPROVE_STANDARD_REQUESTS', 'APPROVE_HIGH_VALUE_REQUESTS', 'MANAGE_TENANT']
};

export const requireAuth = (req: AuthRequest, res: Response, next: NextFunction): any => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized', message: 'Missing token.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured.');
    const decoded = jwt.verify(token, process.env.JWT_SECRET) as { userId: string; role: Role; tenantId: string };
    if (!decoded.userId || !decoded.role || !decoded.tenantId) {
      return res.status(403).json({ error: 'Forbidden', message: 'Invalid token payload.' });
    }
    req.user = { userId: decoded.userId, role: decoded.role, tenantId: decoded.tenantId };
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Forbidden', message: 'Invalid or expired token.' });
  }
};

export const requirePermission = (permission: Permission) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const userPermissions = RolePermissions[req.user.role] || [];
    if (!userPermissions.includes(permission)) {
      return res.status(403).json({ error: 'Forbidden', message: `Missing required permission: ${permission}` });
    }
    next();
  };
};

export const requireStaff = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'STAFF' && req.user?.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ error: 'Forbidden', message: 'Staff access is required.' });
  }
  next();
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'SUPER_ADMIN') {
    return res.status(403).json({ error: 'Forbidden', message: 'Admin access is required.' });
  }
  next();
};
