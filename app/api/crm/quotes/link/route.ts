import { NextResponse } from 'next/server';
import { requireActor, verifySameOrigin } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: 'Invalid origin' }, { status: 403 });
  }
  const auth = await requireActor('Quotes', 'do');
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }
  try {
    const { quoteNo } = (await req.json()) as { quoteNo: string };
    const res = await getCrmData().createQuoteLink({ actor: auth.actor }, quoteNo);
    return NextResponse.json({ ok: true, ...res });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Could not create link' },
      { status: 400 }
    );
  }
}
