'use client';

import { LogDrawer, dayPlus } from '../leads/FollowUp';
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
  Stage,
  formatMoney,
  useSave,
  useToast,
} from '../ui';
import { IconCalendar, IconPhone, IconQuotes, IconTarget } from './ovIcons';

export default function OvSales({
  data,
  userName,
}: {
  data: any;
  userName: string;
}) {
  const router = useRouter();
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  const [logFor, setLogFor] = useState<any | null>(null);
  const [doneIds, setDoneIds] = useState<string[]>([]);

  const first = userName.split(' ')[0] || userName;
  const todayList: any[] = (data.today ?? []).filter(
    (p: any) => !doneIds.includes(p.id)
  );
  const quotes = data.quotes ?? {};
  const funnel = data.funnel ?? {};
  const waiting: any[] = data.waiting ?? [];
  const meetings: any[] = data.meetings ?? [];
  const freshN = Number(data.fresh?.n ?? 0);

  const sold = Number(quotes.sold ?? 0);
  const goal = Math.max(1, Number(quotes.goal ?? 150000));
  const goalPct = Math.min(100, Math.round((sold / goal) * 100));

  const funnelRows = [
    { label: 'Leads', n: Number(funnel.leads ?? 0), bg: '#2540FF' },
    { label: 'Talked to', n: Number(funnel.talked ?? 0), bg: '#2540FF' },
    { label: 'Met', n: Number(funnel.met ?? 0), bg: '#2540FF' },
    { label: 'Quote sent', n: Number(funnel.quoted ?? 0), bg: '#2540FF' },
    { label: 'Won', n: Number(funnel.won ?? 0), bg: '#D7FF3A' },
  ];
  const maxFunnel = Math.max(1, ...funnelRows.map((r) => r.n));

  async function markNoAnswer(p: any) {
    const res = await run('person.log', { person_id: p.id, how: 'Call', result: 'No answer', next_on: dayPlus(1), next_step: 'Call again' });
    if (res.ok) {
      setDoneIds((prev) => [...prev, p.id]);
      show(`${p.name}: no answer. Call again tomorrow`);
      router.refresh();
    }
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
            {todayList.length > 0
              ? `${todayList.length} ${todayList.length === 1 ? 'person' : 'people'} to contact today`
              : 'Everyone is contacted'}
          </h1>
        </div>
        <div className="fx d">
          <Link href={`${BASE}/quotes/new/`} className="btn">
            Make a quote
          </Link>
          <Link href={`${BASE}/leads/people/?new=1`} className="btn bk">
            + Add lead
          </Link>
        </div>
      </div>

      {(data.meetings ?? []).length ? (
        <section className="card" style={{ marginBottom: 12 }}>
          <div className="fx sb" style={{ marginBottom: 6 }}><h2>Next meetings</h2><Link href={`${BASE}/meetings/`} className="mu sm">See all</Link></div>
          {data.meetings.slice(0, 4).map((m: any) => <MeetingRow key={m.id} m={m} />)}
        </section>
      ) : null}
      <div className="k4">
        <section className="card blk">
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 500 }}>New, not called yet</p>
            <span className="tile">
              <IconPhone />
            </span>
          </div>
          <p className="big n">{freshN}</p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            {freshN > 0 ? 'Call new leads first' : 'All new leads called'}
          </p>
        </section>

        <section className="card">
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 500 }}>Meetings this week</p>
            <span className="tile">
              <IconCalendar />
            </span>
          </div>
          <p className="big n">{meetings.length}</p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            {meetings[0] ? (
              <>
                Next: {meetings[0].business || meetings[0].person} (<Day value={meetings[0].day} />)
              </>
            ) : (
              'None scheduled'
            )}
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
            {Number(quotes.waiting_n ?? 0)} {Number(quotes.waiting_n ?? 0) === 1 ? 'quote' : 'quotes'} sent
          </p>
        </section>

        <section className="card">
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 500 }}>Sold this month</p>
            <span className="tile">
              <IconTarget />
            </span>
          </div>
          <p className="big n">
            <Money amount={sold} />
          </p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            Goal is <Money amount={goal} />
          </p>
        </section>
      </div>

      <div className="a">
        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>Call these people now</h2>
            <span className="ct">{todayList.length}</span>
          </div>
          {todayList.length === 0 ? (
            <Empty title="Everyone is called for today" />
          ) : (
            todayList.slice(0, 6).map((p) => {
              const days = Number(p.days ?? 0);
              const chipTone: 'late' | 'wait' | '' =
                days < 0 ? 'late' : p.stage === 'New' ? 'wait' : '';
              const chipText =
                days < 0
                  ? `${Math.abs(days)}d late`
                  : p.stage === 'New'
                    ? 'New'
                    : 'Today';
              return (
                <div key={p.id} className="li new" style={{ flexWrap: 'wrap' }}>
                  <Avatar name={p.name} />
                  <div className="grow" style={{ minWidth: 150 }}>
                    <Link
                      href={`${BASE}/leads/people/?q=${encodeURIComponent(p.name)}`}
                      style={{ fontWeight: 600 }}
                    >
                      {p.name}
                    </Link>
                    <p className="mu sm">
                      {p.company || p.source}
                      {p.next_step ? ` · ${p.next_step}` : ''}
                    </p>
                  </div>
                  <Stage value={chipText} tone={chipTone} />
                  <div className="fx nw" style={{ gap: 7 }}>
                    <button
                      type="button"
                      className="btn bk"
                      disabled={saving}
                      onClick={() => setLogFor(p)}
                    >
                      Talked
                    </button>
                    <button
                      type="button"
                      className="btn"
                      disabled={saving}
                      onClick={() => markNoAnswer(p)}
                    >
                      No answer
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </section>

        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>From lead to client</h2>
            <span className="mu sm">This month</span>
          </div>
          <div className="col" style={{ gap: 9, marginTop: 6 }}>
            {funnelRows.map((row) => (
              <div
                key={row.label}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '78px 1fr',
                  gap: 12,
                  alignItems: 'center',
                }}
              >
                <span>{row.label}</span>
                <div className="fx nw" style={{ gap: 9 }}>
                  <span
                    style={{
                      height: 24,
                      width: `${Math.max(4, Math.round((row.n / maxFunnel) * 85))}%`,
                      background: row.bg,
                      borderRadius: '3px 6px 6px 3px',
                      flex: 'none',
                    }}
                  />
                  <span className="n" style={{ fontWeight: 600 }}>
                    {row.n}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <p
            style={{
              marginTop: 18,
              background: '#F1F2F4',
              borderRadius: 8,
              padding: '9px 11px',
            }}
          >
            Most people stop after the first talk. Book a meeting on that same call.
          </p>
        </section>
      </div>

      <div className="a b" style={{ marginBottom: 0 }}>
        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>Quotes waiting for a yes</h2>
            <Link href={`${BASE}/quotes/`} className="mu sm">
              See all
            </Link>
          </div>
          {waiting.length === 0 ? (
            <Empty title="No open quotes waiting" />
          ) : (
            waiting.slice(0, 4).map((q) => (
              <Link
                key={q.id}
                href={`${BASE}/quotes/${q.id}/`}
                className="li"
                style={{ width: '100%' }}
              >
                <div className="grow">
                  <p style={{ fontWeight: 600 }}>{q.who}</p>
                  <p className="mu sm">{q.title || q.number}</p>
                </div>
                <span className="n" style={{ fontWeight: 600 }}>
                  {formatMoney(q.total)}
                </span>
                <Stage value={q.status} />
              </Link>
            ))
          )}
        </section>

        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>Your monthly goal</h2>
          </div>
          <p
            className="n"
            style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.015em' }}
          >
            <Money amount={sold} />{' '}
            <span
              className="mu"
              style={{ fontSize: 13, fontWeight: 400, letterSpacing: 0 }}
            >
              of <Money amount={goal} />
            </span>
          </p>
          <div className="track" style={{ height: 12, margin: '10px 0 14px' }}>
            <span style={{ width: `${goalPct}%`, background: '#2540FF' }} />
          </div>
          <div className="fx" style={{ alignItems: 'flex-start', gap: 28 }}>
            <div>
              <p className="n" style={{ fontSize: 16, fontWeight: 600 }}>
                <Money amount={Math.max(0, goal - sold)} />
              </p>
              <p className="mu sm">left to reach it</p>
            </div>
            <div>
              <p className="n" style={{ fontSize: 16, fontWeight: 600 }}>
                {Number(quotes.sold_n ?? 0)}
              </p>
              <p className="mu sm">clients won</p>
            </div>
          </div>
        </section>
      </div>
      <LogDrawer person={logFor} onClose={() => setLogFor(null)} onSaved={() => { if (logFor) setDoneIds((prev) => [...prev, logFor.id]); router.refresh(); }} />
    </div>
  );
}
