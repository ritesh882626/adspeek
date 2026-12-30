import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken } from '@/lib/crm2/session';
import { NoAccess } from '@/components/crm2/NoAccess';
import QuotePaperClient from '@/components/crm2/quotes/QuotePaperClient';

export const dynamic = 'force-dynamic';

export default async function QuotePaperPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ see?: string }> }) {
  const { id } = await params;
  const { see } = await searchParams;
  const token = await teamToken();
  try {
    const d = await asTeam(token, (q, me) => runRead(q, me, 'quotes.paper', { id }));
    return <QuotePaperClient id={id} d={d} first={see === 'agreement' ? 'agreement' : 'main'} />;
  } catch (e: any) {
    if (e?.code === 'NOT_ALLOWED') return <NoAccess />;
    throw e;
  }
}
