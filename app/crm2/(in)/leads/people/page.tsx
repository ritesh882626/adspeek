import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken } from '@/lib/crm2/session';
import { NoAccess } from '@/components/crm2/NoAccess';
import PeopleClient from '@/components/crm2/leads/PeopleClient';

export const dynamic = 'force-dynamic';

export default async function LeadsPeoplePage() {
  const token = await teamToken();
  try {
    const { initial, team } = await asTeam(token, async (q, me) => ({
      initial: await runRead(q, me, 'leads.people', { page: 1, view: 'all', sort: 'next' }),
      team: await runRead(q, me, 'team.names', {}),
    }));
    return <PeopleClient initial={initial} initialTeam={team ?? []} />;
  } catch (e: any) {
    if (e?.code === 'NOT_ALLOWED') return <NoAccess />;
    throw e;
  }
}
