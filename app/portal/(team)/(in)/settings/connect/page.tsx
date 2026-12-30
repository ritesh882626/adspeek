import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken } from '@/lib/crm2/session';
import { NoAccess } from '@/components/crm2/NoAccess';
import ConnectClient from '@/components/crm2/settings/ConnectClient';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const token = await teamToken();
  try {
    const initial = await asTeam(token, (q, me) => runRead(q, me, 'settings.connect', {}));
    return <ConnectClient initial={initial} />;
  } catch (e: any) {
    if (e?.code === 'NOT_ALLOWED') return <NoAccess />;
    throw e;
  }
}
