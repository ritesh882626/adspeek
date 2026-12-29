import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  CRM_COOKIE_NAME,
  OAUTH_COOKIE_NAME,
  createCrmSessionToken,
  verifyGoogleIdToken,
  verifyOAuthStateToken,
} from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { isCrmEnabled } from '@/lib/crm/env';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  if (!isCrmEnabled()) {
    return new NextResponse('Not Found', { status: 404 });
  }

  const reqUrl = new URL(req.url);
  const code = reqUrl.searchParams.get('code');
  const state = reqUrl.searchParams.get('state');
  const jar = await cookies();
  const oauthCookie = jar.get(OAUTH_COOKIE_NAME)?.value;

  if (!code || !state || !oauthCookie) {
    return NextResponse.redirect(new URL('/crm/login?error=expired-state', req.url));
  }

  const oauthData = await verifyOAuthStateToken(oauthCookie);
  if (!oauthData || oauthData.state !== state) {
    return NextResponse.redirect(new URL('/crm/login?error=expired-state', req.url));
  }

  const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || '').trim();
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL('/crm/login?error=missing-oauth-config', req.url));
  }

  const origin = `${reqUrl.protocol}//${reqUrl.host}`;
  const redirectUri = `${origin}/api/crm/auth/callback`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
      code_verifier: oauthData.verifier,
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(new URL('/crm/login?error=oauth-failed', req.url));
  }

  const tokenJson = (await tokenRes.json()) as { id_token?: string };
  if (!tokenJson.id_token) {
    return NextResponse.redirect(new URL('/crm/login?error=oauth-failed', req.url));
  }

  const identity = await verifyGoogleIdToken(tokenJson.id_token, oauthData.nonce);
  if (!identity) {
    return NextResponse.redirect(new URL('/crm/login?error=unverified-email', req.url));
  }

  const me = await getCrmData().getMe(identity.email);
  if (!me || me.status !== 'Active') {
    const deny = NextResponse.redirect(new URL('/crm/login?error=no-access', req.url));
    deny.cookies.delete(OAUTH_COOKIE_NAME);
    return deny;
  }

  const sessionJwt = await createCrmSessionToken(me);
  const res = NextResponse.redirect(new URL(oauthData.next || '/crm', req.url));
  res.cookies.delete(OAUTH_COOKIE_NAME);
  res.cookies.set(CRM_COOKIE_NAME, sessionJwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 12 * 60 * 60,
  });
  return res;
}
