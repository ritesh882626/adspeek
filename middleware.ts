import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { isCrmOrPortalPath } from '@/lib/crm/paths';

const QUOTE_TEAM_COOKIE = 'adspeek_team_session';
const CRM_COOKIE = 'adspeek_crm';
const CLIENT_COOKIE = 'adspeek_client';

function isCrmApiPath(pathname: string): boolean {
  return (
    pathname.startsWith('/api/crm/') ||
    pathname === '/api/crm' ||
    pathname.startsWith('/api/client/') ||
    pathname === '/api/client' ||
    pathname.startsWith('/api/q/') ||
    pathname === '/api/q'
  );
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // CRM, Client portal, and private /q links are off by default unless CRM_ENABLED=true
  if (isCrmOrPortalPath(pathname) || isCrmApiPath(pathname)) {
    if (process.env.CRM_ENABLED !== 'true') {
      return new NextResponse('Not Found', { status: 404 });
    }

    if (
      (pathname === '/crm' || pathname.startsWith('/crm/')) &&
      !pathname.startsWith('/crm/login')
    ) {
      if (!req.cookies.has(CRM_COOKIE)) {
        return NextResponse.redirect(new URL('/crm/login', req.url));
      }
    }

    if (
      (pathname === '/client' || pathname.startsWith('/client/')) &&
      !pathname.startsWith('/client/login')
    ) {
      if (!req.cookies.has(CLIENT_COOKIE)) {
        return NextResponse.redirect(new URL('/client/login', req.url));
      }
    }

    return NextResponse.next();
  }

  // Protect internal representative subpaths if accessed directly without session cookie
  if (pathname.startsWith('/quote/team/dashboard') || pathname.startsWith('/quote/team/admin')) {
    const hasToken = req.cookies.has(QUOTE_TEAM_COOKIE);
    if (!hasToken) {
      return NextResponse.redirect(new URL('/quote/team', req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/quote/team/:path*',
    '/crm',
    '/crm/:path*',
    '/client',
    '/client/:path*',
    '/q',
    '/q/:path*',
    '/api/crm/:path*',
    '/api/client/:path*',
    '/api/q/:path*',
  ],
};
