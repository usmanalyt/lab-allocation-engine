import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import express from 'express';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';

let server: Server;
let baseUrl: string;

before(async () => {
  process.env.DATABASE_URL = 'postgresql://test:test@127.0.0.1:5432/test';
  process.env.ADMIN_USERNAME = '';
  process.env.ADMIN_PASSWORD = '';

  const [{ default: authRoutes }, { default: ssoRoutes }] = await Promise.all([
    import('../src/routes/auth'),
    import('../src/routes/sso'),
  ]);
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api/auth/sso', ssoRoutes);

  server = createServer(app);
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  const address = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  });
});

test('SSO callback does not issue a token without a configured identity provider', async () => {
  const response = await fetch(`${baseUrl}/api/auth/sso/callback`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ code: 'unverified-code' }),
  });

  assert.equal(response.status, 501);
  assert.deepEqual(await response.json(), { error: 'Enterprise SSO is not configured.' });
});

test('SSO login reports that the identity provider is not configured', async () => {
  const response = await fetch(`${baseUrl}/api/auth/sso/login`);

  assert.equal(response.status, 501);
});

test('admin login fails closed when credentials are not configured', async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ adminId: 'unconfigured-admin', password: 'synthetic-test-password', isAdminLogin: true }),
  });

  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: 'Admin login is not configured.' });
});

test('admin login rejects incorrect credentials without database access', async () => {
  process.env.ADMIN_USERNAME = 'configured-admin';
  process.env.ADMIN_PASSWORD = 'a-long-test-password';

  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ adminId: 'incorrect-admin', password: 'incorrect-password', isAdminLogin: true }),
  });

  assert.equal(response.status, 401);
});

test('public registration rejects staff role assignment', async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      universityId: 'STAFF-001',
      name: 'Test Staff',
      email: 'staff@example.edu',
      password: 'Password123!',
      role: 'STAFF',
    }),
  });

  assert.equal(response.status, 400);
});
