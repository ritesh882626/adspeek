import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken } from '@/lib/crm2/session';
import { NoAccess } from '@/components/crm2/NoAccess';
import MonthlyClient from '@/components/crm2/projects/MonthlyClient';

export const dynamic = 'force-dynamic';

export default async function ProjectsMonthlyPage() {
  const token = await teamToken();
  try {
    const { initial, team } = await asTeam(token, async (q, me) => ({
      initial: await runRead(q, me, 'projects.monthly', {}),
      team: await runRead(q, me, 'team.names', {}),
    }));
    return <MonthlyClient initial={initial ?? []} team={team ?? []} />;
  } catch (e: any) {
    if (e?.code === 'NOT_ALLOWED') return <NoAccess />;
    throw e;
  }
}
