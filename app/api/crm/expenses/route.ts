import { NextResponse } from 'next/server';
import { requireActor, verifySameOrigin } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: 'Invalid origin' }, { status: 403 });
  }
  const auth = await requireActor('Expenses', 'do');
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const res = await getCrmData().addExpense(
      { actor: auth.actor, requestId: body.requestId },
      {
        date: body.date || new Date().toISOString().slice(0, 10),
        item: String(body.item || ''),
        category: String(body.category || 'Software'),
        amount: Number(body.amount || 0),
        quoteNo: String(body.quoteNo || ''),
        vendor: String(body.vendor || ''),
        paidFrom: String(body.paidFrom || 'Bank'),
        repeatsMonthly: Boolean(body.repeatsMonthly),
        gstClaimable: Boolean(body.gstClaimable),
      }
    );
    return NextResponse.json({ ok: true, ...res });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to save expense' },
      { status: 400 }
    );
  }
}
