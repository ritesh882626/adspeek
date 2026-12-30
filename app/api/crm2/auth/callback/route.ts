import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  OAUTH_COOKIE_NAME as OLD,
  verifyGoogleIdToken,
  verifyOAuthStateToken,
} from '@/lib/crm/auth';
import { isOn } from '@/lib/crm2/env';
import { TEAM_COOKIE, cookieOptions, openTeamSession } from '@/lib/crm2/session';

const OAUTH_COOKIE_NAME = OLD + '2';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  if (!isOn()) {
    return new NextResponse('Not Found', { status: 404 });
  }

  const reqUrl = new URL(req.url);
  const code = reqUrl.searchParams.get('code');
  const state = reqUrl.searchParams.get('state');
  const jar = await cookies();
  const oauthCookie = jar.get(OAUTH_COOKIE_NAME)?.value;

  if (!code || !state || !oauthCookie) {
    return NextResponse.redirect(new URL('/portal/login?error=expired-state', req.url));
  }

  const oauthData = await verifyOAuthStateToken(oauthCookie);
  if (!oauthData || oauthData.state !== state) {
    return NextResponse.redirect(new URL('/portal/login?error=expired-state', req.url));
  }

  const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || '').trim();
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL('/portal/login?error=missing-oauth-config', req.url));
  }

  const origin = `${reqUrl.protocol}//${reqUrl.host}`;
  const redirectUri = `${origin}/api/crm2/auth/callback`;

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
    return NextResponse.redirect(new URL('/portal/login?error=oauth-failed', req.url));
  }

  const tokenJson = (await tokenRes.json()) as { id_token?: string };
  if (!tokenJson.id_token) {
    return NextResponse.redirect(new URL('/portal/login?error=oauth-failed', req.url));
  }

  const identity = await verifyGoogleIdToken(tokenJson.id_token, oauthData.nonce);
  if (!identity) {
    return NextResponse.redirect(new URL('/portal/login?error=unverified-email', req.url));
  }

  const sessionJwt = await openTeamSession(identity.email).catch(() => undefined);
  if (!sessionJwt) {
    const deny = NextResponse.redirect(new URL(`/portal/login/?error=${sessionJwt === null ? 'no-access' : 'offline'}`, req.url));
    deny.cookies.delete(OAUTH_COOKIE_NAME);
    return deny;
  }
  const res = NextResponse.redirect(new URL(oauthData.next || '/portal/', req.url));
  res.cookies.delete(OAUTH_COOKIE_NAME);
  res.cookies.set(TEAM_COOKIE, sessionJwt, cookieOptions('team'));
  return res;
}
