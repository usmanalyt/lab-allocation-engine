import 'dotenv/config';
import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { Role } from '@prisma/client';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET;

const LoginSchema = z.object({
  email: z.string().email("Please enter a valid email address").optional(),
  adminId: z.string().optional(),
  password: z.string().min(8, "Password must be at least 8 characters long"),
  tenantId: z.string().optional(),
  isAdminLogin: z.boolean().optional().default(false),
});

function createToken(userId: string, role: Role, tenantId: string) {
  if (!JWT_SECRET) throw new Error('JWT_SECRET must be configured before starting the server.');
  return jwt.sign({ userId, role, tenantId }, JWT_SECRET, { expiresIn: '8h' });
}

async function getDefaultTenant() {
  let tenant = await prisma.tenant.findUnique({ where: { domain: 'global.edu' } });
  if (!tenant) {
    tenant = await prisma.tenant.create({ data: { name: 'Global University', domain: 'global.edu' } });
  }
  return tenant;
}

router.post('/login', async (req: Request, res: Response): Promise<any> => {
  try {
    const { email, adminId, password, tenantId, isAdminLogin } = LoginSchema.parse(req.body);

    if (isAdminLogin) {
      const configuredAdminId = process.env.ADMIN_USERNAME?.trim();
      const configuredAdminPassword = process.env.ADMIN_PASSWORD;
      const CONSTANT_ADMIN_EMAIL = 'admin@global.edu';

      if (!configuredAdminId || !configuredAdminPassword) {
        return res.status(503).json({ error: 'Admin login is not configured.' });
      }

      const normalizeId = (val: string) =>
        val
          .trim()
          .replace(/[\u2010-\u2015\u2212]/g, '-')
          .toLowerCase();

      const normalizedInputId = normalizeId(adminId || '');
      const trimmedPassword = password.trim();

      const isValidEnvAdminId =
        normalizedInputId === normalizeId(configuredAdminId) ||
        normalizedInputId === CONSTANT_ADMIN_EMAIL.toLowerCase();
      const isValidEnvAdminPassword =
        password === configuredAdminPassword ||
        (configuredAdminPassword === configuredAdminPassword.trim() &&
          trimmedPassword === configuredAdminPassword);

      const activeTenantId = tenantId || (await getDefaultTenant()).id;
      let adminUser = await prisma.user.findFirst({ where: { role: 'SUPER_ADMIN' } });

      let isValidAdmin = isValidEnvAdminId && isValidEnvAdminPassword;

      if (!isValidAdmin && adminUser) {
        const matchesDbId =
          normalizedInputId === normalizeId(adminUser.university_id) ||
          normalizedInputId === adminUser.email.trim().toLowerCase();
        if (matchesDbId) {
          isValidAdmin =
            (await bcrypt.compare(password, adminUser.password_hash)) ||
            (trimmedPassword !== password && (await bcrypt.compare(trimmedPassword, adminUser.password_hash)));
        }
      }

      if (!isValidAdmin) {
        return res.status(401).json({ error: 'Access Denied', message: 'Enter a valid ID and password.' });
      }
      
      if (!adminUser) {
        const passwordHash = await bcrypt.hash(configuredAdminPassword, 10);
        adminUser = await prisma.user.create({
          data: {
            tenant_id: activeTenantId,
            university_id: configuredAdminId,
            name: 'System Administrator',
            email: CONSTANT_ADMIN_EMAIL,
            password_hash: passwordHash,
            role: 'SUPER_ADMIN',
          }
        });
      }

      const token = createToken(adminUser.id, adminUser.role, adminUser.tenant_id);
      return res.json({ 
        message: 'Authentication successful', 
        token, 
        userId: adminUser.id, 
        universityId: adminUser.university_id,
        tenantId: adminUser.tenant_id,
        name: adminUser.name, 
        role: adminUser.role,
        isStaff: true
      });
    }

    const activeTenantId = tenantId || (await getDefaultTenant()).id;
    if (!email) {
      return res.status(400).json({ error: 'Invalid input', message: 'Email is required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ 
      where: { email: normalizedEmail } 
    });
    
    if (!user || user.tenant_id !== activeTenantId) {
      return res.status(401).json({ error: 'Access Denied', message: 'Invalid credentials.' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Access Denied', message: 'Invalid credentials.' });
    }
    
    if (user.role === 'SUPER_ADMIN') {
      return res.status(403).json({ error: 'Access Denied', message: 'Administrators must use the Admin Login portal.' });
    }

    const token = createToken(user.id, user.role, user.tenant_id);
    const isStaff = user.role === 'STAFF';

    return res.json({ 
      message: 'Authentication successful', 
      token, 
      userId: user.id, 
      universityId: user.university_id,
      tenantId: user.tenant_id,
      name: user.name, 
      role: user.role,
      isStaff
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.issues.map(issue => issue.message).join('. ');
      return res.status(400).json({ error: 'Invalid credentials', message: errorMessages || 'Enter a valid ID and password.' });
    }
    console.error('Login failed:', error);
    return res.status(500).json({ error: 'Login failed', message: error instanceof Error ? error.message : 'Unable to sign in right now.' });
  }
});

const RegisterSchema = z.object({
  universityId: z.string().min(3),
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string()
    .min(8, "Password must be at least 8 characters long")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character"),
  role: z.literal('STUDENT').default('STUDENT'),
  tenantId: z.string().optional(),
});

router.post('/register', async (req: Request, res: Response): Promise<any> => {
  try {
    const { universityId, name, email, password, role, tenantId } = RegisterSchema.parse(req.body);

    const activeTenantId = tenantId || (await getDefaultTenant()).id;

    const existingUser = await prisma.user.findFirst({
      where: {
        tenant_id: activeTenantId,
        OR: [
          { university_id: universityId },
          { email }
        ]
      }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Registration failed', message: 'University ID or Email already exists in this tenant.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        tenant_id: activeTenantId,
        university_id: universityId,
        name,
        email,
        password_hash: passwordHash,
        role,
      }
    });

    const token = createToken(user.id, user.role, user.tenant_id);
    const isStaff = user.role === 'STAFF' || user.role === 'SUPER_ADMIN';

    return res.json({ 
      message: 'Registration successful', 
      token, 
      userId: user.id, 
      universityId: user.university_id,
      tenantId: user.tenant_id,
      name: user.name, 
      role: user.role,
      isStaff
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.issues.map(issue => issue.message).join('. ');
      return res.status(400).json({ error: 'Invalid data', message: errorMessages || 'Please check your input data.' });
    }
    console.error('Registration failed:', error);
    return res.status(500).json({ error: 'Registration failed', message: 'Unable to sign up right now.' });
  }
});

export default router;
