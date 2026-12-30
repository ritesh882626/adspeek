import ClientFilesClient from '@/components/crm2/clientPortal/ClientFilesClient';
import { portalDocs } from '@/lib/crm2/portal';
import { asClient, clientToken } from '@/lib/crm2/session';

export const dynamic = 'force-dynamic';

export default async function ClientFilesPage() {
  const docs: any = await asClient(await clientToken(), portalDocs);
  return <ClientFilesClient agreements={(docs?.agreements ?? []).map((a: any) => ({ number: a.number, title: a.title, at: a.at }))} />;
}
