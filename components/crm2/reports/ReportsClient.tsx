'use client';

import { useState } from 'react';
import {
  ErrorBanner,
  Money,
  SourceLogo,
  formatMoney,
  formatShortMoney,
  useList,
} from '../ui';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function monthLabel(ym: string): string {
  const [, m] = ym.split('-').map(Number);
  return m ? MONTHS[m - 1] ?? ym : ym;
}

export default function ReportsClient({ initial }: { initial: any }) {
  const [month, setMonth] = useState('');
  const [showTable, setShowTable] = useState(false);

  const { data, error, refresh } = useList<any>(
    'reports.month',
    month ? { month } : {},
    month ? undefined : initial
  );

  const d = data ?? initial;
  const months: { month: string; in: number; out: number }[] = (d?.months ?? []).map(
    (m: any) => ({
      month: String(m.month),
      in: Number(m.in ?? 0),
      out: Number(m.out ?? 0),
    })
  );
  const hasFull = !!d?.funnel;
  const sources: any[] = d?.sources ?? [];
  const team: any[] = d?.team ?? [];
  const sold = d?.sold;
  const launches = d?.launches;
  const funnel = d?.funnel;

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
  const lineIn = months.length ? buildPath(months.map((m) => m.in)) : '';
  const lineOut = months.length ? buildPath(months.map((m) => m.out)) : '';
  const area = months.length
    ? `${lineIn} L${x(months.length - 1)} 100 L${x(0)} 100 Z`
    : '';
  const gridTicks = [ceilMax, Math.round((ceilMax * 2) / 3), Math.round(ceilMax / 3), 0];

  function downloadCsv() {
    const lines = ['Month,In,Out,Kept'];
    for (const m of months) {
      lines.push(`${m.month},${m.in},${m.out},${m.in - m.out}`);
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `adspeek-report-${month || 'current'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <ErrorBanner error={error} onRetry={refresh} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>Reports</h1>
          <p className="mu sm">Money in, costs, and monthly results</p>
        </div>
        <div className="fx">
          <input
            type="month"
            className="inp"
            style={{ width: 150 }}
            aria-label="Choose month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
          <button type="button" className="btn" onClick={downloadCsv}>
            Download CSV
          </button>
        </div>
      </div>

      {hasFull ? (
        <div className="k4 k3">
          <section className="card blk">
            <p className="mu sm">Sold this month</p>
            <p className="big n">
              <Money amount={sold?.sold} />
            </p>
            <p className="mu sm" style={{ marginTop: 3 }}>
              Goal: <Money amount={sold?.goal} />
            </p>
          </section>
          <section className="card">
            <p className="mu sm">Launches on time</p>
            <p className="big n">
              {Number(launches?.on_time ?? 0)} / {Number(launches?.n ?? 0)}
            </p>
          </section>
          <section className="card wide">
            <p className="mu sm">Leads won</p>
            <p className="big n">{Number(funnel?.won ?? 0)}</p>
            <p className="mu sm" style={{ marginTop: 3 }}>
              Out of {Number(funnel?.leads ?? 0)} leads
            </p>
          </section>
        </div>
      ) : null}

      <section className="card" style={{ marginBottom: 12 }}>
        <div className="fx sb" style={{ marginBottom: 10 }}>
          <h2>Money in and money out (6 months)</h2>
          <button
            type="button"
            className="btn"
            onClick={() => setShowTable((v) => !v)}
          >
            {showTable ? 'See graph' : 'See table'}
          </button>
        </div>

        {!showTable ? (
          <div style={{ paddingBottom: 24 }}>
            <div className="plot">
              {gridTicks.map((v) => (
                <div key={v} className="gl" style={{ top: `${y(v)}%` }}>
                  <span>{v === 0 ? '₹0' : formatShortMoney(v)}</span>
                </div>
              ))}
              {months.length > 0 ? (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label="Money in and money out over 6 months"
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
              ) : null}
            </div>
            <div className="sm mu" style={{ display: 'grid', gridTemplateColumns: `repeat(${months.length}, 1fr)`, textAlign: 'center', marginLeft: 42, marginTop: 8 }}>
              {months.map((m) => (
                <span key={m.month}>{monthLabel(m.month)}</span>
              ))}
            </div>
          </div>
        ) : (
          <table className="tb n">
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col" className="rt">
                  In
                </th>
                <th scope="col" className="rt">
                  Out
                </th>
                <th scope="col" className="rt">
                  Kept
                </th>
              </tr>
            </thead>
            <tbody>
              {months.map((m) => (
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

      {hasFull ? (
        <div className="a b" style={{ marginBottom: 0 }}>
          <section className="card">
            <h2 style={{ marginBottom: 10 }}>Cost per client by source</h2>
            <table className="tb n">
              <thead>
                <tr>
                  <th scope="col">Source</th>
                  <th scope="col" className="rt">
                    Leads
                  </th>
                  <th scope="col" className="rt">
                    Won
                  </th>
                  <th scope="col" className="rt">
                    Cost / client
                  </th>
                </tr>
              </thead>
              <tbody>
                {sources.map((s) => {
                  const won = Number(s.won ?? 0);
                  const spent = Number(s.spent ?? 0);
                  const cpc =
                    spent === 0
                      ? 'Free'
                      : won === 0
                        ? 'No client yet'
                        : formatMoney(spent / won);
                  return (
                    <tr key={s.source}>
                      <td>
                        <SourceLogo source={s.source} />
                      </td>
                      <td className="rt">{s.people}</td>
                      <td className="rt" style={{ fontWeight: 600 }}>
                        {won}
                      </td>
                      <td className="rt">{cpc}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          <section className="card">
            <h2 style={{ marginBottom: 10 }}>Team</h2>
            <table className="tb n">
              <thead>
                <tr>
                  <th scope="col">Person</th>
                  <th scope="col" className="rt">
                    Sold
                  </th>
                  <th scope="col" className="rt">
                    Found
                  </th>
                  <th scope="col" className="rt">
                    Tasks
                  </th>
                </tr>
              </thead>
              <tbody>
                {team.map((t) => (
                  <tr key={t.name}>
                    <td>
                      <p style={{ fontWeight: 600 }}>{t.name}</p>
                      <p className="mu sm">{t.roles}</p>
                    </td>
                    <td className="rt">{formatMoney(t.sold)}</td>
                    <td className="rt">{t.found}</td>
                    <td className="rt">{t.tasks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      ) : null}
    </div>
  );
}
