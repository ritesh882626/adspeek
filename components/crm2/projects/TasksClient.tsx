'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import { TASK_STATUS } from '../constants';
import { useCrm2Me } from '../Frame';
import {
  Day,
  Drawer,
  Empty,
  ErrorBanner,
  Loading,
  Stage,
  Table,
  useList,
  useSave,
  useToast,
} from '../ui';
import { ProjectsTabs } from './ProjectsTabs';

const VIEWS = [
  { k: 'all', l: 'All' },
  { k: 'today', l: 'Due today' },
  { k: 'stuck', l: 'Stuck' },
  { k: 'check', l: 'Ready to check' },
] as const;

export default function TasksClient({ initial }: { initial: any[] }) {
  const router = useRouter();
  const sp = useSearchParams();
  const { me } = useCrm2Me();
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();

  const isLeadOrOwner =
    me.roles[0] === 'super_admin' || me.roles.includes('project_lead');

  const [mine, setMine] = useState<'yes' | 'no'>('yes');
  const [view, setView] = useState<(typeof VIEWS)[number]['k']>('all');
  const [taskId, setTaskId] = useState<string | null>(sp.get('task'));
  const [noteVal, setNoteVal] = useState('');

  const isDefault = mine === 'yes' && view === 'all';
  const { data, loading, error: loadErr, refresh } = useList<any[]>(
    'tasks.list',
    { mine, view },
    isDefault ? initial : undefined
  );

  const { data: oneData, refresh: refreshOne } = useList<any>(
    'tasks.one',
    taskId ? { id: taskId } : undefined,
    taskId ? undefined : null
  );

  const rows = data ?? [];
  const taskOne = oneData?.task;
  const designs: any[] = oneData?.designs ?? [];

  useEffect(() => {
    if (taskOne) setNoteVal(taskOne.note || '');
  }, [taskOne]);

  async function setStatus(t: any, status: (typeof TASK_STATUS)[number]) {
    const res = await run('task.edit', {
      id: t.id,
      version: Number(t.version),
      set: {
        status,
        ...(noteVal.trim() ? { note: noteVal.trim() } : {}),
      },
    });
    if (res.ok) {
      show(`Marked ${status}`);
      await refresh();
      if (taskId) await refreshOne();
    }
  }

  return (
    <div className="lp">
      <ErrorBanner error={error || loadErr} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>Tasks</h1>
          <p className="mu sm n">{rows.length} tasks</p>
        </div>
        {isLeadOrOwner ? (
          <div className="tabs">
            <button
              type="button"
              className={`tab${mine === 'yes' ? ' on' : ''}`}
              onClick={() => setMine('yes')}
            >
              My tasks
            </button>
            <button
              type="button"
              className={`tab${mine === 'no' ? ' on' : ''}`}
              onClick={() => setMine('no')}
            >
              All tasks
            </button>
          </div>
        ) : null}
      </div>

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <ProjectsTabs />
        <div className="tabs">
          {VIEWS.map((v) => (
            <button
              key={v.k}
              type="button"
              className={`tab${view === v.k ? ' on' : ''}`}
              onClick={() => setView(v.k)}
            >
              {v.l}
            </button>
          ))}
        </div>
      </div>

      <section className="card lp-list" style={{ padding: 0 }}>
        {loading && rows.length === 0 ? (
          <div style={{ padding: 14 }}>
            <Loading rows={5} />
          </div>
        ) : rows.length === 0 ? (
          <Empty title="No tasks in this view" />
        ) : (
          <Table
            rowKey={(r) => r.id}
            rows={rows}
            onRowClick={(r) => setTaskId(r.id)}
            columns={[
              {
                key: 'title',
                label: 'Task',
                render: (r) => (
                  <div>
                    <p style={{ fontWeight: 600 }}>{r.title}</p>
                    <p className="mu sm">
                      {r.business} · {r.project}
                    </p>
                  </div>
                ),
              },
              {
                key: 'assignee',
                label: 'Person',
                hideOnMobile: true,
                render: (r) => <span>{r.assignee || '—'}</span>,
              },
              {
                key: 'status',
                label: 'Status',
                render: (r) => <Stage value={r.status} />,
              },
              {
                key: 'due',
                label: 'Due',
                align: 'right',
                render: (r) =>
                  r.due_on ? <Day value={r.due_on} /> : <span className="mu">—</span>,
              },
            ]}
          />
        )}
      </section>

      <Drawer
        open={!!taskId}
        onClose={() => {
          setTaskId(null);
          if (sp.get('task')) router.replace(`${BASE}/projects/tasks/`);
        }}
        title={taskOne ? taskOne.title : 'Task'}
        subtitle={taskOne ? `${taskOne.business} · ${taskOne.project}` : undefined}
      >
        {taskOne ? (
          <div className="col" style={{ gap: 14 }}>
            <div className="fx">
              <Stage value={taskOne.status} />
              {taskOne.due_on ? (
                <span className="mu sm">
                  Due <Day value={taskOne.due_on} variant="long" />
                </span>
              ) : null}
            </div>

            {taskOne.details ? (
              <section className="card" style={{ background: '#F6F7F8' }}>
                <p style={{ whiteSpace: 'pre-wrap' }}>{taskOne.details}</p>
              </section>
            ) : null}

            {taskOne.drive_url ? (
              <a
                href={taskOne.drive_url}
                target="_blank"
                rel="noreferrer"
                className="btn"
              >
                Open Drive folder
              </a>
            ) : null}

            <p className="mu sm">Store passwords are not kept here.</p>

            {designs.length > 0 ? (
              <section className="card">
                <h2 style={{ marginBottom: 6 }}>Approved designs</h2>
                {designs.map((d, idx) => (
                  <a
                    key={idx}
                    href={d.link}
                    target="_blank"
                    rel="noreferrer"
                    className="li"
                    style={{ width: '100%' }}
                  >
                    <span className="grow" style={{ fontWeight: 500 }}>
                      {d.name} v{d.revision}
                    </span>
                    <span className="mu sm">Open</span>
                  </a>
                ))}
              </section>
            ) : null}

            <div className="fld">
              <label htmlFor="tk-note">Note for the project lead</label>
              <textarea
                id="tk-note"
                className="txa"
                value={noteVal}
                onChange={(e) => setNoteVal(e.target.value)}
              />
            </div>

            <div className="fx" style={{ gap: 8 }}>
              <button
                type="button"
                className="btn bk"
                disabled={saving}
                onClick={() => void setStatus(taskOne, 'Ready to check')}
              >
                Ready to check
              </button>
              <button
                type="button"
                className="btn"
                disabled={saving}
                onClick={() => void setStatus(taskOne, 'Stuck')}
              >
                I am stuck
              </button>
              {isLeadOrOwner ? (
                <button
                  type="button"
                  className="btn lm"
                  disabled={saving}
                  onClick={() => void setStatus(taskOne, 'Done')}
                >
                  Mark Done
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <Loading rows={3} />
        )}
      </Drawer>
    </div>
  );
}
