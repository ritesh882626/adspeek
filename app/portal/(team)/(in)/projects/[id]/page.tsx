import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken } from '@/lib/crm2/session';
import { NoAccess } from '@/components/crm2/NoAccess';
import ProjectOneClient from '@/components/crm2/projects/ProjectOneClient';

export const dynamic = 'force-dynamic';

export default async function ProjectOnePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const token = await teamToken();
  try {
    const { initial, team } = await asTeam(token, async (q, me) => ({
      initial: await runRead(q, me, 'projects.one', { id }),
      team: await runRead(q, me, 'team.names', {}),
    }));
    return <ProjectOneClient id={id} initial={initial} allTeam={team ?? []} />;
  } catch (e: any) {
    if (e?.code === 'NOT_ALLOWED') return <NoAccess />;
    throw e;
  }
}
