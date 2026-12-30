import { BASE } from '@/lib/crm2/env';
import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken } from '@/lib/crm2/session';
import { NoAccess } from '@/components/crm2/NoAccess';
import InvoicePrintClient from '@/components/crm2/payments/InvoicePrintClient';

export const dynamic = 'force-dynamic';

export default async function TeamInvoicePage({
  params,
}: {
  params: Promise<{ number: string }>;
}) {
  const { number } = await params;
  const decoded = decodeURIComponent(number);
  const token = await teamToken();
  try {
    const { receipt, client } = await asTeam(token, async (q, me) => {
      const list = (await runRead(q, me, 'payments.received', {
        page: 1,
        q: decoded,
      })) as any;
      const match =
        (list?.rows ?? []).find((r: any) => r.invoice === decoded) ??
        list?.rows?.[0] ??
        null;
      const cl = match?.client_id
        ? ((await runRead(q, me, 'clients.one', { id: match.client_id })) as any)
            ?.client
        : null;
      return { receipt: match, client: cl };
    });
    return (
      <InvoicePrintClient
        invoiceNumber={decoded}
        receipt={receipt}
        client={client}
        backHref={`${BASE}/payments/received/`}
      />
    );
  } catch (e: any) {
    if (e?.code === 'NOT_ALLOWED') return <NoAccess />;
    throw e;
  }
}
