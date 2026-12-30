import { redirect } from 'next/navigation';
import { requireActor } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { formatHumanDate } from '@/lib/crm/format';
import { CrmShell } from '@/components/crm/CrmShell';
import { DataTable, StateBlock } from '@/components/crm/DataTable';
import { ExpensesClient } from '@/components/crm/ExpensesClient';

export const dynamic = 'force-dynamic';

export default async function CrmExpensesPage() {
  const auth = await requireActor('Expenses', 'see');
  if (!auth.ok) {
    if (auth.status === 401) redirect('/crm/login');
    return (
      <div className="p-6 max-w-lg mx-auto">
        <StateBlock kind="no-access" title="No access to Expenses" message={auth.error} />
      </div>
    );
  }

  const data = getCrmData();
  const [pulse, expenses] = await Promise.all([data.getPulse({ actor: auth.actor }), data.listExpenses({ actor: auth.actor })]);
  const total = expenses.reduce((a, e) => a + e.amount, 0);

  return (
    <CrmShell me={auth.me} initialPulse={pulse}>
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="text-xl font-semibold text-crm-ink m-0">Expenses</h1>
          <p className="text-xs text-crm-muted mt-0.5 m-0 font-mono">
            {expenses.length} entries · Total ₹{total.toLocaleString('en-IN')}
          </p>
        </div>

        <ExpensesClient />

        <DataTable
          rows={expenses}
          rowKey={(e) => e.id}
          emptyTitle="No expenses recorded"
          columns={[
            { key: 'date', label: 'Date', render: (e) => <span className="font-mono text-xs">{formatHumanDate(e.date)}</span> },
            { key: 'item', label: 'Item', render: (e) => e.item },
            { key: 'cat', label: 'Category', render: (e) => e.category },
            { key: 'q', label: 'Project', render: (e) => <span className="font-mono text-xs">{e.quoteNo || '—'}</span> },
            { key: 'amt', label: 'Amount', align: 'right', render: (e) => <span className="font-mono">₹{e.amount.toLocaleString('en-IN')}</span> },
          ]}
        />
      </div>
    </CrmShell>
  );
}
