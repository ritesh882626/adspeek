import { NextResponse } from 'next/server';
import { answer, body } from '@/lib/crm2/http';
import { db } from '@/lib/crm2/db';
import { CrmError } from '@/lib/crm2/errors';
import { localToolsAllowed } from '@/lib/crm2/env';
import { TEAM_COOKIE, cookieOptions, openTeamSession } from '@/lib/crm2/session';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
const guard = (req: Request) => { if (!localToolsAllowed(req.headers.get('host'))) throw new CrmError('GONE', 'Not found', 404); };
/** Only on your own computer: the emails that would have been sent. */
export const GET = (req: Request) => answer(async () => { guard(req); return ((await db()) as any).root('select kind, to_email, subject, body, status, created_at from crm.outbox order by created_at desc limit 100'); });
/** Only on your own computer: sign in as a sample person with one press. */
export async function POST(req: Request) {
  let token: string | null = null;
  const r = await answer(async () => { guard(req); const b = await body(req); token = await openTeamSession(String(b.email)); if (!token) throw new CrmError('NOT_ALLOWED', 'This email has no access', 403); return { ok: true }; });
  if (!token) return r;
  const n = NextResponse.json({ ok: true, data: null }); n.cookies.set(TEAM_COOKIE, token, cookieOptions('team')); return n;
}
