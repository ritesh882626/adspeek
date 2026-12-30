'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import { SOURCES } from '../constants';
import {
  Day,
  Drawer,
  Empty,
  ErrorBanner,
  Money,
  Select,
  Table,
  formatMoney,
  useList,
  useSave,
  useToast,
} from '../ui';

const CATEGORIES = [
  'Meta ads',
  'Google ads',
  'Apollo',
  'Team',
  'Tools & software',
  'Office & travel',
  'Other',
];

export default function ExpensesClient({ initial }: { initial: any }) {
  const router = useRouter();
  const sp = useSearchParams();
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();

  const [month, setMonth] = useState('');
  const [category, setCategory] = useState('');
  const [addOpen, setAddOpen] = useState(sp.get('add') === '1');
  const [editRow, setEditRow] = useState<any | null>(null);
  const [undoId, setUndoId] = useState<string | null>(null);

  const [formCat, setFormCat] = useState('Tools & software');
  const [formDetails, setFormDetails] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formDate, setFormDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [formMethod, setFormMethod] = useState('UPI');
  const [formProject, setFormProject] = useState('');
  const [formSource, setFormSource] = useState<(typeof SOURCES)[number]>('Meta ads');
  const [formBill, setFormBill] = useState('');

  const isDefault = !month && !category;
  const { data, error: loadErr, refresh } = useList<any>(
    'expenses.list',
    { ...(month ? { month } : {}), ...(category ? { category } : {}) },
    isDefault ? initial : undefined
  );

  const rows: any[] = data?.rows ?? [];
  const months: any[] = data?.months ?? [];
  const biggest = data?.biggest;
  const projects: any[] = data?.projects ?? [];

  const curOut = Number(months[months.length - 1]?.out ?? 0);
  const prevOut = Number(months[months.length - 2]?.out ?? 0);
  const needsSource = formCat === 'Meta ads' || formCat === 'Google ads' || formCat === 'Apollo';

  function openNew() {
    setEditRow(null);
    setFormCat('Tools & software');
    setFormDetails('');
    setFormAmount('');
    setFormDate(new Date().toISOString().slice(0, 10));
    setFormMethod('UPI');
    setFormProject('');
    setFormSource('Meta ads');
    setFormBill('');
    setAddOpen(true);
  }

  function openEdit(r: any) {
    setEditRow(r);
    setFormCat(r.category || 'Other');
    setFormDetails(r.details || '');
    setFormAmount(String(r.amount || ''));
    setFormDate(String(r.spent_on || '').slice(0, 10));
    setFormMethod(r.method || 'UPI');
    setFormProject(r.project_id || '');
    setFormBill(r.bill_url || '');
    setAddOpen(true);
  }

  async function saveExpense(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(formAmount);
    if (!amt || amt <= 0) return;
    if (editRow) {
      const res = await run('expense.edit', {
      id: editRow.id,
      version: Number(editRow.version),
      set: {
        category: formCat,
        details: formDetails.trim() || null,
        amount: amt,
        spent_on: formDate,
        method: formMethod || null,
        project_id: formProject || null,
        bill_url: formBill.trim() || null,
      },
    });
      if (res.ok) {
        setAddOpen(false);
        show('Expense updated');
        await refresh();
      }
    } else {
      const res = await run('expense.add', {
        category: formCat,
        details: formDetails.trim() || null,
        amount: amt,
        spent_on: formDate,
        method: formMethod || null,
        project_id: formProject || null,
        bill_url: formBill.trim() || null,
        ...(needsSource ? { source: formSource } : {}),
      });
      if (res.ok) {
        setAddOpen(false);
        show('Expense added');
        await refresh();
      }
    }
  }

  async function deleteExpense(r: any) {
    const res = await run('row.remove', { table: 'expenses', id: r.id });
    if (res.ok) {
      setAddOpen(false);
      setUndoId(r.id);
      setTimeout(() => setUndoId((cur) => (cur === r.id ? null : cur)), 8000);
      await refresh();
    }
  }

  return (
    <div className="lp">
      <ErrorBanner error={error || loadErr} onDismiss={clearError} />

      {undoId ? (
        <div className="card blk fx sb" style={{ marginBottom: 12, padding: '10px 14px' }}>
          <span>Expense deleted</span>
          <button
            type="button"
            className="btn lm"
            onClick={async () => {
              await run('row.bringBack', { table: 'expenses', id: undoId });
              setUndoId(null);
              show('Restored');
              await refresh();
            }}
          >
            Undo
          </button>
        </div>
      ) : null}

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>Expenses</h1>
          <p className="mu sm n">{rows.length} entries</p>
        </div>
        <div className="fx">
          <input
            type="month"
            className="inp"
            style={{ width: 150 }}
            aria-label="Filter by month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
          <button type="button" className="btn bk" onClick={openNew}>
            + Add expense
          </button>
        </div>
      </div>

      <div className="k4 k3">
        <section className="card blk">
          <p className="mu sm">Spent this month</p>
          <p className="big n">
            <Money amount={curOut} />
          </p>
        </section>
        <section className="card">
          <p className="mu sm">Month before</p>
          <p className="big n">
            <Money amount={prevOut} />
          </p>
        </section>
        <section className="card wide">
          <p className="mu sm">Biggest category</p>
          <p className="big">{biggest?.category || '—'}</p>
          {biggest?.amount ? (
            <p className="mu sm">
              <Money amount={biggest.amount} />
            </p>
          ) : null}
        </section>
      </div>

      <div className="tabs" style={{ marginBottom: 14 }}>
        <button
          type="button"
          className={`tab${category === '' ? ' on' : ''}`}
          onClick={() => setCategory('')}
        >
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            className={`tab${category === c ? ' on' : ''}`}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <section className="card lp-list" style={{ padding: 0 }}>
        {rows.length === 0 ? (
          <Empty title="No expenses in this month" />
        ) : (
          <Table
            rowKey={(r) => r.id}
            rows={rows}
            onRowClick={openEdit}
            columns={[
              {
                key: 'category',
                label: 'Expense',
                render: (r) => (
                  <div>
                    <p style={{ fontWeight: 600 }}>{r.category}</p>
                    <p className="mu sm">
                      {[r.details, r.business].filter(Boolean).join(' · ') || '—'}
                    </p>
                  </div>
                ),
              },
              {
                key: 'spent_on',
                label: 'Date',
                render: (r) => <Day value={r.spent_on} />,
              },
              {
                key: 'method',
                label: 'Method',
                hideOnMobile: true,
                render: (r) => <span>{r.method || '—'}</span>,
              },
              {
                key: 'amount',
                label: 'Amount',
                align: 'right',
                render: (r) => (
                  <span style={{ fontWeight: 600 }}>{formatMoney(r.amount)}</span>
                ),
              },
            ]}
          />
        )}
      </section>

      <Drawer
        open={addOpen}
        onClose={() => {
          setAddOpen(false);
          if (sp.get('add')) router.replace(`${BASE}/expenses/`);
        }}
        title={editRow ? 'Edit expense' : 'Add an expense'}
        footer={
          <>
            {editRow ? (
              <button
                type="button"
                className="btn"
                style={{ color: '#8A1C10', marginRight: 'auto' }}
                disabled={saving}
                onClick={() => void deleteExpense(editRow)}
              >
                Delete
              </button>
            ) : null}
            <button type="button" className="btn" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button
              type="submit"
              form="c2-exp-form"
              className="btn bk"
              disabled={saving || !formAmount}
            >
              {saving ? 'Saving...' : 'Save expense'}
            </button>
          </>
        }
      >
        <form id="c2-exp-form" onSubmit={saveExpense} className="col" style={{ gap: 12 }}>
          <div className="fld">
            <label htmlFor="ex-cat">Category</label>
            <Select
              id="ex-cat"
              className="sel"
              value={formCat}
              onChange={(e) => setFormCat(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
          {needsSource && !editRow ? (
            <div className="fld">
              <label htmlFor="ex-src">Lead source</label>
              <Select
                id="ex-src"
                className="sel"
                value={formSource}
                onChange={(e) => setFormSource(e.target.value as any)}
              >
                {SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </div>
          ) : null}
          <div className="a b" style={{ marginBottom: 0 }}>
            <div className="fld">
              <label htmlFor="ex-amt">Amount (₹)</label>
              <input
                id="ex-amt"
                type="number"
                required
                className="inp"
                value={formAmount}
                onChange={(e) => setFormAmount(e.target.value)}
              />
            </div>
            <div className="fld">
              <label htmlFor="ex-date">Date</label>
              <input
                id="ex-date"
                type="date"
                required
                className="inp"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
              />
            </div>
          </div>
          <div className="fld">
            <label htmlFor="ex-det">Details</label>
            <input
              id="ex-det"
              className="inp"
              value={formDetails}
              onChange={(e) => setFormDetails(e.target.value)}
            />
          </div>
          <div className="a b" style={{ marginBottom: 0 }}>
            <div className="fld">
              <label htmlFor="ex-mth">Method</label>
              <input
                id="ex-mth"
                className="inp"
                value={formMethod}
                onChange={(e) => setFormMethod(e.target.value)}
              />
            </div>
            <div className="fld">
              <label htmlFor="ex-prj">Project (optional)</label>
              <Select
                id="ex-prj"
                className="sel"
                value={formProject}
                onChange={(e) => setFormProject(e.target.value)}
              >
                <option value="">None</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.business} · {p.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="fld">
            <label htmlFor="ex-bill">Bill link in Drive (https://)</label>
            <input
              id="ex-bill"
              className="inp"
              value={formBill}
              onChange={(e) => setFormBill(e.target.value)}
            />
          </div>
        </form>
      </Drawer>
    </div>
  );
}
