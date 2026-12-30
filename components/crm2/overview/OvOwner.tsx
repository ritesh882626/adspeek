'use client';

import { useState } from 'react';
import { MeetingRow } from '../meetings/MeetingRow';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import {
  Avatar,
  Day,
  Empty,
  ErrorBanner,
  Money,
  SourceLogo,
  Stage,
  formatMoney,
  formatShortMoney,
  useSave,
  useToast,
} from '../ui';
import {
  IconClock,
  IconPlus,
  IconQuotes,
  IconReceipt,
  IconRupee,
  IconWarn,
} from './ovIcons';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function monthLabel(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  if (!y || !m) return ym;
  return MONTHS[m - 1] ?? ym;
}

function greeting(name: string): string {
  const first = name.split(' ')[0] || name;
  return `Good day, ${first}`;
}

export default function OvOwner({
  data,
  userName,
}: {
  data: any;
  userName: string;
}) {
  const router = useRouter();
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();

  const months: { month: string; in: number; out: number }[] = (data.months ?? []).map(
    (m: any) => ({
      month: String(m.month),
      in: Number(m.in ?? 0),
      out: Number(m.out ?? 0),
    })
  );
  const [selectedIdx, setSelectedIdx] = useState(Math.max(0, months.length - 1));
  const [showTable, setShowTable] = useState(false);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const curMonth = months[months.length - 1] ?? { month: '', in: 0, out: 0 };
  const prevMonth = months[months.length - 2] ?? { month: '', in: 0, out: 0 };
  const keptNow = curMonth.in - curMonth.out;
  const keptPrev = prevMonth.in - prevMonth.out;
  const keptDiff = keptNow - keptPrev;
  const curMonthName = curMonth.month ? monthLabel(curMonth.month) : 'this month';
  const prevMonthName = prevMonth.month ? monthLabel(prevMonth.month) : 'last month';

  const money = data.money ?? {};
  const quotes = data.quotes ?? {};

  // Chart math
  const maxVal = Math.max(
    40000,
    ...months.map((m) => Math.max(m.in, m.out))
  );
  const ceilMax = Math.ceil(maxVal / 40000) * 40000;
  const y = (v: number) => 100 - (v / ceilMax) * 100;
  const x = (i: number) => ((i + 0.5) / Math.max(1, months.length)) * 100;
  const buildPath = (vals: number[]) =>
    vals
      .map((v, i) => {
        if (i === 0) return `M${x(0)} ${y(v)}`;
        const cx = (x(i) + x(i - 1)) / 2;
        return `C${cx} ${y(vals[i - 1])} ${cx} ${y(v)} ${x(i)} ${y(v)}`;
      })
      .join(' ');

  const inVals = months.map((m) => m.in);
  const outVals = months.map((m) => m.out);
  const lineIn = months.length ? buildPath(inVals) : '';
  const lineOut = months.length ? buildPath(outVals) : '';
  const area = months.length
    ? `${lineIn} L${x(months.length - 1)} 100 L${x(0)} 100 Z`
    : '';
  const sel = months[selectedIdx] ?? curMonth;
  const gridTicks = [ceilMax, Math.round((ceilMax * 2) / 3), Math.round(ceilMax / 3), 0];

  // Decisions queue
  type Decision = {
    key: string;
    kind: 'discount' | 'late' | 'ask';
    title: string;
    sub: string;
    yesLabel: string;
    noLabel: string;
    onYes: () => void;
    onNo: () => void;
  };

  const decisions: Decision[] = [];
  for (const q of data.decide?.discounts ?? []) {
    const key = `d-${q.id}`;
    if (dismissedIds.includes(key)) continue;
    decisions.push({
      key,
      kind: 'discount',
      title: `Discount of ${q.discount_pct}% for ${q.who}`,
      sub: `Quote of ${formatMoney(q.total)}. Needs your approval.`,
      yesLabel: 'Approve',
      noLabel: 'Open quote',
      onYes: async () => {
        const res = await run('quote.approve', { id: q.id });
        if (res.ok) {
          setDismissedIds((prev) => [...prev, key]);
          show(`Approved ${q.who}`);
          router.refresh();
        }
      },
      onNo: () => router.push(`${BASE}/quotes/${q.id}/`),
    });
  }
  for (const d of data.decide?.late ?? []) {
    const key = `l-${d.id}`;
    if (dismissedIds.includes(key)) continue;
    const daysLate = Math.abs(Number(d.days ?? 1));
    decisions.push({
      key,
      kind: 'late',
      title: `${d.business} is ${daysLate} ${daysLate === 1 ? 'day' : 'days'} late`,
      sub: `${formatMoney(d.left)} overdue on ${d.name}.`,
      yesLabel: 'View payment',
      noLabel: 'Dismiss',
      onYes: () => router.push(`${BASE}/payments/`),
      onNo: () => setDismissedIds((prev) => [...prev, key]),
    });
  }
  for (const a of data.decide?.asks ?? []) {
    const key = `a-${a.id}`;
    if (dismissedIds.includes(key)) continue;
    decisions.push({
      key,
      kind: 'ask',
      title: `Request from ${a.business}`,
      sub: a.body,
      yesLabel: 'Open project',
      noLabel: 'Dismiss',
      onYes: () => router.push(`${BASE}/projects/${a.project_id}/`),
      onNo: () => setDismissedIds((prev) => [...prev, key]),
    });
  }

  const sources: any[] = data.sources ?? [];
  const maxSourcePeople = Math.max(1, ...sources.map((s) => Number(s.people ?? 0)));
  const watch: any[] = data.watch ?? [];

  return (
    <div>
      <ErrorBanner error={error} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <p className="mu" style={{ marginBottom: 2 }}>
            {greeting(userName)}
          </p>
          <h1>
            You kept <Money amount={keptNow} /> in {curMonthName}
          </h1>
        </div>
        <div className="fx d">
          <Link href={`${BASE}/payments/`} className="btn">
            Record a payment
          </Link>
          <Link href={`${BASE}/quotes/new/`} className="btn bk">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            New quote
          </Link>
        </div>
      </div>

      <div className="k4">
        <section className="card blk">
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 500 }}>Left after costs</p>
            <span className="tile">
              <IconRupee />
            </span>
          </div>
          <p className="big n">
            <Money amount={keptNow} />
          </p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            {keptDiff >= 0
              ? `${formatMoney(keptDiff)} more than ${prevMonthName}`
              : `${formatMoney(Math.abs(keptDiff))} less than ${prevMonthName}`}
          </p>
        </section>

        <section className="card">
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 500 }}>Money received</p>
            <span className="tile">
              <IconReceipt />
            </span>
          </div>
          <p className="big n">
            <Money amount={money.received} />
          </p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            <Money amount={money.received_before} /> in {prevMonthName}
          </p>
        </section>

        <section className="card">
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 500 }}>Still to collect</p>
            <span className="tile">
              <IconClock />
            </span>
          </div>
          <p className="big n">
            <Money amount={money.to_collect} />
          </p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            <Money amount={money.late} /> of it is late
          </p>
        </section>

        <section className="card">
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 500 }}>Waiting for a yes</p>
            <span className="tile">
              <IconQuotes />
            </span>
          </div>
          <p className="big n">
            <Money amount={quotes.waiting} />
          </p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            {Number(quotes.waiting_n ?? 0)}{' '}
            {Number(quotes.waiting_n ?? 0) === 1 ? 'quote' : 'quotes'} sent
          </p>
        </section>
      </div>

      {(data.meetings ?? []).length ? (
        <section className="card" style={{ marginBottom: 12 }}>
          <div className="fx sb" style={{ marginBottom: 6 }}><h2>Next meetings</h2><Link href={`${BASE}/meetings/`} className="mu sm">See all</Link></div>
          {data.meetings.slice(0, 4).map((m: any) => <MeetingRow key={m.id} m={m} />)}
        </section>
      ) : null}
      <div className="a">
        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>Money in and money out</h2>
            <div className="fx sm">
              <span className="fx" style={{ gap: 6 }}>
                <span className="key" style={{ background: '#2540FF' }} />
                In
              </span>
              <span className="fx" style={{ gap: 6 }}>
                <span className="key" style={{ background: '#121318' }} />
                Out
              </span>
              <button
                type="button"
                className="btn"
                onClick={() => setShowTable((v) => !v)}
              >
                {showTable ? 'See graph' : 'See table'}
              </button>
            </div>
          </div>

          {!showTable ? (
            <div style={{ paddingBottom: 34 }}>
              <div className="plot">
                {gridTicks.map((v) => (
                  <div key={v} className="gl" style={{ top: `${y(v)}%` }}>
                    <span>{v === 0 ? '₹0' : formatShortMoney(v)}</span>
                  </div>
                ))}
                {months.length > 0 ? (
                  <>
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      role="img"
                      aria-label="Money received and spent over the last 6 months"
                    >
                      <path d={area} fill="#E9ECFF" />
                      <path
                        d={lineIn}
                        fill="none"
                        stroke="#2540FF"
                        strokeWidth="2.5"
                        vectorEffect="non-scaling-stroke"
                        strokeLinecap="round"
                      />
                      <path
                        d={lineOut}
                        fill="none"
                        stroke="#121318"
                        strokeWidth="2.5"
                        vectorEffect="non-scaling-stroke"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        left: `${x(selectedIdx)}%`,
                        borderLeft: '1.5px dashed #9AA0AC',
                        transition: 'left .22s',
                      }}
                    />
                    <span
                      className="pt"
                      style={{
                        left: `${x(selectedIdx)}%`,
                        top: `${y(sel.in)}%`,
                        background: '#2540FF',
                      }}
                    />
                    <span
                      className="pt"
                      style={{
                        left: `${x(selectedIdx)}%`,
                        top: `${y(sel.out)}%`,
                        background: '#121318',
                      }}
                    />
                    <div
                      className="tip n"
                      style={{
                        left: `${x(selectedIdx)}%`,
                        top: selectedIdx > 2 ? '34%' : '0%',
                        transform: `translateX(${
                          selectedIdx > 2 ? 'calc(-100% - 14px)' : '14px'
                        })`,
                      }}
                    >
                      <strong>{monthLabel(sel.month)}</strong>
                      <br />
                      In {formatMoney(sel.in)}
                      <br />
                      Out {formatMoney(sel.out)}
                      <br />
                      <span style={{ color: '#D7FF3A' }}>
                        Kept {formatMoney(sel.in - sel.out)}
                      </span>
                    </div>
                    {months.map((m, i) => (
                      <button
                        key={m.month}
                        type="button"
                        className="hit"
                        style={{
                          left: `${(i / months.length) * 100}%`,
                          width: `${100 / months.length}%`,
                        }}
                        aria-pressed={i === selectedIdx}
                        aria-label={`${monthLabel(m.month)}, in ${formatMoney(
                          m.in
                        )}, out ${formatMoney(m.out)}`}
                        onMouseEnter={() => setSelectedIdx(i)}
                        onFocus={() => setSelectedIdx(i)}
                        onClick={() => setSelectedIdx(i)}
                      >
                        {monthLabel(m.month)}
                      </button>
                    ))}
                  </>
                ) : null}
              </div>
            </div>
          ) : (
            <table className="tb n">
              <thead>
                <tr>
                  <th scope="col" style={{ width: '28%' }}>
                    Month
                  </th>
                  <th scope="col" className="rt" style={{ width: '24%' }}>
                    In
                  </th>
                  <th scope="col" className="rt" style={{ width: '24%' }}>
                    Out
                  </th>
                  <th scope="col" className="rt" style={{ width: '24%' }}>
                    Kept
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...months].reverse().map((m) => (
                  <tr key={m.month}>
                    <td>{monthLabel(m.month)}</td>
                    <td className="rt">{formatMoney(m.in)}</td>
                    <td className="rt">{formatMoney(m.out)}</td>
                    <td className="rt" style={{ fontWeight: 600 }}>
                      {formatMoney(m.in - m.out)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>Only you can decide</h2>
            <span className="ct">{decisions.length}</span>
          </div>
          {decisions.length === 0 ? (
            <Empty title="Nothing is waiting for you" />
          ) : (
            decisions.slice(0, 4).map((t) => (
              <div key={t.key} className="li new" style={{ alignItems: 'flex-start' }}>
                <span className="tile">
                  {t.kind === 'discount' ? (
                    <IconQuotes />
                  ) : t.kind === 'late' ? (
                    <IconWarn />
                  ) : (
                    <IconReceipt />
                  )}
                </span>
                <div className="grow">
                  <p style={{ fontWeight: 600 }}>{t.title}</p>
                  <p className="mu sm">{t.sub}</p>
                  <div className="fx" style={{ marginTop: 10, gap: 8 }}>
                    <button
                      type="button"
                      className="btn bk"
                      disabled={saving}
                      onClick={t.onYes}
                    >
                      {t.yesLabel}
                    </button>
                    <button
                      type="button"
                      className="btn"
                      disabled={saving}
                      onClick={t.onNo}
                    >
                      {t.noLabel}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </section>
      </div>

      <div className="a" style={{ marginBottom: 0 }}>
        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>Which source brings clients</h2>
            <span className="mu sm">{curMonthName}</span>
          </div>
          {sources.length === 0 ? (
            <Empty title="No leads recorded yet this month" />
          ) : (
            <div className="scr">
              <table className="tb n" style={{ minWidth: 0 }}>
                <thead>
                  <tr>
                    <th scope="col" style={{ width: '30%' }}>
                      Source
                    </th>
                    <th scope="col" style={{ width: '26%' }}>
                      Leads
                    </th>
                    <th scope="col" className="rt" style={{ width: '14%' }}>
                      Clients
                    </th>
                    <th scope="col" className="rt" style={{ width: '30%' }}>
                      Cost per client
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sources.map((s) => {
                    const ppl = Number(s.people ?? 0);
                    const won = Number(s.won ?? 0);
                    const spent = Number(s.spent ?? 0);
                    const pct = Math.round((ppl / maxSourcePeople) * 100);
                    const cpc = won > 0 && spent > 0 ? formatMoney(spent / won) : spent === 0 ? 'Free' : '—';
                    return (
                      <tr key={s.source}>
                        <td>
                          <SourceLogo source={s.source} />
                        </td>
                        <td>
                          <div className="fx nw">
                            <span style={{ width: 24 }}>{ppl}</span>
                            <span className="track grow d" style={{ height: 8 }}>
                              <span style={{ width: `${pct}%`, background: '#2540FF' }} />
                            </span>
                          </div>
                        </td>
                        <td className="rt" style={{ fontWeight: 600 }}>
                          {won}
                        </td>
                        <td className="rt">{cpc}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>Projects to watch</h2>
            <Link href={`${BASE}/projects/`} className="mu sm">
              See all
            </Link>
          </div>
          {watch.length === 0 ? (
            <Empty title="All projects are on track" />
          ) : (
            watch.slice(0, 4).map((p) => (
              <Link
                key={p.id}
                href={`${BASE}/projects/${p.id}/`}
                className="li"
                style={{ width: '100%' }}
              >
                <Avatar name={p.business} />
                <div className="grow">
                  <p style={{ fontWeight: 600 }}>{p.business}</p>
                  <p className="mu sm">
                    {p.pause_reason ||
                      (p.waiting_for === 'Client' ? (
                        'Waiting for client'
                      ) : p.launch_on ? (
                        <>
                          Launch <Day value={p.launch_on} variant="long" />
                        </>
                      ) : (
                        p.stage
                      ))}
                  </p>
                </div>
                <Stage value={p.status} />
              </Link>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
