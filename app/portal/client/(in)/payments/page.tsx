import ClientPaymentsClient from '@/components/crm2/clientPortal/ClientPaymentsClient';
import { nextPay } from '@/lib/crm2/portal';
import { asClient, clientToken } from '@/lib/crm2/session';

export const dynamic = 'force-dynamic';

export default async function ClientPaymentsPage() {
  return <ClientPaymentsClient pay={await asClient(await clientToken(), nextPay)} />;
}
