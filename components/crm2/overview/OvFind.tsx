'use client';

import Link from 'next/link';
import { BASE } from '@/lib/crm2/env';
import { Empty } from '../ui';
import { IconCheck, IconCompany, IconFind, IconWarn } from './ovIcons';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function OvFind({
  data,
  userName,
}: {
  data: any;
  userName: string;
}) {
  const first = userName.split(' ')[0] || userName;
  const goal = Math.max(1, Number(data.goal?.goal ?? 15));
  const done = Number(data.goal?.done ?? 0);
  const ready = Number(data.goal?.ready ?? 0);
  const leftTotal = Number(data.left?.n ?? 0);
  const ukus = Number(data.left?.ukus ?? 0);
  const india = Number(data.left?.india ?? 0);
  const nextCompany = (data.next ?? [])[0] ?? null;
  const days: { day: string; n: number }[] = (data.days ?? []).map((d: any) => ({
    day: String(d.day),
    n: Number(d.n ?? 0),
  }));
  const maxDay = Math.max(1, ...days.map((d) => d.n));
  const sources: { source: string; n: number }[] = (data.sources ?? []).map(
    (s: any) => ({ source: s.source || 'Other', n: Number(s.n ?? 0) })
  );
  const maxSource = Math.max(1, ...sources.map((s) => s.n));
  const remaining = Math.max(0, goal - done);

  return (
    <div>
      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <p className="mu" style={{ marginBottom: 2 }}>
            Good day, {first}
          </p>
          <h1>
            {remaining > 0
              ? `${remaining} more ${remaining === 1 ? 'company' : 'companies'} to reach today’s goal`
              : 'Today’s goal is reached'}
          </h1>
        </div>
        <div className="fx d">
          <Link href={`${BASE}/find/`} className="btn bk">
            <IconFind />
            Start finding
          </Link>
        </div>
      </div>

      <div className="a">
        <section
          className="card blk col sb"
          style={{ gap: 20, padding: 18 }}
        >
          <div className="fx sb nw">
            <div>
              <p className="mu">Next company</p>
              <h2 style={{ fontSize: 20, margin: '4px 0' }}>
                {nextCompany ? nextCompany.name : 'Queue is clear'}
              </h2>
              <p>
                {nextCompany
                  ? `${[nextCompany.city, nextCompany.country].filter(Boolean).join(', ')} · Look for LinkedIn, phone or email.`
                  : 'All uploaded companies have contacts.'}
              </p>
            </div>
            <span
              className="tile d"
              style={{ width: 44, height: 44, borderRadius: 11 }}
            >
              <IconCompany size={24} />
            </span>
          </div>
          <div className="fx">
            <Link href={`${BASE}/find/`} className="btn lm">
              {nextCompany ? 'Find people here' : 'Open Find people'}
            </Link>
          </div>
        </section>

        <section className="card">
          <div className="fx sb">
            <h2>Today’s goal</h2>
            <span className="mu sm">
              {done} of {goal} done
            </span>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: 7,
              marginTop: 12,
            }}
          >
            {Array.from({ length: Math.min(20, goal) }).map((_, i) => {
              const filled = i < done;
              return (
                <span
                  key={i}
                  style={{
                    height: 28,
                    borderRadius: 7,
                    background: filled ? '#D7FF3A' : '#ECEEF1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {filled ? (
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#121318"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  ) : null}
                </span>
              );
            })}
          </div>
        </section>
      </div>

      <div className="k4 k3">
        <section className="card wide">
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 500 }}>Ready to contact</p>
            <span className="tile">
              <IconCheck />
            </span>
          </div>
          <p className="big n">{ready}</p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            Added by you
          </p>
        </section>

        <section className="card">
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 500 }}>Still to check</p>
            <span className="tile">
              <IconCompany />
            </span>
          </div>
          <p className="big n">{leftTotal}</p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            {ukus} UK and US, {india} India
          </p>
        </section>

        <section className="card">
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 500 }}>Daily target</p>
            <span className="tile">
              <IconWarn />
            </span>
          </div>
          <p className="big n">{goal}</p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            Companies per day
          </p>
        </section>
      </div>

      <div className="a b" style={{ marginBottom: 0 }}>
        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>Companies done</h2>
            <span className="mu sm">
              This week, {days.reduce((s, d) => s + d.n, 0)}
            </span>
          </div>
          <div
            className="fx nw"
            style={{ alignItems: 'flex-end', gap: 14, height: 150 }}
          >
            {days.map((d, idx) => {
              const dt = new Date(`${d.day}T00:00:00`);
              const lbl = DAY_NAMES[dt.getDay()] ?? d.day;
              const h = d.n > 0 ? Math.max(12, Math.round((d.n / maxDay) * 105)) : 3;
              const isLast = idx === days.length - 1;
              return (
                <div
                  key={d.day}
                  className="col grow"
                  style={{
                    alignItems: 'center',
                    gap: 7,
                    justifyContent: 'flex-end',
                    height: '100%',
                  }}
                >
                  <span className="n" style={{ fontWeight: 600 }}>
                    {d.n || ''}
                  </span>
                  <span
                    style={{
                      width: '100%',
                      maxWidth: 56,
                      height: h,
                      background:
                        d.n === 0 ? '#ECEEF1' : isLast ? '#2540FF' : '#C9CDD6',
                      borderRadius: '8px 8px 3px 3px',
                    }}
                  />
                  <span className="mu sm">{lbl}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>Where you found people</h2>
            <span className="mu sm">This week</span>
          </div>
          {sources.length === 0 ? (
            <Empty title="No people added this week yet" />
          ) : (
            sources.slice(0, 4).map((s) => (
              <div key={s.source} style={{ padding: '7px 0' }}>
                <div className="fx sb" style={{ marginBottom: 8 }}>
                  <span style={{ fontWeight: 600 }}>{s.source}</span>
                  <span className="n">{s.n}</span>
                </div>
                <div className="track">
                  <span
                    style={{
                      width: `${Math.round((s.n / maxSource) * 100)}%`,
                      background: '#2540FF',
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
