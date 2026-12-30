import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken } from '@/lib/crm2/session';
import { NoAccess } from '@/components/crm2/NoAccess';
import ClientsListClient from '@/components/crm2/clients/ClientsListClient';

export const dynamic = 'force-dynamic';

export default async function ClientsListPage() {
  const token = await teamToken();
  try {
    const initial = await asTeam(token, (q, me) =>
      runRead(q, me, 'clients.list', { page: 1, view: 'all' })
    );
    return <ClientsListClient initial={initial} />;
  } catch (e: any) {
    if (e?.code === 'NOT_ALLOWED') return <NoAccess />;
    throw e;
  }
}
