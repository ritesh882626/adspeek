import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken } from '@/lib/crm2/session';
import { NoAccess } from '@/components/crm2/NoAccess';
import HistoryClient from '@/components/crm2/settings/HistoryClient';

export const dynamic = 'force-dynamic';

export default async function SettingsHistoryPage() {
  const token = await teamToken();
  try {
    const { initial, team } = await asTeam(token, async (q, me) => ({
      initial: await runRead(q, me, 'settings.history', { page: 1 }),
      team: await runRead(q, me, 'team.names', {}),
    }));
    return <HistoryClient initial={initial} team={team ?? []} />;
  } catch (e: any) {
    if (e?.code === 'NOT_ALLOWED') return <NoAccess />;
    throw e;
  }
}
