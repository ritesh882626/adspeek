import { NextResponse } from 'next/server';
import { requireActor, verifySameOrigin } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: 'Invalid origin' }, { status: 403 });
  }
  const auth = await requireActor('Leads', 'do');
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const body = (await req.json()) as {
      action?: 'save' | 'log';
      leadId?: string;
      text?: string;
      type?: string;
      data?: Record<string, unknown>;
      requestId?: string;
    };
    const data = getCrmData();
    if (body.action === 'log' && body.leadId && body.text) {
      await data.logLeadNote({ actor: auth.actor, requestId: body.requestId }, body.leadId, body.text, body.type);
      return NextResponse.json({ ok: true });
    }
    // The "Add lead" form sends its fields directly; the lead page sends them inside `data`.
    const { action: _action, requestId, data: nested, ...direct } = body as Record<string, unknown> & typeof body;
    const input = nested ?? direct;
    if (!input.leadId && !String(input.name || input.business || '').trim()) {
      return NextResponse.json({ ok: false, error: 'Add a name or a business' }, { status: 400 });
    }
    const res = await data.saveLead({ actor: auth.actor, requestId }, input);
    return NextResponse.json({ ok: true, ...res });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to save lead' },
      { status: 400 }
    );
  }
}
