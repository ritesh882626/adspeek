import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import { db, type Q } from './db';
import { CrmError, toCrmError } from './errors';
import { isOn } from './env';

export const TEAM_COOKIE = 'adspeek_crm2';
export const CLIENT_COOKIE = 'adspeek_client2';
export type Role = 'super_admin' | 'sales' | 'researcher' | 'project_lead' | 'maker' | 'accounts';
export type Area = 'leads' | 'quotes' | 'clients' | 'projects' | 'tasks' | 'money' | 'expenses' | 'team';
type Scope = 'none' | 'own' | 'all';
export interface Me { id: string; name: string; email: string; session_version: number; roles: Role[]; access: Record<Area, { see: Scope; edit: Scope }> }
export interface ClientMe { id: string; client_id: string; name: string; main_approver: boolean; session_version: number }

function key() {
  const s = process.env.CRM2_SESSION_SECRET || '';
  if (process.env.NODE_ENV === 'production' && s.length < 32) throw new Error('CRM2_SESSION_SECRET is missing or shorter than 32 characters');
  return new TextEncoder().encode(s || 'only-for-this-computer-crm2-0123456789');
}
export const HOURS = { team: 12, client: 24 * 30 };
export const makeToken = (kind: 'team' | 'client', email: string, sv: number, client?: string) =>
  new SignJWT({ kind, email, sv, client }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime(`${HOURS[kind]}h`).sign(key());
async function readToken(kind: 'team' | 'client', token?: string) {
  if (!token) return null;
  try { const { payload: p } = await jwtVerify(token, key()); return p.kind === kind ? { email: String(p.email), sv: Number(p.sv), client: p.client as string | undefined } : null; } catch { return null; }
}
export const cookieOptions = (kind: 'team' | 'client') => ({ httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/', maxAge: HOURS[kind] * 3600 });

async function guarded<T>(fn: () => Promise<T>) {
  if (!isOn()) throw new CrmError('GONE', 'Not found', 404);
  try { return await fn(); } catch (e) { throw toCrmError(e); }
}
/** Team: one transaction. The database knows who is asking and applies that person's access to every line inside. */
export async function asTeam<T>(token: string | undefined, fn: (q: Q, me: Me) => Promise<T>): Promise<T> {
  return guarded(async () => {
    const t = await readToken('team', token);
    if (!t) throw new CrmError('SIGN_IN', 'Your login ended. Sign in again', 401);
    return (await db()).tx(async (q) => {
      const me = (await q<{ me: Me | null }>('select crm.sign_in($1::text) as me', [t.email]))[0].me;
      if (!me || me.session_version !== t.sv) throw new CrmError('SIGN_IN', 'Your login ended. Sign in again', 401);
      return fn(q, me);
    });
  });
}
export async function asClient<T>(token: string | undefined, fn: (q: Q, me: ClientMe) => Promise<T>): Promise<T> {
  return guarded(async () => {
    const t = await readToken('client', token);
    if (!t) throw new CrmError('SIGN_IN', 'Your login ended. Sign in again', 401);
    return (await db()).tx(async (q) => {
      const me = (await q<{ me: ClientMe | null }>('select crm.portal_sign_in($1::text,$2::text::uuid) as me', [t.email, t.client])).at(0)?.me;
      if (!me || me.session_version !== t.sv) throw new CrmError('SIGN_IN', 'Your login ended. Sign in again', 401);
      return fn(q, me);
    });
  });
}
/** Nobody signed in: private quote links, login codes, timers. */
export const asNobody = <T>(fn: (q: Q) => Promise<T>) => guarded(async () => (await db()).tx(fn));

export const teamToken = async () => (await cookies()).get(TEAM_COOKIE)?.value;
export const clientToken = async () => (await cookies()).get(CLIENT_COOKIE)?.value;
/** Used after Google (or the local sample login) has proved the email. */
export async function openTeamSession(email: string) {
  return asNobody(async (q) => {
    const me = (await q<{ me: Me | null }>('select crm.sign_in($1::text) as me', [email]))[0].me;
    return me ? makeToken('team', me.email, me.session_version) : null;
  });
}
export const codeHash = (email: string, code: string) => crypto.createHmac('sha256', key()).update(email.trim().toLowerCase() + ':' + code).digest('hex');
/** The private link of a quote is worked out from its id and the secret, so it is never stored. */
export const quoteToken = (quoteId: string) => crypto.createHmac('sha256', key()).update('quote:' + quoteId).digest('base64url');
export const linkHash = (token: string) => crypto.createHash('sha256').update(token).digest('hex');
export async function openClientSession(email: string, code: string) {
  return asNobody(async (q) => {
    const ok = (await q<{ ok: boolean }>('select crm.client_code_check($1::text,$2::text) as ok', [email, codeHash(email, code)]))[0].ok;
    if (!ok) return null;
    const me = (await q<{ me: ClientMe | null }>('select crm.portal_sign_in($1::text) as me', [email]))[0].me;
    return me ? makeToken('client', email.trim().toLowerCase(), me.session_version, me.client_id) : null;
  });
}
export function sameSite(req: Request) {
  const o = req.headers.get('origin');
  const h = req.headers.get('x-forwarded-host') || req.headers.get('host');
  try { return !!o && new URL(o).host === h; } catch { return false; }
}
