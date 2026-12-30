import { redirect } from 'next/navigation';
import { CLIENT_BASE } from '@/lib/crm2/env';
import { asClient, clientToken } from '@/lib/crm2/session';
import ClientLoginClient from '@/components/crm2/clientPortal/ClientLoginClient';

export const dynamic = 'force-dynamic';

export default async function Client2LoginPage() {
  const token = await clientToken();
  if (token && (await asClient(token, async () => true).catch(() => false))) {
    redirect(`${CLIENT_BASE}/`);
  }
  return <ClientLoginClient />;
}
