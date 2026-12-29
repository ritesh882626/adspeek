import { NextResponse } from 'next/server';
import { requireClientActor, verifySameOrigin } from '@/lib/crm/auth';
import { buildSafeClientPayload } from '@/lib/crm/client-portal';
import { getCrmData } from '@/lib/crm/data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireClientActor();
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }
  const raw = await getCrmData().getClientPortalHome(auth.client.clientId);
  if (!raw) {
    return NextResponse.json({ ok: false, error: 'Client not found' }, { status: 404 });
  }
  return NextResponse.json({ ok: true, data: buildSafeClientPayload(raw, auth.client.email) });
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: 'Invalid origin' }, { status: 403 });
  }
  const auth = await requireClientActor();
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const body = (await req.json()) as {
      action: 'todoSent' | 'designDecide' | 'reportPaid' | 'addRequest' | 'addColleague';
      quoteNo?: string;
      no?: string;
      decision?: 'approve' | 'changes';
      comment?: string;
      paymentId?: string;
      reference?: string;
      text?: string;
      colleagueName?: string;
      colleagueEmail?: string;
    };
    const data = getCrmData();
    const cid = auth.client.clientId;

    if (body.action === 'todoSent') {
      await data.clientMarkTodoSent(cid, body.quoteNo || '', body.no || '');
      return NextResponse.json({ ok: true });
    }
    if (body.action === 'designDecide') {
      await data.clientDecideDesign(cid, auth.client.email, body.quoteNo || '', body.decision || 'approve', body.comment);
      return NextResponse.json({ ok: true });
    }
    if (body.action === 'reportPaid') {
      await data.clientReportPaid(cid, body.paymentId || '', body.reference || '');
      return NextResponse.json({ ok: true });
    }
    if (body.action === 'addRequest') {
      await data.clientAddRequest(cid, body.quoteNo || '', body.text || '');
      return NextResponse.json({ ok: true });
    }
    if (body.action === 'addColleague') {
      await data.addClientContact({ actor: { kind: 'client', email: auth.client.email, name: auth.client.name, clientId: cid, sessionVersion: auth.client.sessionVersion } }, cid, {
        name: body.colleagueName || '',
        email: body.colleagueEmail || '',
        phone: '',
        role: 'Colleague',
        mainApprover: false,
        status: 'Active',
      });
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ ok: false, error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Action failed' },
      { status: 403 }
    );
  }
}
