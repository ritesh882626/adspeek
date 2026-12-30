import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken } from '@/lib/crm2/session';
import { NoAccess } from '@/components/crm2/NoAccess';
import QuotesListClient from '@/components/crm2/quotes/QuotesListClient';

export const dynamic = 'force-dynamic';

export default async function QuotesListPage() {
  const token = await teamToken();
  try {
    const initial = await asTeam(token, (q, me) =>
      runRead(q, me, 'quotes.list', { page: 1, view: 'all' })
    );
    return <QuotesListClient initial={initial} />;
  } catch (e: any) {
    if (e?.code === 'NOT_ALLOWED') return <NoAccess />;
    throw e;
  }
}
