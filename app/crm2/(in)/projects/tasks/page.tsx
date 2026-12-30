import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken } from '@/lib/crm2/session';
import { NoAccess } from '@/components/crm2/NoAccess';
import TasksClient from '@/components/crm2/projects/TasksClient';

export const dynamic = 'force-dynamic';

export default async function TasksPage() {
  const token = await teamToken();
  try {
    const initial = await asTeam(token, (q, me) =>
      runRead(q, me, 'tasks.list', { mine: 'yes', view: 'all' })
    );
    return <TasksClient initial={initial ?? []} />;
  } catch (e: any) {
    if (e?.code === 'NOT_ALLOWED') return <NoAccess />;
    throw e;
  }
}
