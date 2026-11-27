import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const COOKIE_NAME = 'adspeek_team_session';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect internal representative subpaths if accessed directly without session cookie
  if (pathname.startsWith('/quote/team/dashboard') || pathname.startsWith('/quote/team/admin')) {
    const hasToken = req.cookies.has(COOKIE_NAME);
    if (!hasToken) {
      return NextResponse.redirect(new URL('/quote/team', req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/quote/team/:path*'],
};
