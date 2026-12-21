interface AdminEnvironment {
  ADMIN_USERNAME?: string;
  ADMIN_PASSWORD?: string;
}

export function assertAdminCredentialsConfigured(env: AdminEnvironment = process.env): void {
  if (!env.ADMIN_USERNAME?.trim() || !env.ADMIN_PASSWORD?.trim()) {
    throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be configured before starting the server.');
  }
}
