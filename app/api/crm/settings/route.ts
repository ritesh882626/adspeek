import { NextResponse } from 'next/server';
import { requireActor, verifySameOrigin } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: 'Invalid origin' }, { status: 403 });
  }
  const auth = await requireActor('Settings', 'do');
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const data = getCrmData();
    if (Array.isArray(body.team)) {
      const activeOwners = body.team.filter(
        (m: { role: string; status: string }) => m.role === 'Owner' && m.status === 'Active'
      );
      if (activeOwners.length === 0) {
        return NextResponse.json(
          { ok: false, error: 'The last active owner cannot be turned off' },
          { status: 400 }
        );
      }
    }
    await data.saveSettings({ actor: auth.actor, requestId: body.requestId }, body);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to save settings' },
      { status: 400 }
    );
  }
}
