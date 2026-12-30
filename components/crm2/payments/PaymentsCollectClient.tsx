'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import { useCrm2Me } from '../Frame';
import {
  Day,
  Empty,
  ErrorBanner,
  Loading,
  Money,
  Stage,
  Table,
  formatMoney,
  useList,
  useSave,
  useToast,
} from '../ui';
import { PaymentsTabs } from './PaymentsTabs';
import { RecordPaymentDrawer } from './RecordPaymentDrawer';

const VIEWS = [
  { k: 'all', l: 'All' },
  { k: 'late', l: 'Late' },
  { k: 'due', l: 'Due this week' },
  { k: 'coming', l: 'Coming' },
] as const;

export default function PaymentsCollectClient({ initial }: { initial: any }) {
  const router = useRouter();
  const sp = useSearchParams();
  const { me } = useCrm2Me();
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();

  const [view, setView] = useState<(typeof VIEWS)[number]['k']>('all');
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [recordOpen, setRecordOpen] = useState(sp.get('record') === '1');
  const [recordClient, setRecordClient] = useState<string | null>(sp.get('client'));
  const [recordDue, setRecordDue] = useState<string | null>(sp.get('due'));

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q), 200);
    return () => clearTimeout(t);
  }, [q]);

  const isDefault = view === 'all' && !debouncedQ;
  const { data, loading, error: loadErr, refresh } = useList<any>(
    'payments.collect',
    { view, ...(debouncedQ.trim() ? { q: debouncedQ.trim() } : {}) },
    isDefault ? initial : undefined
  );

  const rows: any[] = data?.rows ?? [];
  const bits = data?.bits ?? initial?.bits ?? {};
  const canRecord = me.access.money.edit === 'all';
  const isOwner = me.roles[0] === 'super_admin';

  async function cancelDue(d: any) {
    const reason = window.prompt('Why cancel this payment due?');
    if (!reason || !reason.trim()) return;
    const res = await run('due.cancel', { id: d.id, reason: reason.trim() });
    if (res.ok) {
      show('Cancelled');
      await refresh();
    }
  }

  return (
    <div className="lp">
      <ErrorBanner error={error || loadErr} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>Payments</h1>
          <p className="mu sm n">{rows.length} dues waiting</p>
        </div>
        {canRecord ? (
          <button
            type="button"
            className="btn bk"
            onClick={() => {
              setRecordClient(null);
              setRecordDue(null);
              setRecordOpen(true);
            }}
          >
            + Record a payment
          </button>
        ) : null}
      </div>

      <div className="k4">
        <section className="card blk">
          <p className="mu sm">Still to collect</p>
          <p className="big n">
            <Money amount={bits.to_collect} />
          </p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            <Money amount={bits.late} /> late
          </p>
        </section>
        <section className="card">
          <p className="mu sm">Due this week</p>
          <p className="big n">
            <Money amount={bits.due_week} />
          </p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            {Number(bits.due_week_n ?? 0)} clients
          </p>
        </section>
        <section className="card">
          <p className="mu sm">Received this month</p>
          <p className="big n">
            <Money amount={bits.received} />
          </p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            Last month: <Money amount={bits.received_before} />
          </p>
        </section>
        <section className="card">
          <p className="mu sm">Invoices not sent</p>
          <p className="big n">{Number(bits.no_invoice_n ?? 0)}</p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            <Money amount={bits.no_invoice} /> received
          </p>
        </section>
      </div>

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <PaymentsTabs />
        <div className="fx">
          <div className="tabs">
            {VIEWS.map((v) => (
              <button
                key={v.k}
                type="button"
                className={`tab${view === v.k ? ' on' : ''}`}
                onClick={() => setView(v.k)}
              >
                {v.l}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="inp"
            style={{ width: 200 }}
            aria-label="Search payments"
            placeholder="Search client..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <section className="card lp-list" style={{ padding: 0 }}>
        {loading && rows.length === 0 ? (
          <div style={{ padding: 14 }}>
            <Loading rows={5} />
          </div>
        ) : rows.length === 0 ? (
          <Empty title="Nothing waiting to be collected" />
        ) : (
          <Table
            rowKey={(r) => r.id}
            rows={rows}
            columns={[
              {
                key: 'business',
                label: 'Client & part',
                render: (r) => (
                  <div>
                    <p style={{ fontWeight: 600 }}>{r.business}</p>
                    <p className="mu sm">
                      {r.name}
                      {r.client_says_paid_at ? ' · Says paid today' : ''}
                    </p>
                  </div>
                ),
              },
              {
                key: 'status',
                label: 'Status',
                render: (r) => (
                  <div className="fx" style={{ gap: 6 }}>
                    <Stage value={r.status} />
                    {r.client_says_paid_at ? (
                      <Stage value="Says paid" tone="wait" />
                    ) : null}
                  </div>
                ),
              },
              {
                key: 'due_on',
                label: 'Due',
                hideOnMobile: true,
                render: (r) =>
                  r.due_on ? <Day value={r.due_on} /> : <span className="mu">—</span>,
              },
              {
                key: 'left',
                label: 'Left',
                align: 'right',
                render: (r) => (
                  <span style={{ fontWeight: 600 }}>{formatMoney(r.left)}</span>
                ),
              },
              ...(canRecord
                ? [
                    {
                      key: 'act',
                      label: '',
                      align: 'right' as const,
                      render: (r: any) => (
                        <div className="fx" style={{ justifyContent: 'flex-end', gap: 6 }}>
                          <button
                            type="button"
                            className="btn bk"
                            onClick={() => {
                              setRecordClient(r.client_id);
                              setRecordDue(r.id);
                              setRecordOpen(true);
                            }}
                          >
                            Record
                          </button>
                          {isOwner ? (
                            <button
                              type="button"
                              className="btn"
                              disabled={saving}
                              onClick={() => void cancelDue(r)}
                            >
                              Cancel
                            </button>
                          ) : null}
                        </div>
                      ),
                    },
                  ]
                : []),
            ]}
          />
        )}
      </section>

      {canRecord ? (
        <RecordPaymentDrawer
          open={recordOpen}
          initialClientId={recordClient}
          initialDueId={recordDue}
          onClose={() => {
            setRecordOpen(false);
            if (sp.get('record')) router.replace(`${BASE}/payments/`);
          }}
          onSaved={refresh}
        />
      ) : null}
    </div>
  );
}
