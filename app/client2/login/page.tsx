import { redirect } from 'next/navigation';
import { CLIENT_BASE } from '@/lib/crm2/env';
import { clientToken } from '@/lib/crm2/session';
import ClientLoginClient from '@/components/crm2/clientPortal/ClientLoginClient';

export const dynamic = 'force-dynamic';

export default async function Client2LoginPage() {
  if (await clientToken()) {
    redirect(`${CLIENT_BASE}/`);
  }
  return <ClientLoginClient />;
}
