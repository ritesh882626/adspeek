'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { act, newId } from '@/lib/crm2/client';
import { BASE } from '@/lib/crm2/env';
import { useCrm2Me } from '../Frame';
import {
  Day,
  Empty,
  ErrorBanner,
  Loading,
  Pager,
  Stage,
  Table,
  formatMoney,
  useList,
  useSave,
  useToast,
} from '../ui';
import { PaymentsTabs } from './PaymentsTabs';

export default function PaymentsReceivedClient({ initial }: { initial: any }) {
  const { me } = useCrm2Me();
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();

  const [view, setView] = useState<'all' | 'noinvoice'>('all');
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [page, setPage] = useState(1);
  const [batchProgress, setBatchProgress] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(q);
      setPage(1);
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  const isDefault = view === 'all' && page === 1 && !debouncedQ;
  const { data, loading, error: loadErr, refresh } = useList<any>(
    'payments.received',
    { page, view, ...(debouncedQ.trim() ? { q: debouncedQ.trim() } : {}) },
    isDefault ? initial : undefined
  );

  const rows: any[] = data?.rows ?? [];
  const total = Number(data?.total ?? 0);
  const canEdit = me.access.money.edit === 'all';
  const isOwner = me.roles[0] === 'super_admin';

  const unsentRows = rows.filter(
    (r) => !r.cancelled_at && r.invoice_status !== 'Sent'
  );

  async function makeOrSend(r: any) {
    const action = r.invoice ? 'invoice.send' : 'invoice.make';
    const res = await run(action, { receipt_id: r.id });
    if (res.ok) {
      if (action === 'invoice.make') {
        const res2 = await run('invoice.send', { receipt_id: r.id });
        if (res2.ok) show('Invoice made and sent');
      } else {
        show('Invoice sent');
      }
      await refresh();
    }
  }

  async function sendAllInvoices() {
    if (unsentRows.length === 0) return;
    const failed: string[] = [];
    for (let i = 0; i < unsentRows.length; i++) {
      const r = unsentRows[i];
      setBatchProgress(`${i + 1} of ${unsentRows.length}`);
      if (!r.invoice) {
        const m = await act('invoice.make', { receipt_id: r.id }, newId());
        if (!m.ok) {
          failed.push(`${r.business}: ${m.text}`);
          continue;
        }
      }
      const s = await act('invoice.send', { receipt_id: r.id }, newId());
      if (!s.ok) {
        failed.push(`${r.business}: ${s.text}`);
      }
    }
    setBatchProgress(null);
    if (failed.length > 0) {
      show(`${unsentRows.length - failed.length} sent, ${failed.length} failed`, 'err');
    } else {
      show(`All ${unsentRows.length} invoices sent`);
    }
    await refresh();
  }

  async function cancelPayment(r: any) {
    const reason = window.prompt(
      'Why cancel this payment? The part will open again and the invoice will be cancelled.'
    );
    if (!reason || !reason.trim()) return;
    const res = await run('payment.cancel', { id: r.id, reason: reason.trim() });
    if (res.ok) {
      show('Payment cancelled. Part is open again.');
      await refresh();
    }
  }

  return (
    <div className="lp">
      <ErrorBanner error={error || loadErr} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>Received payments</h1>
          <p className="mu sm n">{total} payments</p>
        </div>
        <div className="fx">
          {canEdit && unsentRows.length > 0 ? (
            <button
              type="button"
              className="btn lm"
              disabled={!!batchProgress || saving}
              onClick={sendAllInvoices}
            >
              {batchProgress
                ? `Sending ${batchProgress}...`
                : `Make and send all ${unsentRows.length}`}
            </button>
          ) : null}
          {canEdit ? (
            <Link href={`${BASE}/payments/?record=1`} className="btn bk">
              + Record a payment
            </Link>
          ) : null}
        </div>
      </div>

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <PaymentsTabs />
        <div className="fx">
          <div className="tabs">
            <button
              type="button"
              className={`tab${view === 'all' ? ' on' : ''}`}
              onClick={() => {
                setView('all');
                setPage(1);
              }}
            >
              All
            </button>
            <button
              type="button"
              className={`tab${view === 'noinvoice' ? ' on' : ''}`}
              onClick={() => {
                setView('noinvoice');
                setPage(1);
              }}
            >
              No invoice sent
            </button>
          </div>
          <input
            type="search"
            className="inp"
            style={{ width: 220 }}
            aria-label="Search received payments"
            placeholder="Search client, ref, invoice..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <section key={page} className="card lp-list" style={{ padding: 0 }}>
        {loading && rows.length === 0 ? (
          <div style={{ padding: 14 }}>
            <Loading rows={5} />
          </div>
        ) : rows.length === 0 ? (
          <Empty title="No payments received yet" />
        ) : (
          <Table
            rowKey={(r) => r.id}
            rows={rows}
            columns={[
              {
                key: 'business',
                label: 'Client',
                render: (r) => (
                  <div style={{ opacity: r.cancelled_at ? 0.55 : 1 }}>
                    <p style={{ fontWeight: 600 }}>{r.business}</p>
                    <p className="mu sm">
                      {r.cancelled_at
                        ? `Cancelled: ${r.cancel_reason || ''}`
                        : r.for || r.reference || r.method}
                    </p>
                  </div>
                ),
              },
              {
                key: 'received_on',
                label: 'Date',
                hideOnMobile: true,
                render: (r) => <Day value={r.received_on} />,
              },
              {
                key: 'invoice',
                label: 'Invoice',
                render: (r) =>
                  r.cancelled_at ? (
                    <Stage value="Cancelled" />
                  ) : r.invoice ? (
                    <Link
                      href={`${BASE}/payments/invoice/${encodeURIComponent(r.invoice)}/`}
                      style={{ fontWeight: 600 }}
                    >
                      {r.invoice}
                    </Link>
                  ) : (
                    <Stage value="Not sent" tone="wait" />
                  ),
              },
              {
                key: 'amount',
                label: 'Amount',
                align: 'right',
                render: (r) => (
                  <span style={{ fontWeight: 600 }}>{formatMoney(r.amount)}</span>
                ),
              },
              {
                key: 'act',
                label: '',
                align: 'right',
                render: (r) =>
                  r.cancelled_at || !canEdit ? null : (
                    <div className="fx" style={{ justifyContent: 'flex-end', gap: 6 }}>
                      {r.invoice_status !== 'Sent' ? (
                        <button
                          type="button"
                          className="btn"
                          disabled={saving}
                          onClick={() => void makeOrSend(r)}
                        >
                          {r.invoice ? 'Send invoice' : 'Make invoice'}
                        </button>
                      ) : null}
                      {isOwner ? (
                        <button
                          type="button"
                          className="btn"
                          style={{ color: '#8A1C10' }}
                          disabled={saving}
                          onClick={() => void cancelPayment(r)}
                        >
                          Cancel this payment
                        </button>
                      ) : null}
                    </div>
                  ),
              },
            ]}
          />
        )}
      </section>

      <Pager page={page} total={total} onPage={setPage} />
    </div>
  );
}
