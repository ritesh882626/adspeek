import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireActor } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { CrmShell } from '@/components/crm/CrmShell';
import { QuoteActionsClient } from '@/components/crm/QuoteActionsClient';
import { CrmBadge, StateBlock } from '@/components/crm/ui';

export const dynamic = 'force-dynamic';

export default async function CrmQuoteDetailPage({
  params,
}: {
  params: Promise<{ no: string }>;
}) {
  const auth = await requireActor('Quotes', 'see');
  if (!auth.ok) {
    if (auth.status === 401) redirect('/crm/login');
    return (
      <div className="p-6 max-w-lg mx-auto">
        <StateBlock kind="no-access" title="No access" message={auth.error} />
      </div>
    );
  }

  const { no } = await params;
  const data = getCrmData();
  const [pulse, quote] = await Promise.all([data.getPulse({ actor: auth.actor }), data.getQuote({ actor: auth.actor }, no)]);

  if (!quote) {
    return (
      <CrmShell me={auth.me} initialPulse={pulse}>
        <StateBlock kind="empty" title="Quote not found" action={<Link href="/crm/quotes" className="text-sm underline">Back to quotes</Link>} />
      </CrmShell>
    );
  }

  const hidePrices = auth.me.role === 'Project lead';

  return (
    <CrmShell me={auth.me} initialPulse={pulse}>
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <Link href="/crm/quotes" className="text-xs text-crm-muted hover:text-crm-ink">
              ← Back to quotes
            </Link>
            <h1 className="text-xl font-semibold text-crm-ink mt-1 m-0">
              {quote.quoteNo} · v{quote.version} — {quote.business || quote.clientName}
            </h1>
          </div>
          <CrmBadge tone={quote.status === 'Won' ? 'ok' : 'accent'}>{quote.status}</CrmBadge>
        </div>

        {(auth.me.role === 'Owner' || auth.me.role === 'Sales') && (
          <QuoteActionsClient quoteNo={quote.quoteNo} open={['New', 'Quote sent', 'Proposal sent'].includes(quote.status)} won={quote.status === 'Won'} />
        )}

        <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-3">
          <h2 className="text-sm font-semibold m-0">Items ({quote.items.length})</h2>
          {quote.items.map((it, idx) => (
            <div key={idx} className="flex items-center justify-between gap-3 text-sm border-b border-crm-border/60 pb-2 last:border-0">
              <div>
                <div className="font-medium">{it.item}</div>
                <div className="text-xs text-crm-muted">{it.service} · {it.billing}{it.detail ? ` · ${it.detail}` : ''}</div>
              </div>
              {!hidePrices && (
                <div className="font-mono text-sm">
                  ₹{it.amount.toLocaleString('en-IN')}
                </div>
              )}
            </div>
          ))}
        </div>

        {!hidePrices && quote.payments.length > 0 && (
          <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-2">
            <h2 className="text-sm font-semibold m-0">Payment plan ({quote.paymentPlan})</h2>
            {quote.payments.map((p, idx) => (
              <div key={idx} className="flex items-center justify-between text-sm border-b border-crm-border/60 pb-2 last:border-0">
                <span>
                  Part {idx + 1} of {quote.payments.length} · {p.payment} ({p.share}%, {p.when})
                </span>
                <span className="font-mono">₹{p.amount.toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </CrmShell>
  );
}
