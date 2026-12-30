import ClientAgreementClient from '@/components/crm2/clientPortal/ClientAgreementClient';
import { portalDocs } from '@/lib/crm2/portal';
import { asClient, clientToken } from '@/lib/crm2/session';

export const dynamic = 'force-dynamic';

export default async function ClientAgreementPage({ params }: { params: Promise<{ number: string }> }) {
  const number = decodeURIComponent((await params).number);
  const docs: any = await asClient(await clientToken(), portalDocs);
  return <ClientAgreementClient a={(docs?.agreements ?? []).find((x: any) => x.number === number) ?? null} />;
}
