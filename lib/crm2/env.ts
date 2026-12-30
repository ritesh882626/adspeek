/** The new CRM is off unless CRM2_ENABLED=true. It never touches the old one. Its pages live at /portal; the server addresses stay at /api/crm2. */
export const BASE = '/portal';
export const CLIENT_BASE = '/portal/client';
export const QUOTE_BASE = '/portal/quote';

export const isOn = () => process.env.CRM2_ENABLED === 'true';

/** 'local' = a small database inside this computer, with made-up data. 'supabase' = the real connection. */
export const dbKind = (): 'local' | 'supabase' => (process.env.CRM2_DB_HOST ? 'supabase' : 'local');

export function isLocalHost(host: string | null | undefined) {
  const h = (host || '').split(':')[0].toLowerCase();
  return h === 'localhost' || h === '127.0.0.1';
}
/** One-press sample logins and the local mail list exist only on your own computer, never on Vercel. */
export const localToolsAllowed = (host: string | null | undefined) =>
  isOn() && dbKind() === 'local' && !process.env.VERCEL && isLocalHost(host);

export function isCrm2Path(p: string | null | undefined) {
  return !!p && [BASE, CLIENT_BASE, QUOTE_BASE].some((b) => p === b || p.startsWith(b + '/'));
}
