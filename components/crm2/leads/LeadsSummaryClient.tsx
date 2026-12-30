'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import { useCrm2Me } from '../Frame';
import {
  Empty,
  ErrorBanner,
  Money,
  SourceLogo,
  formatMoney,
  useList,
} from '../ui';
import { LeadsTabs } from './LeadsTabs';

export default function LeadsSummaryClient({ initial }: { initial: any }) {
  const router = useRouter();
  const { me } = useCrm2Me();
  const [month, setMonth] = useState<string>('');
  const { data, error, refresh } = useList<any>(
    'leads.summary',
    month ? { month } : {},
    month ? undefined : initial
  );

  const d = data ?? initial;
  const totals = d?.totals ?? {};
  const stages: any[] = d?.stages ?? [];
  const lost: any[] = d?.lost ?? [];
  const maxLost = Math.max(1, ...lost.map((x) => Number(x.n)));
  const sources: any[] = d?.sources ?? [];
  const fix = d?.fix ?? {};
  const weeks: any[] = d?.weeks ?? [];
  const countries: any[] = d?.countries ?? [];

  const totalPeople = Number(totals.people ?? 0);
  const maxStage = Math.max(1, ...stages.map((s) => Number(s.n ?? 0)));
  const maxWeek = Math.max(1, ...weeks.map((w) => Number(w.n ?? 0)));
  const maxCountry = Math.max(1, ...countries.map((c) => Number(c.n ?? 0)));

  return (
    <div>
      <ErrorBanner error={error} onRetry={refresh} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>Leads</h1>
          <p className="mu sm">Everyone who came in, by stage and source</p>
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
          <Link href={`${BASE}/leads/people/?bulk=1`} className="btn">
            Add in bulk
          </Link>
          <Link href={`${BASE}/leads/people/?add=1`} className="btn bk">
            + Add lead
          </Link>
        </div>
      </div>

      <div style={{ marginBottom: 14 }}>
        <LeadsTabs />
      </div>

      {totalPeople === 0 ? (
        <div className="card">
          <Empty
            title="Add your first list"
            hint="Upload a CSV from Apollo or add people one by one."
            action={
              <Link href={`${BASE}/leads/people/?bulk=1`} className="btn bk">
                Add in bulk
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <div className="k4">
            <section className="card blk">
              <p className="mu sm">Total people</p>
              <p className="big n">{totalPeople.toLocaleString('en-IN')}</p>
              <p className="mu sm" style={{ marginTop: 3 }}>
                +{Number(totals.people_week ?? 0)} this week
              </p>
            </section>
            <section className="card">
              <p className="mu sm">Companies</p>
              <p className="big n">{Number(totals.companies ?? 0).toLocaleString('en-IN')}</p>
              <p className="mu sm" style={{ marginTop: 3 }}>
                In your list
              </p>
            </section>
            <section className="card">
              <p className="mu sm">Talked to</p>
              <p className="big n">{Number(totals.talked ?? 0).toLocaleString('en-IN')}</p>
              <p className="mu sm" style={{ marginTop: 3 }}>
                Moved past New & Ready
              </p>
            </section>
            <section className="card">
              <p className="mu sm">Won</p>
              <p className="big n">{Number(totals.won ?? 0).toLocaleString('en-IN')}</p>
              <p className="mu sm" style={{ marginTop: 3 }}>
                Became clients
              </p>
            </section>
          </div>

          <div className="a">
            <section className="card">
              <div className="fx sb" style={{ marginBottom: 10 }}>
                <h2>By stage</h2>
                <span className="mu sm">Press a bar to open</span>
              </div>
              <div className="col" style={{ gap: 8 }}>
                {stages.map((s) => (
                  <button
                    key={s.stage}
                    type="button"
                    onClick={() =>
                      router.push(
                        `${BASE}/leads/people/?stage=${encodeURIComponent(s.stage)}`
                      )
                    }
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '96px 1fr 36px',
                      gap: 10,
                      alignItems: 'center',
                      border: 0,
                      background: 'none',
                      padding: '4px 0',
                      cursor: 'pointer',
                      textAlign: 'left',
                      color: '#121318',
                      font: '500 13px var(--font-body, Inter, sans-serif)',
                    }}
                  >
                    <span>{s.stage}</span>
                    <span className="track" style={{ height: 10 }}>
                      <span
                        style={{
                          width: `${Math.round((Number(s.n) / maxStage) * 100)}%`,
                          background: s.stage === 'Won' ? '#D7FF3A' : '#2540FF',
                        }}
                      />
                    </span>
                    <span className="n" style={{ textAlign: 'right', fontWeight: 600 }}>
                      {s.n}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className="card">
              <h2 style={{ marginBottom: 10 }}>Fix these first</h2>
              <Link href={`${BASE}/leads/people/?view=today`} className="li">
                <span className="grow">People due today</span>
                <span className="ct">{Number(fix.today ?? 0).toLocaleString('en-IN')}</span>
              </Link>
              <Link href={`${BASE}/leads/people/?stage=New`} className="li">
                <span className="grow">New, not called yet</span>
                <span className="ct">{Number(fix.new_people ?? 0).toLocaleString('en-IN')}</span>
              </Link>
              <Link
                href={
                  me.roles[0] === 'researcher'
                    ? `${BASE}/find/`
                    : `${BASE}/leads/companies/?view=empty`
                }
                className="li"
              >
                <span className="grow">Companies with no person</span>
                <span className="ct">{Number(fix.empty_companies ?? 0).toLocaleString('en-IN')}</span>
              </Link>
              <Link href={`${BASE}/leads/people/?view=nocontact`} className="li">
                <span className="grow">No email or phone</span>
                <span className="ct">{Number(fix.no_contact ?? 0).toLocaleString('en-IN')}</span>
              </Link>
            </section>
          </div>

          <div className="a b" style={{ marginBottom: 0 }}>
            <section className="card">
              <h2 style={{ marginBottom: 10 }}>By source</h2>
              {sources.length === 0 ? (
                <p className="mu sm">No leads this month.</p>
              ) : (
                <table className="tb n">
                  <thead>
                    <tr>
                      <th scope="col">Source</th>
                      <th scope="col" className="rt">
                        People
                      </th>
                      <th scope="col" className="rt">
                        Won
                      </th>
                      <th scope="col" className="rt">
                        Spent
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sources.map((s) => (
                      <tr key={s.source}>
                        <td>
                          <SourceLogo source={s.source} />
                        </td>
                        <td className="rt">{s.people}</td>
                        <td className="rt" style={{ fontWeight: 600 }}>
                          {s.won}
                        </td>
                        <td className="rt">
                          {Number(s.spent ?? 0) > 0 ? (
                            <Money amount={s.spent} />
                          ) : (
                            'Free'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>

            <div className="col" style={{ gap: 12 }}>
              <section className="card">
                <h2 style={{ marginBottom: 10 }}>Added by week</h2>
                <div
                  className="fx nw"
                  style={{ alignItems: 'flex-end', gap: 10, height: 100 }}
                >
                  {weeks.map((w) => (
                    <div
                      key={w.week}
                      className="col grow"
                      style={{
                        alignItems: 'center',
                        gap: 6,
                        justifyContent: 'flex-end',
                        height: '100%',
                      }}
                    >
                      <span className="n sm" style={{ fontWeight: 600 }}>
                        {w.n}
                      </span>
                      <span
                        style={{
                          width: '100%',
                          maxWidth: 42,
                          height: Math.max(4, Math.round((Number(w.n) / maxWeek) * 60)),
                          background: '#2540FF',
                          borderRadius: 6,
                        }}
                      />
                      <span className="mu sm">W{w.week}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="card">
                <h2 style={{ marginBottom: 10 }}>Why leads are lost</h2>
                {lost.length === 0 ? <p className="mu sm">No lost leads yet.</p> : null}
                {lost.map((c) => (
                  <div key={c.reason} style={{ padding: '4px 0' }}>
                    <div className="fx sb sm" style={{ marginBottom: 4 }}><span>{c.reason}</span><span className="n" style={{ fontWeight: 600 }}>{c.n}</span></div>
                    <div className="track"><span style={{ width: `${Math.round((Number(c.n) / maxLost) * 100)}%`, background: '#2540FF' }} /></div>
                  </div>
                ))}
              </section>

              <section className="card">
                <h2 style={{ marginBottom: 10 }}>Top countries</h2>
                {countries.map((c) => (
                  <div key={c.country} style={{ padding: '4px 0' }}>
                    <div className="fx sb sm" style={{ marginBottom: 4 }}>
                      <span>{c.country}</span>
                      <span className="n" style={{ fontWeight: 600 }}>
                        {c.n}
                      </span>
                    </div>
                    <div className="track">
                      <span
                        style={{
                          width: `${Math.round((Number(c.n) / maxCountry) * 100)}%`,
                          background: '#2540FF',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
