import { NextResponse } from 'next/server';
import { requireActor, verifySameOrigin } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: 'Invalid origin' }, { status: 403 });
  }
  const auth = await requireActor('Clients', 'do');
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }
  try {
    const body = (await req.json()) as {
      clientId?: string;
      name?: string;
      email?: string;
      phone?: string;
      role?: string;
      mainApprover?: boolean;
      requestId?: string;
    };
    if (!body.clientId || !body.email) {
      return NextResponse.json({ ok: false, error: 'clientId and email are required' }, { status: 400 });
    }
    await getCrmData().addClientContact(
      { actor: auth.actor, requestId: body.requestId },
      body.clientId,
      {
        name: body.name || body.email,
        email: body.email,
        phone: body.phone || '',
        role: body.role || 'Colleague',
        mainApprover: Boolean(body.mainApprover),
        status: 'Active',
      }
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Could not update client contact' },
      { status: 400 }
    );
  }
}
