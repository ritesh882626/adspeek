import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken } from '@/lib/crm2/session';
import { NoAccess } from '@/components/crm2/NoAccess';
import PaymentsCollectClient from '@/components/crm2/payments/PaymentsCollectClient';

export const dynamic = 'force-dynamic';

export default async function PaymentsCollectPage() {
  const token = await teamToken();
  try {
    const initial = await asTeam(token, (q, me) =>
      runRead(q, me, 'payments.collect', { view: 'all' })
    );
    return <PaymentsCollectClient initial={initial} />;
  } catch (e: any) {
    if (e?.code === 'NOT_ALLOWED') return <NoAccess />;
    throw e;
  }
}
