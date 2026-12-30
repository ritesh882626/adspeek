import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { isCrmOrPortalPath } from '@/lib/crm/paths';
import { isCrm2Path } from '@/lib/crm2/env';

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

  const crm2On = process.env.CRM2_ENABLED === 'true';
  const go = (p: string) => NextResponse.redirect(new URL(p, req.url));
  // Earlier addresses. The old CRM is closed: its pages open the portal. Old client pages (/client) and sent quotes (/q) still work.
  if (crm2On && !/^\/crm2\/(logos|icons)\//.test(pathname)) {
    const rest = /^\/(crm2|client2|q2)(\/.*)?$/.exec(pathname);
    if (rest) return go({ crm2: '/portal', client2: '/portal/client', q2: '/portal/quote' }[rest[1]] + (rest[2] || '/') + req.nextUrl.search);
    if (/^\/crm(\/|$)/.test(pathname)) return go('/portal/');
  }

  // The portal: team at /portal, clients at /portal/client, quotes at /portal/quote. Off unless CRM2_ENABLED=true. The database checks every request again.
  if (isCrm2Path(pathname) || /^\/api\/(crm2|client2|q2)(\/|$)/.test(pathname)) {
    if (!crm2On) return new NextResponse('Not Found', { status: 404 });
    const client = /^\/portal\/client(\/|$)/.test(pathname), quote = /^\/portal\/quote(\/|$)/.test(pathname);
    if (client && !/^\/portal\/client\/login(\/|$)/.test(pathname) && !req.cookies.has('adspeek_client2')) return go('/portal/client/login/');
    if (pathname.startsWith('/portal') && !client && !quote && !/^\/portal\/login(\/|$)/.test(pathname) && !req.cookies.has('adspeek_crm2')) return go('/portal/login/?next=' + encodeURIComponent(pathname));
    return NextResponse.next();
  }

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
    '/portal',
    '/portal/:path*',
    '/crm2',
    '/crm2/:path*',
    '/client2',
    '/client2/:path*',
    '/q2',
    '/q2/:path*',
    '/api/crm2/:path*',
    '/api/client2/:path*',
    '/api/q2/:path*',
    '/api/q2',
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
