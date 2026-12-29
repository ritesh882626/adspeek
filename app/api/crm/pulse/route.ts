import { NextResponse } from 'next/server';
import { requireTeamSession } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const auth = await requireTeamSession();
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }
  try {
    const pulse = await getCrmData().checkForNews(Number(new URL(req.url).searchParams.get('rev') ?? -1));
    return NextResponse.json({ ok: true, ...pulse });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to load pulse' },
      { status: 502 }
    );
  }
}
