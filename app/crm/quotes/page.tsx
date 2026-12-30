import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireActor } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { CrmShell } from '@/components/crm/CrmShell';
import { FilterBar } from '@/components/crm/FilterBar';
import { CrmBadge, DataTable, StateBlock } from '@/components/crm/DataTable';

export const dynamic = 'force-dynamic';
const PAGE_SIZE = 20;

export default async function CrmQuotesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const auth = await requireActor('Quotes', 'see');
  if (!auth.ok) {
    if (auth.status === 401) redirect('/crm/login');
    return (
      <div className="p-6 max-w-lg mx-auto">
        <StateBlock kind="no-access" title="No access to Quotes" message={auth.error} />
      </div>
    );
  }

  const sp = await searchParams;
  const q = (sp.q || '').trim().toLowerCase();
  const status = (sp.status || '').trim();
  const page = Math.max(1, Number(sp.page || 1));

  const data = getCrmData();
  const [pulse, allQuotes] = await Promise.all([data.getPulse({ actor: auth.actor }), data.listQuotes({ actor: auth.actor })]);

  const hidePrices = auth.me.role === 'Project lead';
  const activeQuotes = allQuotes.filter((qt) => qt.status !== 'Replaced');
  const totalValue = activeQuotes.reduce((acc, qt) => acc + (qt.total || 0), 0);

  const statuses = Array.from(new Set(allQuotes.map((qt) => qt.status).filter(Boolean)));
  const filtered = allQuotes.filter((qt) => {
    if (status && qt.status !== status) return false;
    if (q) {
      const hay = `${qt.quoteNo} ${qt.business} ${qt.clientName} ${qt.paymentPlan}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <CrmShell me={auth.me} initialPulse={pulse}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-crm-ink m-0">Quotes</h1>
            <p className="text-xs text-crm-muted mt-0.5 m-0">
              {activeQuotes.length} active quotes (excluding Replaced)
              {!hidePrices ? ` · ₹${totalValue.toLocaleString('en-IN')} total` : ''}
            </p>
          </div>
          {(auth.me.role === 'Owner' || auth.me.role === 'Sales') && (
            <Link
              href="/crm/quotes/new"
              className="min-h-[44px] px-4 rounded-xl bg-crm-ink text-white text-sm font-medium inline-flex items-center"
            >
              New quote
            </Link>
          )}
        </div>

        <FilterBar q={sp.q || ''} status={status} statuses={statuses} placeholder="Search quotes…" page={page} totalPages={totalPages} />

        <DataTable
          rows={paged}
          rowKey={(qt) => `${qt.quoteNo}-v${qt.version}`}
          emptyTitle="No matching quotes"
          columns={[
            {
              key: 'no',
              label: 'Quote #',
              render: (qt) => (
                <Link href={`/crm/quotes/${qt.quoteNo}`} className="font-mono text-crm-ink underline">
                  {qt.quoteNo} <span className="text-crm-muted">v{qt.version}</span>
                </Link>
              ),
            },
            { key: 'biz', label: 'Client', render: (qt) => qt.business || qt.clientName },
            {
              key: 'status',
              label: 'Status',
              render: (qt) => (
                <CrmBadge tone={qt.status === 'Won' ? 'ok' : qt.status === 'Replaced' ? 'neutral' : 'accent'}>
                  {qt.status}
                </CrmBadge>
              ),
            },
            { key: 'plan', label: 'Plan', render: (qt) => qt.paymentPlan || '—' },
            ...(!hidePrices
              ? [
                  {
                    key: 'total',
                    label: 'Total',
                    align: 'right' as const,
                    render: (qt: (typeof paged)[number]) => (
                      <span className="font-mono">₹{(qt.total || 0).toLocaleString('en-IN')}</span>
                    ),
                  },
                ]
              : []),
          ]}
        />
      </div>
    </CrmShell>
  );
}
