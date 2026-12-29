import { NextResponse } from 'next/server';
import { CRM_COOKIE_NAME, verifySameOrigin } from '@/lib/crm/auth';
import { isCrmEnabled } from '@/lib/crm/env';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!isCrmEnabled()) {
    return new NextResponse('Not Found', { status: 404 });
  }
  if (!verifySameOrigin(req)) {
    return Response.json({ ok: false, error: 'Invalid origin' }, { status: 403 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(CRM_COOKIE_NAME);
  return res;
}
