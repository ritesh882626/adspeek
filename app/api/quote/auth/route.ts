import { NextRequest, NextResponse } from 'next/server';
import {
  verifyTeamCredentials,
  createSessionToken,
  verifySessionToken,
  COOKIE_NAME,
  SESSION_DURATION_HOURS,
  checkLoginRateLimit,
  recordFailedLogin,
  clearLoginAttempts,
} from '@/lib/quote/auth';

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  const realIp = req.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return '127.0.0.1';
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const body = await req.json().catch(() => ({}));
    const action = body.action;

    if (action === 'logout') {
      const res = NextResponse.json({ ok: true });
      res.cookies.delete(COOKIE_NAME);
      return res;
    }

    if (action === 'login') {
      const { email, password } = body;
      if (!email || !password) {
        return NextResponse.json({ ok: false, error: 'Email and password are required' }, { status: 400 });
      }

      if (!checkLoginRateLimit(ip)) {
        return NextResponse.json(
          { ok: false, error: 'Too many failed login attempts. Please try again in 15 minutes.' },
          { status: 429 }
        );
      }

      const user = await verifyTeamCredentials(email, password);
      if (!user) {
        recordFailedLogin(ip);
        return NextResponse.json({ ok: false, error: 'Invalid email or password' }, { status: 401 });
      }

      clearLoginAttempts(ip);
      let token: string;
      try {
        token = await createSessionToken(user);
      } catch (err: unknown) {
        console.error('[quote-auth] Session secret error:', err);
        return NextResponse.json({ ok: false, error: 'Team login is not configured' }, { status: 500 });
      }

      const res = NextResponse.json({ ok: true, user: { name: user.name, email: user.email } });
      res.cookies.set({
        name: COOKIE_NAME,
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: SESSION_DURATION_HOURS * 3600,
        path: '/',
      });
      return res;
    }

    return NextResponse.json({ ok: false, error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    console.error('[quote-auth] Error:', err);
    return NextResponse.json({ ok: false, error: 'Server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get(COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json({ ok: false, user: null });
    }

    const user = await verifySessionToken(token);
    if (!user) {
      return NextResponse.json({ ok: false, user: null });
    }

    return NextResponse.json({ ok: true, user: { name: user.name, email: user.email } });
  } catch {
    return NextResponse.json({ ok: false, user: null });
  }
}
