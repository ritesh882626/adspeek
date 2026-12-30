import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken } from '@/lib/crm2/session';
import { NoAccess } from '@/components/crm2/NoAccess';
import ProjectsListClient from '@/components/crm2/projects/ProjectsListClient';

export const dynamic = 'force-dynamic';

export default async function ProjectsListPage() {
  const token = await teamToken();
  try {
    const { initial, clients, team } = await asTeam(token, async (q, me) => ({
      initial: await runRead(q, me, 'projects.list', { view: 'all' }),
      clients:
        me.roles[0] === 'super_admin'
          ? ((await runRead(q, me, 'clients.list', { page: 1, view: 'all' })) as any).rows
          : [],
      team: await runRead(q, me, 'team.names', {}),
    }));
    return (
      <ProjectsListClient
        initial={initial}
        clients={clients ?? []}
        team={team ?? []}
      />
    );
  } catch (e: any) {
    if (e?.code === 'NOT_ALLOWED') return <NoAccess />;
    throw e;
  }
}
