import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken } from '@/lib/crm2/session';
import { NoAccess } from '@/components/crm2/NoAccess';
import LeadsSummaryClient from '@/components/crm2/leads/LeadsSummaryClient';

export const dynamic = 'force-dynamic';

export default async function LeadsSummaryPage() {
  const token = await teamToken();
  try {
    const initial = await asTeam(token, (q, me) => runRead(q, me, 'leads.summary', {}));
    return <LeadsSummaryClient initial={initial} />;
  } catch (e: any) {
    if (e?.code === 'NOT_ALLOWED') return <NoAccess />;
    throw e;
  }
}
