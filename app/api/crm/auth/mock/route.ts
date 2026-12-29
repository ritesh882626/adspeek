import { NextResponse } from 'next/server';
import {
  CRM_COOKIE_NAME,
  createCrmSessionToken,
  verifySameOrigin,
} from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { isCrmEnabled, isLocalMockAuthAllowed } from '@/lib/crm/env';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!isCrmEnabled()) {
    return new NextResponse('Not Found', { status: 404 });
  }
  if (!isLocalMockAuthAllowed(req.headers.get('host'))) {
    return Response.json({ ok: false, error: 'Mock sign-in is disabled here' }, { status: 403 });
  }
  if (!verifySameOrigin(req)) {
    return Response.json({ ok: false, error: 'Invalid origin' }, { status: 403 });
  }

  let email = '';
  try {
    const body = (await req.json()) as { email?: string };
    email = String(body.email || '').trim().toLowerCase();
  } catch {
    return Response.json({ ok: false, error: 'Invalid body' }, { status: 400 });
  }

  const me = await getCrmData().getMe(email);
  if (!me || me.status !== 'Active') {
    return Response.json({ ok: false, error: 'Ask the owner for access' }, { status: 403 });
  }

  const jwt = await createCrmSessionToken(me);
  const res = NextResponse.json({ ok: true, role: me.role, name: me.name });
  res.cookies.set(CRM_COOKIE_NAME, jwt, {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    path: '/',
    maxAge: 12 * 60 * 60,
  });
  return res;
}
