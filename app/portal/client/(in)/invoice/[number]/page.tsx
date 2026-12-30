import { CLIENT_BASE } from '@/lib/crm2/env';
import { invoiceDoc } from '@/lib/crm2/portal';
import { asClient, clientToken } from '@/lib/crm2/session';
import InvoicePrintClient from '@/components/crm2/payments/InvoicePrintClient';

export const dynamic = 'force-dynamic';

export default async function ClientInvoicePage({ params }: { params: Promise<{ number: string }> }) {
  const number = decodeURIComponent((await params).number);
  const token = await clientToken();
  // Someone else's invoice looks the same as one that does not exist.
  const paper = await asClient(token, (q) => invoiceDoc(q, number)).catch((e: any) => { if (e?.code === 'NOT_ALLOWED') return null; throw e; });
  return <InvoicePrintClient invoiceNumber={number} paper={paper} backHref={`${CLIENT_BASE}/payments/`} />;
}
