import { NextResponse } from 'next/server';
import { verifySameOrigin } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { isCrmEnabled } from '@/lib/crm/env';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!isCrmEnabled()) return new NextResponse('Not Found', { status: 404 });
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: 'Invalid origin' }, { status: 403 });
  }
  try {
    const body = (await req.json()) as { email?: string };
    const email = String(body.email || '').trim().toLowerCase();
    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    const res = await getCrmData().requestClientCode(email, ip);
    return NextResponse.json({ ok: true, ...res });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Request failed' },
      { status: 400 }
    );
  }
}
