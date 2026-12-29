import { NextResponse } from 'next/server';
import { CLIENT_COOKIE_NAME, createClientSessionToken, verifySameOrigin } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { isCrmEnabled } from '@/lib/crm/env';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!isCrmEnabled()) return new NextResponse('Not Found', { status: 404 });
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: 'Invalid origin' }, { status: 403 });
  }
  try {
    const body = (await req.json()) as { email?: string; code?: string };
    const email = String(body.email || '').trim().toLowerCase();
    const code = String(body.code || '').trim();
    const verified = await getCrmData().verifyClientCode(email, code);
    if (!verified) {
      return NextResponse.json({ ok: false, error: 'Invalid or expired code' }, { status: 401 });
    }
    const jwt = await createClientSessionToken(verified);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(CLIENT_COOKIE_NAME, jwt, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
    });
    return res;
  } catch {
    return NextResponse.json({ ok: false, error: 'Verification failed' }, { status: 400 });
  }
}
