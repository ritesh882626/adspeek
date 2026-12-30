import { openQuote } from '@/lib/crm2/portal';
import { asNobody } from '@/lib/crm2/session';
import PublicQuoteClient from '@/components/crm2/quotes/PublicQuoteClient';

export const dynamic = 'force-dynamic';

export default async function PublicQuotePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const initial = await asNobody((q) => openQuote(q, token));
  return <PublicQuoteClient token={token} initial={initial} />;
}
