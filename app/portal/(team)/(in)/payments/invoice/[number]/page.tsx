import { BASE } from '@/lib/crm2/env';
import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken } from '@/lib/crm2/session';
import { NoAccess } from '@/components/crm2/NoAccess';
import InvoicePrintClient from '@/components/crm2/payments/InvoicePrintClient';

export const dynamic = 'force-dynamic';

export default async function TeamInvoicePage({ params }: { params: Promise<{ number: string }> }) {
  const number = decodeURIComponent((await params).number);
  const token = await teamToken();
  try {
    const paper = await asTeam(token, (q, me) => runRead(q, me, 'invoice.paper', { number }));
    return <InvoicePrintClient invoiceNumber={number} paper={paper} backHref={`${BASE}/payments/received/`} />;
  } catch (e: any) {
    if (e?.code === 'NOT_ALLOWED') return <NoAccess />;
    throw e;
  }
}
