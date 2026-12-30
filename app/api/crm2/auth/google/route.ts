import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import {
  createOAuthStateToken,
  generatePkcePair,
  OAUTH_COOKIE_NAME as OLD,
} from '@/lib/crm/auth';
import { isOn } from '@/lib/crm2/env';

const OAUTH_COOKIE_NAME = OLD + '2';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  if (!isOn()) {
    return new NextResponse('Not Found', { status: 404 });
  }

  const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
  if (!clientId) {
    return NextResponse.redirect(new URL('/portal/login?error=missing-oauth-config', req.url));
  }

  const reqUrl = new URL(req.url);
  const nextPath = reqUrl.searchParams.get('next') || '/portal/';
  const safeNext = /^\/portal(\/|$)/.test(nextPath) ? nextPath : '/portal/';

  const state = crypto.randomBytes(16).toString('hex');
  const nonce = crypto.randomBytes(16).toString('hex');
  const { verifier, challenge } = generatePkcePair();

  const origin = `${reqUrl.protocol}//${reqUrl.host}`;
  const redirectUri = `${origin}/api/crm2/auth/callback`;

  const stateJwt = await createOAuthStateToken({
    state,
    nonce,
    verifier,
    next: safeNext,
  });

  const googleUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  googleUrl.searchParams.set('client_id', clientId);
  googleUrl.searchParams.set('redirect_uri', redirectUri);
  googleUrl.searchParams.set('response_type', 'code');
  googleUrl.searchParams.set('scope', 'openid email profile');
  googleUrl.searchParams.set('state', state);
  googleUrl.searchParams.set('nonce', nonce);
  googleUrl.searchParams.set('code_challenge', challenge);
  googleUrl.searchParams.set('code_challenge_method', 'S256');
  googleUrl.searchParams.set('prompt', 'select_account');

  const res = NextResponse.redirect(googleUrl.toString());
  res.cookies.set(OAUTH_COOKIE_NAME, stateJwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 600,
  });
  return res;
}
