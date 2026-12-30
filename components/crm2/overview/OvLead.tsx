'use client';

import { useState } from 'react';
import { MeetingRow } from '../meetings/MeetingRow';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import { Day, Empty, ErrorBanner, Stage, useSave, useToast } from '../ui';
import {
  IconCheck,
  IconClients,
  IconClock,
  IconLaunch,
  IconMessage,
  IconPause,
} from './ovIcons';

const STAGE_SEGMENTS = [
  { key: 'Content', color: '#C9CDD6', pct: [0, 14] },
  { key: 'Design', color: '#8C98FF', pct: [14, 24] },
  { key: 'Build', color: '#2540FF', pct: [38, 30] },
  { key: 'Approve', color: '#D7FF3A', pct: [68, 16] },
  { key: 'Launch', color: '#121318', pct: [84, 10] },
];

export default function OvLead({
  data,
  userName,
}: {
  data: any;
  userName: string;
}) {
  const router = useRouter();
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();

  const projects: any[] = data.projects ?? [];
  const checkList: any[] = data.check ?? [];
  const mine: any[] = data.mine ?? [];
  const asks: any[] = data.asks ?? [];
  const waiting: any[] = data.waiting ?? [];
  const [selectedIdx, setSelectedIdx] = useState(0);

  const first = userName.split(' ')[0] || userName;
  const nextLaunch = projects.find((p) => p.launch_on && Number(p.days_left ?? 999) >= 0);
  const pausedCount = projects.filter((p) => p.paused).length;
  const selected = projects[selectedIdx] ?? projects[0] ?? null;
  const doneMine = mine.filter((t) => t.status === 'Done').length;

  async function toggleTask(t: any) {
    const nextStatus = t.status === 'Done' ? 'To do' : 'Done';
    const res = await run('task.edit', {
      id: t.id,
      version: Number(t.version),
      set: {
        status: nextStatus,
      },
    });
    if (res.ok) {
      show(nextStatus === 'Done' ? 'Task marked done' : 'Task reopened');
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
            {nextLaunch
              ? `Next launch: ${nextLaunch.business}, in ${nextLaunch.days_left} days`
              : `${projects.length} active ${projects.length === 1 ? 'project' : 'projects'}`}
          </h1>
        </div>
        <div className="fx d">
          <Link href={`${BASE}/projects/`} className="btn bk">
            Open projects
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
            <p style={{ fontWeight: 500 }}>For you to check</p>
            <span className="tile">
              <IconCheck />
            </span>
          </div>
          <p className="big n">{checkList.length}</p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            {checkList.length === 0 ? 'Nothing waiting' : 'Tasks ready for review'}
          </p>
        </section>

        <section className="card">
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 500 }}>Waiting for the client</p>
            <span className="tile">
              <IconClients />
            </span>
          </div>
          <p className="big n">{waiting.length}</p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            {waiting[0] ? waiting[0].business : 'None waiting'}
          </p>
        </section>

        <section className="card">
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 500 }}>Active projects</p>
            <span className="tile">
              <IconLaunch />
            </span>
          </div>
          <p className="big n">{projects.length}</p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            {nextLaunch ? (
              <>
                Next: <Day value={nextLaunch.launch_on} variant="long" />
              </>
            ) : (
              'No launch date set'
            )}
          </p>
        </section>

        <section className="card">
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <p style={{ fontWeight: 500 }}>Paused projects</p>
            <span className="tile">
              <IconPause />
            </span>
          </div>
          <p className="big n">{pausedCount}</p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            {pausedCount === 0
              ? `All ${projects.length} can go on`
              : `${pausedCount} paused`}
          </p>
        </section>
      </div>

      <section className="card" style={{ marginBottom: 12 }}>
        <div className="fx sb" style={{ marginBottom: 12 }}>
          <h2>Your projects, stage by stage</h2>
          <div className="fx sm" style={{ gap: 12 }}>
            {STAGE_SEGMENTS.map((s) => (
              <span key={s.key} className="fx" style={{ gap: 6 }}>
                <span className="key" style={{ background: s.color }} />
                {s.key}
              </span>
            ))}
          </div>
        </div>

        {projects.length === 0 ? (
          <Empty title="No active projects right now" />
        ) : (
          <>
            <div className="scr">
              <div className="gt">
                {projects.slice(0, 8).map((p, idx) => {
                  const active = idx === selectedIdx;
                  const stageIdx = Math.max(
                    0,
                    STAGE_SEGMENTS.findIndex((s) =>
                      p.stage?.toLowerCase().includes(s.key.toLowerCase())
                    )
                  );
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      aria-pressed={active}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'var(--gn) 1fr',
                        gap: 14,
                        alignItems: 'center',
                        width: '100%',
                        border: 0,
                        background: active ? '#F1F2F4' : 'transparent',
                        borderRadius: 8,
                        padding: '6px 0',
                        minHeight: 42,
                        cursor: 'pointer',
                        font: '400 13px var(--font-body, Inter, sans-serif)',
                        color: '#121318',
                        textAlign: 'left',
                      }}
                    >
                      <span style={{ paddingLeft: 10 }}>
                        <span style={{ display: 'block', fontWeight: 600 }}>
                          {p.business}
                        </span>
                        <span className="mu sm">
                          {p.launch_on ? <Day value={p.launch_on} variant="long" /> : p.stage}
                        </span>
                      </span>
                      <span style={{ position: 'relative', height: 16, display: 'block' }}>
                        {STAGE_SEGMENTS.map((seg, sIdx) => (
                          <span
                            key={seg.key}
                            title={seg.key}
                            style={{
                              position: 'absolute',
                              top: 0,
                              height: 16,
                              left: `${seg.pct[0]}%`,
                              width: `calc(${seg.pct[1]}% - 2px)`,
                              background: seg.color,
                              opacity: sIdx <= stageIdx ? 1 : 0.25,
                              borderRadius: 4,
                            }}
                          />
                        ))}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {selected ? (
              <div
                className="fx sb"
                style={{
                  marginTop: 14,
                  background: '#F1F2F4',
                  borderRadius: 8,
                  padding: '9px 11px',
                }}
              >
                <div className="fx">
                  <Stage value={selected.status} />
                  <span>
                    <strong>{selected.business}.</strong> Stage: {selected.stage}.
                    {selected.waiting_for ? ` Waiting for ${selected.waiting_for}.` : ''}
                  </span>
                </div>
                <Link href={`${BASE}/projects/${selected.id}/`} className="btn">
                  Open project
                </Link>
              </div>
            ) : null}
          </>
        )}
      </section>

      <div className="a b" style={{ marginBottom: 0 }}>
        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>Do these today</h2>
            <span className="mu sm">
              {doneMine} of {mine.length} done
            </span>
          </div>
          {mine.length === 0 ? (
            <Empty title="No tasks assigned to you" />
          ) : (
            mine.slice(0, 5).map((t) => {
              const isDone = t.status === 'Done';
              return (
                <div key={t.id} className="li">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => toggleTask(t)}
                    aria-pressed={isDone}
                    aria-label={t.title}
                    style={{
                      width: 30,
                      height: 30,
                      border: 0,
                      background: 'none',
                      padding: 6,
                      flex: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: 5,
                        border: `1.5px solid ${isDone ? '#121318' : '#8A909C'}`,
                        background: isDone ? '#D7FF3A' : '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {isDone ? (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#121318" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                      ) : null}
                    </span>
                  </button>
                  <div className="grow">
                    <p
                      style={{
                        fontWeight: 600,
                        color: isDone ? '#5B606B' : '#121318',
                      }}
                    >
                      {t.title}
                    </p>
                    <p className="mu sm">{t.business}</p>
                  </div>
                </div>
              );
            })
          )}
        </section>

        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>What clients asked for</h2>
          </div>
          {asks.length === 0 ? (
            <Empty title="No client requests yet" />
          ) : (
            asks.slice(0, 4).map((a) => (
              <Link
                key={a.id}
                href={`${BASE}/projects/${a.project_id}/`}
                className="li"
                style={{ width: '100%' }}
              >
                <span className="tile">
                  {a.status === 'Done' ? (
                    <IconCheck />
                  ) : a.status === 'New' ? (
                    <IconMessage />
                  ) : (
                    <IconClock />
                  )}
                </span>
                <div className="grow">
                  <p style={{ fontWeight: 600 }}>“{a.body}”</p>
                  <p className="mu sm">
                    {a.business}, <Day value={a.created_at} variant="long" />
                  </p>
                </div>
                <Stage value={a.status} />
              </Link>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
