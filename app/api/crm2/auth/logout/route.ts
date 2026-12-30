import { NextResponse } from 'next/server';
import { TEAM_COOKIE, sameSite } from '@/lib/crm2/session';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
export async function POST(req: Request) {
  if (!sameSite(req)) return Response.json({ ok: false }, { status: 403 });
  const r = NextResponse.json({ ok: true, data: null }); r.cookies.delete(TEAM_COOKIE); return r;
}
