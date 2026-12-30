'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import { Day, Empty, ErrorBanner, Stage, useSave, useToast } from '../ui';
import { IconBuild, IconClock, IconCode } from './ovIcons';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function OvDev({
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
  const tasks: any[] = data.tasks ?? [];
  const doneSeries: { day: string; n: number }[] = (data.done ?? []).map((d: any) => ({
    day: String(d.day),
    n: Number(d.n ?? 0),
  }));
  const maxBar = Math.max(1, ...doneSeries.map((d) => d.n));

  const openTasks = tasks.filter((t) => t.status !== 'Done' && t.status !== 'Ready to check');
  const firstTask = openTasks[0] ?? null;
  const doneCount = tasks.filter((t) => t.status === 'Done' || t.status === 'Ready to check').length;
  const totalCount = Math.max(1, tasks.length);
  const dash = `${(doneCount / totalCount) * 389.6} 400`;

  async function toggleTask(t: any) {
    const isDone = t.status === 'Done' || t.status === 'Ready to check';
    const nextStatus = isDone ? 'To do' : 'Ready to check';
    const res = await run('task.edit', {
      id: t.id,
      version: Number(t.version),
      set: {
        status: nextStatus,
      },
    });
    if (res.ok) {
      show(nextStatus === 'Ready to check' ? 'Sent to the project lead to check' : 'Task reopened');
      router.refresh();
    }
  }

  async function markStuck(t: any) {
    const res = await run('task.edit', {
      id: t.id,
      version: Number(t.version),
      set: {
        status: 'Stuck',
      },
    });
    if (res.ok) {
      show('Marked as stuck');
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
            {openTasks.length > 0
              ? `${openTasks.length} ${openTasks.length === 1 ? 'task' : 'tasks'} open`
              : 'Today is done'}
          </h1>
        </div>
      </div>

      <div className="a" style={{ alignItems: 'stretch' }}>
        <section
          className="card blk col sb"
          style={{ gap: 22, padding: 18 }}
        >
          <div className="fx sb nw" style={{ alignItems: 'flex-start' }}>
            <div>
              <p className="mu">
                {firstTask ? `Do this first, ${firstTask.business}` : 'Well done'}
              </p>
              <h2 style={{ fontSize: 20, margin: '4px 0 6px' }}>
                {firstTask ? firstTask.title : 'All tasks are done'}
              </h2>
              <p style={{ maxWidth: '46ch' }}>
                {firstTask
                  ? firstTask.details || `For project ${firstTask.project}`
                  : 'Tell the project lead you are free for the next one.'}
              </p>
            </div>
            <span
              className="tile d"
              style={{ width: 44, height: 44, borderRadius: 11 }}
            >
              <IconBuild size={24} />
            </span>
          </div>
          <div className="fx">
            {firstTask ? (
              <>
                <button
                  type="button"
                  className="btn lm"
                  disabled={saving}
                  onClick={() => toggleTask(firstTask)}
                >
                  Mark as done
                </button>
                <button
                  type="button"
                  className="btn"
                  disabled={saving}
                  style={{
                    background: 'transparent',
                    color: '#FFFFFF',
                    borderColor: '#5B606B',
                  }}
                  onClick={() => markStuck(firstTask)}
                >
                  I am stuck
                </button>
              </>
            ) : (
              <Link href={`${BASE}/projects/tasks/`} className="btn lm">
                View all tasks
              </Link>
            )}
          </div>
        </section>

        <section className="card fx nw" style={{ gap: 22 }}>
          <div style={{ position: 'relative', width: 104, height: 104, flex: 'none' }}>
            <svg
              width="104"
              height="104"
              viewBox="0 0 148 148"
              role="img"
              aria-label="Tasks completed"
            >
              <circle
                cx="74"
                cy="74"
                r="62"
                fill="none"
                stroke="#ECEEF1"
                strokeWidth="16"
              />
              <circle
                cx="74"
                cy="74"
                r="62"
                fill="none"
                stroke="#2540FF"
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={dash}
                transform="rotate(-90 74 74)"
                style={{ transition: 'stroke-dasharray .45s ease-out' }}
              />
            </svg>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span className="n" style={{ fontSize: 19, fontWeight: 600 }}>
                {doneCount}/{tasks.length}
              </span>
              <span className="mu sm">tasks</span>
            </div>
          </div>
          <div>
            <h2>{firstTask ? firstTask.business : 'Your queue'}</h2>
            <p className="mu" style={{ margin: '4px 0 12px' }}>
              {firstTask?.due_on ? (
                <>
                  Due <Day value={firstTask.due_on} variant="long" />
                </>
              ) : (
                `${openTasks.length} remaining`
              )}
            </p>
            <Stage value={openTasks.length === 0 ? 'Done' : 'On time'} />
          </div>
        </section>
      </div>

      <div className="a">
        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>Your tasks</h2>
            <Link href={`${BASE}/projects/tasks/`} className="mu sm">
              See all
            </Link>
          </div>
          {tasks.length === 0 ? (
            <Empty title="No tasks assigned" />
          ) : (
            tasks.slice(0, 6).map((t) => {
              const isDone = t.status === 'Done' || t.status === 'Ready to check';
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
                  <Stage value={t.status} />
                </div>
              );
            })
          )}
        </section>

        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>Waiting or stuck</h2>
          </div>
          {tasks.filter((t) => t.status === 'Stuck' || t.status === 'Ready to check').length === 0 ? (
            <Empty title="Nothing blocked right now" />
          ) : (
            tasks
              .filter((t) => t.status === 'Stuck' || t.status === 'Ready to check')
              .slice(0, 4)
              .map((t) => (
                <div key={t.id} className="li">
                  <span className="tile">
                    <IconClock />
                  </span>
                  <div className="grow">
                    <p style={{ fontWeight: 600 }}>{t.title}</p>
                    <p className="mu sm">
                      {t.business} · {t.status}
                    </p>
                  </div>
                </div>
              ))
          )}
        </section>
      </div>

      <div className="a b" style={{ marginBottom: 0 }}>
        <section className="card">
          <div className="fx sb" style={{ marginBottom: 10 }}>
            <h2>Tasks you finished</h2>
            <span className="mu sm">Last 6 working days</span>
          </div>
          <div
            className="fx nw"
            style={{ alignItems: 'flex-end', gap: 10, height: 120 }}
          >
            {doneSeries.map((d, idx) => {
              const dt = new Date(`${d.day}T00:00:00`);
              const lbl =
                idx === doneSeries.length - 1
                  ? 'Today'
                  : DAY_NAMES[dt.getDay()] ?? d.day;
              const h = d.n > 0 ? Math.max(10, Math.round((d.n / maxBar) * 78)) : 4;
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
                    {d.n}
                  </span>
                  <span
                    style={{
                      width: '100%',
                      maxWidth: 46,
                      height: h,
                      background:
                        idx === doneSeries.length - 1 ? '#2540FF' : '#C9CDD6',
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
            <h2>Recent task notes</h2>
          </div>
          {tasks.filter((t) => t.note).length === 0 ? (
            <Empty
              title="No notes yet"
              icon={<IconCode />}
            />
          ) : (
            tasks
              .filter((t) => t.note)
              .slice(0, 3)
              .map((t) => (
                <div key={t.id} className="li">
                  <span className="tile">
                    <IconCode />
                  </span>
                  <div className="grow">
                    <p style={{ fontWeight: 600 }}>{t.title}</p>
                    <p className="mu sm">{t.note}</p>
                  </div>
                </div>
              ))
          )}
        </section>
      </div>
    </div>
  );
}
