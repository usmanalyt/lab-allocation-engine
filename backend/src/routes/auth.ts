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
  universityId: z.string().min(3),
  password: z.string().min(8, "Password must be at least 8 characters long"),
  tenantId: z.string().optional(), // Optional for now, will be mandatory later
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
    const { universityId, password, tenantId } = LoginSchema.parse(req.body);

    const activeTenantId = tenantId || (await getDefaultTenant()).id;

    const user = await prisma.user.findUnique({ 
      where: { 
        tenant_id_university_id: {
          tenant_id: activeTenantId,
          university_id: universityId
        }
      } 
    });
    
    if (!user) {
      return res.status(401).json({ error: 'Access Denied', message: 'Invalid credentials.' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Access Denied', message: 'Invalid credentials.' });
    }

    const { isAdminLogin } = req.body;
    
    if (user.role === 'SUPER_ADMIN' && !isAdminLogin) {
      return res.status(403).json({ error: 'Access Denied', message: 'Administrators must use the Admin Login portal.' });
    }

    if (isAdminLogin && user.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ error: 'Access Denied', message: 'This portal is restricted to administrators.' });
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
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Invalid credentials', message: 'Enter a valid ID and password.' });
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
  role: z.enum(['STUDENT', 'STAFF', 'SUPER_ADMIN']).default('STUDENT'),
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
        role: role as Role,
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
    if (error instanceof z.ZodError) return res.status(400).json({ error: 'Invalid data', message: 'Please check your input data.' });
    console.error('Registration failed:', error);
    return res.status(500).json({ error: 'Registration failed', message: 'Unable to sign up right now.' });
  }
});

export default router;
