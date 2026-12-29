import { NextResponse } from 'next/server';
import { requireActor, verifySameOrigin } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { computePaymentSchedule } from '@/lib/quote/workspace';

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
    const body = await req.json();
    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return NextResponse.json({ ok: false, error: 'Add at least one item' }, { status: 400 });
    }

    const oneTime = items
      .filter((i: { billing: string }) => i.billing === 'One-time' || i.billing === 'Setup')
      .reduce((a: number, i: { amount: number; quantity?: number }) => a + Number(i.amount) * Number(i.quantity || 1), 0);
    const d = Number(body.discountPct || 0);
    const gstPct = Number(body.gstPct || 0);
    const net = Math.round(oneTime * (1 - d / 100));
    const oneTimeWithGst = Math.round(net * (1 + gstPct / 100));

    if (Array.isArray(body.payments) && body.payments.length > 0) {
      const sched = computePaymentSchedule(oneTimeWithGst, body.payments);
      if (!sched.isValid) {
        return NextResponse.json({ ok: false, error: sched.error || 'Invalid payment plan' }, { status: 400 });
      }
    }

    const data = getCrmData();
    const settings = await data.getSettings({ actor: auth.actor });
    if (d > settings.freeDiscount && !String(body.discountNote || '').trim()) {
      return NextResponse.json({ ok: false, error: `Discount above ${settings.freeDiscount}% requires a reason` }, { status: 400 });
    }
    if (d > settings.largestDiscount && auth.me.role !== 'Owner') {
      return NextResponse.json({ ok: false, error: 'Above sales limit — ask the owner to approve' }, { status: 403 });
    }

    const created = await data.createQuote({ actor: auth.actor, requestId: body.requestId }, body);
    const link = await data.createQuoteLink({ actor: auth.actor }, created.quoteNo);
    return NextResponse.json({ ok: true, ...created, token: link.token });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to create quote' },
      { status: 400 }
    );
  }
}
