import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireActor } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { CrmShell } from '@/components/crm/CrmShell';
import { CrmBadge, DataTable, StateBlock } from '@/components/crm/DataTable';

export const dynamic = 'force-dynamic';

export default async function CrmMonthlyPage() {
  const auth = await requireActor('Projects', 'see');
  if (!auth.ok) {
    if (auth.status === 401) redirect('/crm/login');
    return <StateBlock kind="no-access" title="No access" message={auth.error} />;
  }

  const data = getCrmData();
  const [pulse, quotes] = await Promise.all([data.getPulse({ actor: auth.actor }), data.listQuotes({ actor: auth.actor })]);
  const monthlyRows = quotes
    .filter((q) => q.status === 'Won' && q.monthly > 0)
    .map((q) => ({
      quoteNo: q.quoteNo,
      business: q.business || q.clientName,
      services: q.items.filter((i) => i.billing === 'Monthly').map((i) => i.item).join(', '),
      monthly: q.monthly,
    }));

  const hideAmounts = auth.me.role === 'Project lead' || auth.me.role === 'Developer';

  return (
    <CrmShell me={auth.me} initialPulse={pulse}>
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="text-xl font-semibold text-crm-ink m-0">Monthly services</h1>
          <p className="text-xs text-crm-muted mt-0.5 m-0">{monthlyRows.length} active retainers</p>
        </div>

        <DataTable
          rows={monthlyRows}
          rowKey={(r) => r.quoteNo}
          emptyTitle="No monthly retainers"
          columns={[
            {
              key: 'no',
              label: 'Project',
              render: (r) => <Link href={`/crm/projects/${r.quoteNo}`} className="font-mono underline">{r.quoteNo}</Link>,
            },
            { key: 'biz', label: 'Business', render: (r) => r.business },
            { key: 'srv', label: 'Services', render: (r) => r.services },
            { key: 'st', label: 'Status', render: () => <CrmBadge tone="ok">Active</CrmBadge> },
            ...(!hideAmounts
              ? [{ key: 'amt', label: 'Monthly', align: 'right' as const, render: (r: (typeof monthlyRows)[number]) => <span className="font-mono">₹{r.monthly.toLocaleString('en-IN')}/mo</span> }]
              : []),
          ]}
        />
      </div>
    </CrmShell>
  );
}
