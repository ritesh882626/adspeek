import { redirect } from 'next/navigation';
import { requireActor } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { CrmShell } from '@/components/crm/CrmShell';
import { DataTable, StateBlock } from '@/components/crm/DataTable';

export const dynamic = 'force-dynamic';

export default async function CrmReportsPage() {
  const auth = await requireActor('Expenses', 'see');
  if (!auth.ok) {
    if (auth.status === 401) redirect('/crm/login');
    return (
      <div className="p-6 max-w-lg mx-auto">
        <StateBlock kind="no-access" title="No access to Reports" message={auth.error} />
      </div>
    );
  }

  const data = getCrmData();
  const [pulse, quotes, payments, expenses] = await Promise.all([
    data.getPulse({ actor: auth.actor }),
    data.listQuotes({ actor: auth.actor }),
    data.listPayments({ actor: auth.actor }),
    data.listExpenses({ actor: auth.actor }),
  ]);

  const wonQuotes = quotes.filter((q) => q.status === 'Won');

  // Data-driven breakdown by service
  const byServiceMap = new Map<string, number>();
  wonQuotes.forEach((q) => {
    q.items.forEach((it) => {
      byServiceMap.set(it.service, (byServiceMap.get(it.service) || 0) + it.amount);
    });
  });
  const byService = Array.from(byServiceMap.entries()).map(([service, amount]) => ({ service, amount }));

  // Profit per project = received minus expenses with that quoteNo
  const profitRows = wonQuotes.map((q) => {
    const received = payments.filter((p) => p.quoteNo === q.quoteNo).reduce((a, p) => a + p.received, 0);
    const exp = expenses.filter((e) => e.quoteNo === q.quoteNo).reduce((a, e) => a + e.amount, 0);
    return {
      quoteNo: q.quoteNo,
      business: q.business || q.clientName,
      received,
      expenses: exp,
      profit: received - exp,
    };
  });

  return (
    <CrmShell me={auth.me} initialPulse={pulse}>
      <div className="flex flex-col gap-6">
        <h1 className="text-xl font-semibold text-crm-ink m-0">Reports</h1>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold m-0">Revenue by service (from data)</h2>
          <DataTable
            rows={byService}
            rowKey={(r) => r.service}
            columns={[
              { key: 'srv', label: 'Service', render: (r) => r.service },
              { key: 'amt', label: 'Booked', align: 'right', render: (r) => <span className="font-mono">₹{r.amount.toLocaleString('en-IN')}</span> },
            ]}
          />
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold m-0">Profit per project</h2>
          <DataTable
            rows={profitRows}
            rowKey={(r) => r.quoteNo}
            columns={[
              { key: 'no', label: 'Project', render: (r) => <span className="font-mono">{r.quoteNo}</span> },
              { key: 'biz', label: 'Business', render: (r) => r.business },
              { key: 'rec', label: 'Received', align: 'right', render: (r) => <span className="font-mono">₹{r.received.toLocaleString('en-IN')}</span> },
              { key: 'exp', label: 'Expenses', align: 'right', render: (r) => <span className="font-mono">₹{r.expenses.toLocaleString('en-IN')}</span> },
              { key: 'prof', label: 'Profit', align: 'right', render: (r) => <span className="font-mono font-semibold">₹{r.profit.toLocaleString('en-IN')}</span> },
            ]}
          />
        </section>
      </div>
    </CrmShell>
  );
}
