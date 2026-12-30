'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { portalAct } from '@/lib/crm2/client';
import { CLIENT_BASE } from '@/lib/crm2/env';
import { Day, Empty, ErrorBanner, Stage, formatMoney, useToast } from '../ui';
import { Qr } from '../docs/Papers';
import { useClientPortal } from './ClientFrame';

export default function ClientPaymentsClient({ pay }: { pay: { id: string; pay: any } | null }) {
  const router = useRouter();
  const { home } = useClientPortal();
  const { show } = useToast();

  const done = (p: any) => Number(p.paid ?? 0) >= Number(p.amount ?? 0);
  // Paid parts first, then by date; parts that have no date yet come last.
  const payments: any[] = [...(home?.payments ?? [])].sort(
    (a, b) =>
      Number(done(b)) - Number(done(a)) ||
      String(a.due_on ?? '9999').localeCompare(String(b.due_on ?? '9999'))
  );
  const invoices: any[] = home?.invoices ?? [];
  const [payingId, setPayingId] = useState<string | null>(null);
  const [refText, setRefText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<any>(null);

  async function markPaid(dueId: string) {
    setBusy(true);
    setErr(null);
    const res = await portalAct('paid', {
      id: dueId,
      reference: refText.trim() || null,
    });
    setBusy(false);
    if (!res.ok) {
      setErr(res);
      return;
    }
    setPayingId(null);
    setRefText('');
    show('Thank you. We will check it.');
    router.refresh();
  }

  return (
    <div className="col" style={{ gap: 14 }}>
      <ErrorBanner error={err} onDismiss={() => setErr(null)} />

      <div>
        <h1>Payments</h1>
        <p className="mu sm">{pay?.pay ? 'Scan the code, pay, then press “I have paid”.' : 'Pay as written in our email.'}</p>
      </div>

      {pay?.pay && payments.some((p) => p.id === pay.id && !p.said_paid && !done(p)) ? (
        <section className="card fx" style={{ gap: 18 }}>
          <Qr pay={pay.pay} />
          <div>
            <p className="mu sm">Pay now: {pay.pay.label}</p>
            <p className="n" style={{ fontSize: 22, fontWeight: 650 }}>{formatMoney(pay.pay.amount)}</p>
            <p className="sm" style={{ overflowWrap: 'anywhere' }}>UPI: {pay.pay.upi}</p>
          </div>
        </section>
      ) : null}

      <section className="card">
        <h2 style={{ marginBottom: 10 }}>Payment schedule</h2>
        {payments.length === 0 ? (
          <Empty title="No payments listed" />
        ) : (
          payments.map((p) => {
            const left = Math.max(0, Number(p.amount) - Number(p.paid));
            const isPaid = left <= 0;
            return (
              <div key={p.id} className="li" style={{ flexWrap: 'wrap' }}>
                <div className="grow" style={{ minWidth: 160 }}>
                  <p style={{ fontWeight: 600 }}>{p.name}</p>
                  <p className="mu sm">
                    Total {formatMoney(p.amount)}
                    {p.due_on ? (
                      <>
                        {' '}
                        · Due <Day value={p.due_on} variant="long" />
                      </>
                    ) : null}
                  </p>
                </div>
                {isPaid ? (
                  <Stage value="Paid" />
                ) : p.said_paid ? (
                  <Stage value="Checking payment" tone="wait" />
                ) : (
                  <div className="fx" style={{ gap: 8 }}>
                    <span className="n" style={{ fontWeight: 600 }}>
                      {formatMoney(left)}
                    </span>
                    <button
                      type="button"
                      className="btn bk"
                      onClick={() => setPayingId(p.id)}
                    >
                      I have paid
                    </button>
                  </div>
                )}

                {payingId === p.id ? (
                  <div
                    className="fx"
                    style={{ width: '100%', marginTop: 8, gap: 8 }}
                  >
                    <input
                      className="inp grow"
                      placeholder="UTR or reference number (optional)"
                      value={refText}
                      onChange={(e) => setRefText(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn bk"
                      disabled={busy}
                      onClick={() => void markPaid(p.id)}
                    >
                      Confirm
                    </button>
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </section>

      {invoices.length > 0 ? (
        <section className="card">
          <h2 style={{ marginBottom: 10 }}>Invoices</h2>
          {invoices.map((inv) => (
            <Link
              key={inv.number}
              href={`${CLIENT_BASE}/invoice/${encodeURIComponent(inv.number)}/`}
              className="li"
              style={{ width: '100%' }}
            >
              <div className="grow">
                <p style={{ fontWeight: 600 }}>{inv.number}</p>
                <p className="mu sm">
                  Paid on <Day value={inv.paid_on} variant="long" />
                </p>
              </div>
              <span className="n" style={{ fontWeight: 600 }}>
                {formatMoney(inv.amount)}
              </span>
            </Link>
          ))}
        </section>
      ) : null}
    </div>
  );
}
