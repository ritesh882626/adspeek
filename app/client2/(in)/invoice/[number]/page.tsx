import { CLIENT_BASE } from '@/lib/crm2/env';
import { portalHome } from '@/lib/crm2/portal';
import { asClient, clientToken } from '@/lib/crm2/session';
import InvoicePrintClient from '@/components/crm2/payments/InvoicePrintClient';

export const dynamic = 'force-dynamic';

export default async function ClientInvoicePage({
  params,
}: {
  params: Promise<{ number: string }>;
}) {
  const { number } = await params;
  const decoded = decodeURIComponent(number);
  const token = await clientToken();
  const home: any = await asClient(token, portalHome);
  const inv = (home?.invoices ?? []).find((x: any) => x.number === decoded) ?? null;

  return (
    <InvoicePrintClient
      invoiceNumber={decoded}
      receipt={
        inv
          ? {
              received_on: inv.paid_on,
              amount: inv.amount,
              business: home?.client?.business,
              for: 'adspeek project payment',
            }
          : null
      }
      client={home?.client ? { business: home.client.business } : null}
      backHref={`${CLIENT_BASE}/payments/`}
    />
  );
}
