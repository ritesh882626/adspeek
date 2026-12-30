import { NextResponse } from 'next/server';
import { answer, body } from '@/lib/crm2/http';
import { CrmError } from '@/lib/crm2/errors';
import { CLIENT_COOKIE, cookieOptions, openClientSession } from '@/lib/crm2/session';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
export async function POST(req: Request) {
  let token: string | null = null;
  const r = await answer(async () => { const b = await body(req); const code = String(b.code || '').replace(/\D/g, ''); token = code.length === 6 ? await openClientSession(String(b.email || ''), code) : null; if (!token) throw new CrmError('WRONG_CODE', 'This code is wrong or too old. Ask for a new one', 401); return { ok: true }; });
  if (!token) return r;
  const n = NextResponse.json({ ok: true, data: null }); n.cookies.set(CLIENT_COOKIE, token, cookieOptions('client')); return n;
}
