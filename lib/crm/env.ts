export type CrmDataSource = 'mock' | 'sheets';

export function isCrmEnabled(): boolean {
  return process.env.CRM_ENABLED === 'true';
}

export function getCrmDataSource(): CrmDataSource {
  return process.env.CRM_DATA_SOURCE === 'sheets' ? 'sheets' : 'mock';
}

export function isLocalHost(host: string | null | undefined): boolean {
  if (!host) return false;
  const h = host.split(':')[0].toLowerCase();
  return h === 'localhost' || h === '127.0.0.1' || h === '[::1]';
}

/**
 * Sample quick-login buttons work ONLY when:
 * 1. CRM_DATA_SOURCE === 'mock'
 * 2. Not running in a Vercel deployment/build (process.env.VERCEL is unset)
 * 3. Request host is localhost / 127.0.0.1
 */
export function isLocalMockAuthAllowed(host?: string | null): boolean {
  if (!isCrmEnabled()) return false;
  if (getCrmDataSource() !== 'mock') return false;
  if (process.env.VERCEL) return false;
  if (host !== undefined && !isLocalHost(host)) return false;
  return true;
}

export function getCrmScriptConfig(): { url: string; token: string } {
  return {
    url: (process.env.CRM_SCRIPT_URL || '').trim(),
    token: (process.env.CRM_SCRIPT_TOKEN || '').trim(),
  };
}
