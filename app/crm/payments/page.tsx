import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireActor } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { CrmShell } from '@/components/crm/CrmShell';
import { FilterBar } from '@/components/crm/FilterBar';
import { CrmBadge, DataTable, StateBlock } from '@/components/crm/DataTable';
import { formatHumanDate } from '@/lib/crm/format';
import { PaymentsActionClient } from '@/components/crm/PaymentsActionClient';

export const dynamic = 'force-dynamic';
const PAGE_SIZE = 20;

export default async function CrmPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const auth = await requireActor('Payments', 'see');
  if (!auth.ok) {
    if (auth.status === 401) redirect('/crm/login');
    return (
      <div className="p-6 max-w-lg mx-auto">
        <StateBlock kind="no-access" title="No access to Payments" message={auth.error} />
      </div>
    );
  }

  const sp = await searchParams;
  const q = (sp.q || '').trim().toLowerCase();
  const status = (sp.status || '').trim();
  const page = Math.max(1, Number(sp.page || 1));

  const data = getCrmData();
  const [pulse, payments] = await Promise.all([data.getPulse({ actor: auth.actor }), data.listPayments({ actor: auth.actor })]);

  const hideAmounts = auth.me.role === 'Project lead';
  const totalReceived = payments.reduce((a, p) => a + p.received, 0);
  const totalDueNow = payments
    .filter((p) => p.status === 'Due now' || p.status === 'Overdue' || p.status === 'Part received' || p.status === 'Client says paid')
    .reduce((a, p) => a + p.balance, 0);
  const totalStillToCome = payments
    .filter((p) => p.status === 'Still to come')
    .reduce((a, p) => a + p.balance, 0);

  const statuses = Array.from(new Set(payments.map((p) => p.status)));
  const filtered = payments.filter((p) => {
    // Parts of unsigned quotes are not money we expect yet: show them only when asked for.
    if (!status && p.status === 'Not agreed') return false;
    if (status && p.status !== status) return false;
    if (q) {
      const hay = `${p.paymentId} ${p.quoteNo} ${p.business} ${p.payment}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <CrmShell me={auth.me} initialPulse={pulse}>
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="text-xl font-semibold text-crm-ink m-0">Payments</h1>
        </div>

        {!hideAmounts && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white border border-crm-border rounded-2xl p-4">
              <div className="text-xs text-crm-muted">Received</div>
              <div className="text-xl font-semibold font-mono text-emerald-700 mt-1">₹{totalReceived.toLocaleString('en-IN')}</div>
            </div>
            <div className="bg-white border border-crm-border rounded-2xl p-4">
              <div className="text-xs text-crm-muted">Due &amp; Overdue</div>
              <div className="text-xl font-semibold font-mono text-crm-ink mt-1">₹{totalDueNow.toLocaleString('en-IN')}</div>
            </div>
            <div className="bg-white border border-crm-border rounded-2xl p-4">
              <div className="text-xs text-crm-muted">Still to come</div>
              <div className="text-xl font-semibold font-mono text-crm-muted mt-1">₹{totalStillToCome.toLocaleString('en-IN')}</div>
            </div>
          </div>
        )}

        {(auth.me.role === 'Owner' || auth.me.role === 'Accounts') && (
          <PaymentsActionClient payments={payments} />
        )}

        <FilterBar q={sp.q || ''} status={status} statuses={statuses} placeholder="Search payments…" page={page} totalPages={totalPages} />

        <DataTable
          rows={paged}
          rowKey={(p) => p.paymentId}
          emptyTitle="No matching payments"
          columns={[
            {
              key: 'id',
              label: 'Part',
              render: (p) => (
                <div>
                  <div className="font-medium">{p.payment}</div>
                  <Link href={`/crm/projects/${p.quoteNo}`} className="font-mono text-xs text-crm-muted underline">
                    {p.quoteNo}
                  </Link>
                </div>
              ),
            },
            { key: 'biz', label: 'Business', render: (p) => p.business },
            { key: 'when', label: 'Due step', render: (p) => p.dueWhen },
            { key: 'dueDate', label: 'Due date', render: (p) => formatHumanDate(p.dueDate) },
            {
              key: 'status',
              label: 'Status',
              render: (p) => (
                <CrmBadge tone={p.status === 'Paid' ? 'ok' : p.status === 'Overdue' ? 'danger' : 'warn'}>
                  {p.status}
                </CrmBadge>
              ),
            },
            ...(!hideAmounts
              ? [
                  {
                    key: 'amt',
                    label: 'Amount',
                    align: 'right' as const,
                    render: (p: (typeof paged)[number]) => (
                      <span className="font-mono">₹{p.amount.toLocaleString('en-IN')}</span>
                    ),
                  },
                  {
                    key: 'bal',
                    label: 'Balance',
                    align: 'right' as const,
                    render: (p: (typeof paged)[number]) => (
                      <span className="font-mono">₹{p.balance.toLocaleString('en-IN')}</span>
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
