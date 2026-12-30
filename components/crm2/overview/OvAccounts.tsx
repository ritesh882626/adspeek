'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import {
  Avatar,
  Day,
  Empty,
  ErrorBanner,
  Money,
  Stage,
  formatMoney,
  formatShortMoney,
  useSave,
  useToast,
} from '../ui';
import { IconCheck, IconClock, IconReceipt, IconWarn } from './ovIcons';

const CAT_COLORS = ['#2540FF', '#8C98FF', '#121318', '#C9CDD6'];

export default function OvAccounts({
  data,
  userName,
}: {
  data: any;
  userName: string;
}) {
  const router = useRouter();
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();

  const first = userName.split(' ')[0] || userName;
  const money = data.money ?? {};
  const says: any[] = data.says ?? [];
  const noInvoice: any[] = data.noInvoice ?? [];
  const spent: { category: string; amount: number }[] = (data.spent ?? []).map(
    (s: any) => ({ category: s.category || 'Other', amount: Number(s.amount ?? 0) })
  );
  const weeks: {
    week: string;
    received: number;
    coming: number;
    late: number;
  }[] = (data.weeks ?? []).map((w: any) => ({
    week: String(w.week),
    received: Number(w.received ?? 0),
    coming: Number(w.coming ?? 0),
    late: Number(w.late ?? 0),
  }));

  const [weekIdx, setWeekIdx] = useState(Math.min(3, Math.max(0, weeks.length - 1)));
  const [goneClaims, setGoneClaims] = useState<string[]>([]);

  const visibleClaims = says.filter((c) => !goneClaims.includes(c.id));
  const maxWeekTotal = Math.max(
    1,
    ...weeks.map((w) => w.received + w.coming + w.late)
  );
  const selWeek = weeks[weekIdx];
  const totalSpent = spent.reduce((s, x) => s + x.amount, 0);

  async function confirmClaim(c: any) {
    const res = await run('payment.record', {
      client_id: c.client_id,
      amount: Number(c.left),
      received_on: new Date().toISOString().slice(0, 10),
      method: 'UPI',
      reference: c.client_reference || 'Confirmed from client claim',
      invoice: 'later',
      parts: [{ due_id: c.id, amount: Number(c.left) }],
    });
    if (res.ok) {
      setGoneClaims((prev) => [...prev, c.id]);
      show(`Recorded payment from ${c.business}`);
      router.refresh();
    }
  }

  function rejectClaim(c: any) {
    setGoneClaims((prev) => [...prev, c.id]);
    show(`Left ${c.business} unchecked for now`);
  }

  return (
    <div>
      <ErrorBanner error={error} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <p className="mu" style={{ marginBottom: 2 }}>
            Good day, {first}
          </p>
          <h1>
            {visibleClaims.length > 0
              ? `${visibleClaims.length} ${visibleClaims.length === 1 ? 'payment' : 'payments'} to check in the bank`
              : 'All payments are checked'}
          </h1>
        </div>
        <div className="fx d">
          <Link href={`${BASE}/expenses/`} className="btn">
            Add an expense
          </Link>
          <Link href={`${BASE}/payments/`} className="btn bk">
            Record a payment
          </Link>
        </div>
      </div>

      <div className="k4">
        <section className="card blk">
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 500 }}>Clients say they paid</p>
            <span className="tile">
              <IconCheck />
            </span>
          </div>
          <p className="big n">{visibleClaims.length}</p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            Check the bank, then confirm
          </p>
        </section>

        <section className="card">
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 500 }}>Invoices not sent</p>
            <span className="tile">
              <IconReceipt />
            </span>
          </div>
          <p className="big n">{Number(money.no_invoice_n ?? noInvoice.length)}</p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            <Money amount={money.no_invoice} /> already received
          </p>
        </section>

        <section className="card">
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 500 }}>Late</p>
            <span className="tile">
              <IconWarn />
            </span>
          </div>
          <p className="big n">
            <Money amount={money.late} />
          </p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            {Number(money.late_n ?? 0)} overdue dues
          </p>
        </section>

        <section className="card">
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 500 }}>Due this week</p>
            <span className="tile">
              <IconClock />
            </span>
          </div>
          <p className="big n">
            <Money amount={money.due_week} />
          </p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            {Number(money.due_week_n ?? 0)} clients
          </p>
        </section>
      </div>

      <div className="a">
        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>Money by week</h2>
            <div className="fx sm">
              <span className="fx" style={{ gap: 6 }}>
                <span className="key" style={{ background: '#2540FF' }} />
                Received
              </span>
              <span className="fx" style={{ gap: 6 }}>
                <span className="key" style={{ background: '#B9C2FF' }} />
                Coming
              </span>
              <span className="fx" style={{ gap: 6 }}>
                <span className="key" style={{ background: '#D0503F' }} />
                Late
              </span>
            </div>
          </div>

          <div
            className="fx nw"
            style={{ height: 214, gap: 8, alignItems: 'stretch' }}
          >
            {weeks.map((w, idx) => {
              const tot = w.received + w.coming + w.late;
              const recH = Math.round((w.received / maxWeekTotal) * 140);
              const comH = Math.round((w.coming / maxWeekTotal) * 140);
              const latH = Math.round((w.late / maxWeekTotal) * 140);
              return (
                <button
                  key={w.week}
                  type="button"
                  onClick={() => setWeekIdx(idx)}
                  onMouseEnter={() => setWeekIdx(idx)}
                  aria-label={`Week of ${w.week}`}
                  className="col grow"
                  style={{
                    border: 0,
                    background: 'none',
                    padding: 0,
                    alignItems: 'center',
                    gap: 8,
                    justifyContent: 'flex-end',
                    height: '100%',
                    cursor: 'pointer',
                    font: '500 12px var(--font-body, Inter, sans-serif)',
                    color: idx === weekIdx ? '#121318' : '#5B606B',
                  }}
                >
                  <span className="n" style={{ color: '#121318', fontWeight: 600 }}>
                    {tot === 0 ? '0' : formatShortMoney(tot)}
                  </span>
                  <span
                    className="col"
                    style={{ width: '100%', maxWidth: 52, gap: 2 }}
                  >
                    {tot === 0 ? (
                      <span
                        style={{
                          height: 3,
                          background: '#C9CDD6',
                          borderRadius: 3,
                        }}
                      />
                    ) : (
                      <>
                        {latH > 0 ? (
                          <span
                            style={{
                              height: Math.max(4, latH),
                              background: '#D0503F',
                              borderRadius: 4,
                            }}
                          />
                        ) : null}
                        {comH > 0 ? (
                          <span
                            style={{
                              height: Math.max(4, comH),
                              background: '#B9C2FF',
                              borderRadius: 4,
                            }}
                          />
                        ) : null}
                        {recH > 0 ? (
                          <span
                            style={{
                              height: Math.max(4, recH),
                              background: '#2540FF',
                              borderRadius: 4,
                            }}
                          />
                        ) : null}
                      </>
                    )}
                  </span>
                  <span>
                    <Day value={w.week} />
                  </span>
                </button>
              );
            })}
          </div>

          {selWeek ? (
            <p
              className="n"
              style={{
                marginTop: 14,
                background: '#F1F2F4',
                borderRadius: 8,
                padding: '8px 11px',
              }}
              aria-live="polite"
            >
              Week of <Day value={selWeek.week} variant="long" />:{' '}
              {formatMoney(selWeek.received)} received,{' '}
              {formatMoney(selWeek.coming)} coming,{' '}
              {formatMoney(selWeek.late)} late.
            </p>
          ) : null}
        </section>

        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>Is this money in the bank?</h2>
          </div>
          {visibleClaims.length === 0 ? (
            <Empty title="All payments are checked" />
          ) : (
            visibleClaims.slice(0, 4).map((c) => (
              <div key={c.id} className="li new" style={{ alignItems: 'flex-start' }}>
                <Avatar name={c.business} />
                <div className="grow">
                  <div className="fx sb">
                    <p style={{ fontWeight: 600 }}>{c.business}</p>
                    <p className="n" style={{ fontWeight: 600 }}>
                      {formatMoney(c.left)}
                    </p>
                  </div>
                  <p className="mu sm">
                    {c.client_reference || 'Says paid'} · {c.name}
                  </p>
                  <div className="fx" style={{ marginTop: 10, gap: 8 }}>
                    <button
                      type="button"
                      className="btn bk"
                      disabled={saving}
                      onClick={() => confirmClaim(c)}
                    >
                      Yes, it is
                    </button>
                    <button
                      type="button"
                      className="btn"
                      disabled={saving}
                      onClick={() => rejectClaim(c)}
                    >
                      Not yet
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </section>
      </div>

      <div className="a b" style={{ marginBottom: 0 }}>
        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>Paid, but no invoice sent</h2>
            <Link href={`${BASE}/payments/received/`} className="btn lm">
              Open list
            </Link>
          </div>
          {noInvoice.length === 0 ? (
            <Empty title="All invoices are sent" />
          ) : (
            noInvoice.slice(0, 4).map((r) => (
              <div key={r.id} className="li">
                <Avatar name={r.business} />
                <div className="grow">
                  <p style={{ fontWeight: 600 }}>{r.business}</p>
                  <p className="mu sm">
                    Paid on <Day value={r.received_on} variant="long" />
                  </p>
                </div>
                <span className="n" style={{ fontWeight: 600 }}>
                  {formatMoney(r.amount)}
                </span>
                <Stage value="Not sent" tone="wait" />
              </div>
            ))
          )}
        </section>

        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>Where money went this month</h2>
          </div>
          <p
            className="n"
            style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.015em' }}
          >
            <Money amount={totalSpent} />
          </p>
          <div className="track" style={{ height: 12, margin: '10px 0 8px' }}>
            {spent.slice(0, 4).map((s, idx) => (
              <span
                key={s.category}
                style={{
                  width: `${totalSpent > 0 ? (s.amount / totalSpent) * 100 : 0}%`,
                  background: CAT_COLORS[idx % CAT_COLORS.length],
                  borderRadius: 4,
                }}
              />
            ))}
          </div>
          {spent.slice(0, 4).map((s, idx) => (
            <div key={s.category} className="fx sb" style={{ padding: '4px 0' }}>
              <span className="fx">
                <span
                  className="key"
                  style={{ background: CAT_COLORS[idx % CAT_COLORS.length] }}
                />
                {s.category}
              </span>
              <span className="n" style={{ fontWeight: 600 }}>
                {formatMoney(s.amount)}
              </span>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
