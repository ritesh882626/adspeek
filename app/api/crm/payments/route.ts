import { NextResponse } from 'next/server';
import { requireActor, verifySameOrigin } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: 'Invalid origin' }, { status: 403 });
  }
  const auth = await requireActor('Payments', 'do');
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const body = (await req.json()) as {
      requestId?: string;
      parts?: Array<{ paymentId: string; amount: number }>;
      date?: string;
      method?: string;
      reference?: string;
      reason?: string;
    };
    const parts = Array.isArray(body.parts) ? body.parts : [];
    if (!parts.length) {
      return NextResponse.json({ ok: false, error: 'Select at least one payment part' }, { status: 400 });
    }
    if (parts.some((p) => p.amount < 0) && !String(body.reason || '').trim()) {
      return NextResponse.json({ ok: false, error: 'Reversing entry requires a reason' }, { status: 400 });
    }
    const res = await getCrmData().recordPayment(
      { actor: auth.actor, requestId: body.requestId },
      {
        parts,
        date: body.date || new Date().toISOString().slice(0, 10),
        method: body.method || 'UPI',
        reference: body.reference || '',
        reason: body.reason,
      }
    );
    return NextResponse.json({ ok: true, ...res });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Payment action failed' },
      { status: 400 }
    );
  }
}
