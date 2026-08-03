import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import jwt from 'jsonwebtoken';

const router = Router();

// This is a scaffold for Enterprise SSO (SAML 2.0 / OAuth2)
// In a production environment, this would integrate with passport-saml or similar.

router.get('/login', (req: Request, res: Response) => {
  // 1. Construct the SAML Request or OAuth Authorization URL.
  // 2. Redirect user to their Enterprise Identity Provider (Okta, Azure AD, Google Workspace).
  const provider = req.query.provider || 'azure-ad';
  res.redirect(`https://example-idp.com/auth?provider=${provider}&client_id=YOUR_CLIENT_ID`);
});

router.post('/callback', async (req: Request, res: Response): Promise<any> => {
  try {
    // 1. The IDP sends back a SAML Response or OAuth Code.
    // 2. Verify signature and extract user profile (email, name, role).
    // For scaffolding, we'll mock the extracted profile.
    
    const mockProfile = {
      email: 'professor@university.edu.my',
      name: 'Professor John Doe',
      sso_provider: 'azure-ad',
      sso_id: 'sub_1234567890',
      university_id: 'STAFF-999',
      domain: 'global.edu',
    };

    // Find the tenant by domain
    const tenant = await prisma.tenant.findUnique({ where: { domain: mockProfile.domain } });
    if (!tenant) return res.status(403).json({ error: 'Tenant not found' });

    // Upsert user based on SSO ID
    const user = await prisma.user.upsert({
      where: { email: mockProfile.email },
      update: {
        sso_provider: mockProfile.sso_provider,
        sso_id: mockProfile.sso_id,
        name: mockProfile.name,
      },
      create: {
        tenant_id: tenant.id,
        university_id: mockProfile.university_id,
        name: mockProfile.name,
        email: mockProfile.email,
        password_hash: 'SSO_MANAGED', // Password is not used for SSO users
        sso_provider: mockProfile.sso_provider,
        sso_id: mockProfile.sso_id,
        role: 'STAFF', 
      }
    });

    // Generate JWT
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured.');
    const token = jwt.sign(
      { userId: user.id, role: user.role, tenantId: user.tenant_id },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    // Redirect to frontend with token
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/auth-callback?token=${token}`);
  } catch (error) {
    console.error('SSO Callback Error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

export default router;
