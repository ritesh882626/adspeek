import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken } from '@/lib/crm2/session';
import { NoAccess } from '@/components/crm2/NoAccess';
import PaymentsReceivedClient from '@/components/crm2/payments/PaymentsReceivedClient';

export const dynamic = 'force-dynamic';

export default async function PaymentsReceivedPage() {
  const token = await teamToken();
  try {
    const initial = await asTeam(token, (q, me) =>
      runRead(q, me, 'payments.received', { page: 1, view: 'all' })
    );
    return <PaymentsReceivedClient initial={initial} />;
  } catch (e: any) {
    if (e?.code === 'NOT_ALLOWED') return <NoAccess />;
    throw e;
  }
}
