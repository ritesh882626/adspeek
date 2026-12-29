import { getCrmData } from '@/lib/crm/data';
import { QuoteAcceptClient } from '@/components/crm/QuoteAcceptClient';

export const dynamic = 'force-dynamic';

export default async function PrivateQuotePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  try {
    const res = await getCrmData().getQuoteByLink(token);
    return (
      <QuoteAcceptClient
        token={token}
        status={res.status}
        quote={res.quote}
      />
    );
  } catch {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="bg-white border border-crm-border rounded-2xl p-8 max-w-md w-full text-center">
          <div className="text-base font-semibold">Link not found or expired</div>
          <p className="text-sm text-crm-muted mt-2 m-0">
            Ask your AdsPeek contact for a fresh quote link.
          </p>
        </div>
      </div>
    );
  }
}
