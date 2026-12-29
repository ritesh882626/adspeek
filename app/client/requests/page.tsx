import { redirect } from 'next/navigation';
import { requireClientActor } from '@/lib/crm/auth';
import { buildSafeClientPayload } from '@/lib/crm/client-portal';
import { getCrmData } from '@/lib/crm/data';
import { ClientHomeClient } from '@/components/client/ClientHomeClient';

export const dynamic = 'force-dynamic';

export default async function ClientRequestsPage() {
  const auth = await requireClientActor();
  if (!auth.ok) redirect('/client/login');
  const raw = await getCrmData().getClientPortalHome(auth.client.clientId);
  if (!raw) redirect('/client/login');
  return <ClientHomeClient data={buildSafeClientPayload(raw, auth.client.email)} section="requests" />;
}
