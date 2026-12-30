'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import { PROJECT_STAGES } from '../constants';
import { useCrm2Me } from '../Frame';
import {
  Avatar,
  Day,
  Drawer,
  Empty,
  ErrorBanner,
  Loading,
  SearchBox,
  Select,
  Stage,
  Table,
  useAsk,
  useList,
  useSave,
  useToast,
} from '../ui';
import { ProjectsTabs } from './ProjectsTabs';

const VIEWS = [
  { k: 'all', l: 'All active' },
  { k: 'check', l: 'Ready to check' },
  { k: 'client', l: 'Waiting for client' },
  { k: 'unpaid', l: 'Payment due' },
  { k: 'closed', l: 'Closed' },
] as const;

export default function ProjectsListClient({
  initial,
  clients,
  team,
}: {
  initial: any;
  clients: any[];
  team: any[];
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const { me } = useCrm2Me();
  const { show } = useToast();
  const ask = useAsk();
  const { run, saving, error, clearError } = useSave();

  const isBoard = sp.get('as') === 'board';
  const [view, setView] = useState<(typeof VIEWS)[number]['k']>('all');
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [mobileStage, setMobileStage] = useState<(typeof PROJECT_STAGES)[number]>('Content');
  const [moveId, setMoveId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  // New project drawer
  const [addOpen, setAddOpen] = useState(false);
  const [clientId, setClientId] = useState(clients[0]?.id || '');
  const [name, setName] = useState('');
  const [leadId, setLeadId] = useState('');
  const [launchOn, setLaunchOn] = useState('');
  const [service, setService] = useState('Shopify store');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q), 200);
    return () => clearTimeout(t);
  }, [q]);

  const isDefault = view === 'all' && !debouncedQ;
  const { data, loading, error: loadErr, refresh } = useList<any>(
    'projects.list',
    { view, ...(debouncedQ.trim() ? { q: debouncedQ.trim() } : {}) },
    isDefault ? initial : undefined
  );

  const rows: any[] = data?.rows ?? [];
  const isOwner = me.roles[0] === 'super_admin';

  async function moveProject(p: any, toStage: (typeof PROJECT_STAGES)[number]) {
    setMoveId(null);
    if (toStage === p.stage) return;
    const currentIdx = PROJECT_STAGES.indexOf(p.stage);
    const nextIdx = PROJECT_STAGES.indexOf(toStage as any);
    let reason: string | null = null;
    if (nextIdx < currentIdx) {
      const r = await ask({ title: 'Why does this project go back a stage?', label: 'Write the reason', ok: 'Move back' });
      if (r === null) return;
      reason = r.trim() || 'Moved back';
    }
    const res = await run('project.move', {
      id: p.id,
      version: Number(p.version),
      to: toStage,
      ...(reason ? { reason } : {}),
    });
    if (res.ok) {
      show(`${p.business} moved to ${toStage}`);
      await refresh();
    } else if (res.code === 'WAIT' && isOwner) {
      const why = await ask({ title: 'This project has to wait', hint: `${res.text}. You can still move it. Your reason is kept in the history.`, label: 'Why move it now?', ok: 'Move anyway' });
      if (why && why.trim()) {
        const res2 = await run('project.move', {
          id: p.id,
          version: Number(p.version),
          to: toStage,
          reason: why.trim(),
        });
        if (res2.ok) {
          show(`${p.business} moved to ${toStage}`);
          await refresh();
        }
      }
    }
  }

  async function addProject(e: React.FormEvent) {
    e.preventDefault();
    if (!clientId || !name.trim()) return;
    const res = await run('project.add', {
      client_id: clientId,
      name: name.trim(),
      lead_id: leadId || null,
      launch_on: launchOn || null,
      service: (service || null) as any,
    });
    if (res.ok) {
      setAddOpen(false);
      setName('');
      show('Project added');
      await refresh();
    }
  }

  return (
    <div className="lp">
      <ErrorBanner error={error || loadErr} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>Projects</h1>
          <p className="mu sm n">{rows.length} projects</p>
        </div>
        {isOwner ? (
          <button
            type="button"
            className="btn bk"
            onClick={() => setAddOpen(true)}
          >
            + New project
          </button>
        ) : null}
      </div>

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <ProjectsTabs />
        <div className="fx">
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
          <SearchBox label="Search projects" placeholder="Search client or project..." value={q} onChange={setQ} />
        </div>
      </div>

      {loading && rows.length === 0 ? (
        <Loading rows={5} />
      ) : rows.length === 0 ? (
        <div className="card">
          <Empty title="No projects in this view" />
        </div>
      ) : isBoard ? (
        <div className="lp-list">
          <div className="tabs m" style={{ marginBottom: 12 }}>
            {PROJECT_STAGES.slice(0, 6).map((st) => (
              <button
                key={st}
                type="button"
                className={`tab${mobileStage === st ? ' on' : ''}`}
                onClick={() => setMobileStage(st)}
              >
                {st}
              </button>
            ))}
          </div>

          <div
            className="scr"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(6, minmax(220px, 1fr))',
              gap: 10,
              alignItems: 'start',
            }}
          >
            {PROJECT_STAGES.slice(0, 6).map((st) => {
              const colRows = rows.filter((r) => r.stage === st);
              return (
                <section
                  key={st}
                  className={`card${mobileStage !== st ? ' d' : ''}`}
                  style={{ padding: 10 }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    const p = rows.find((r) => r.id === dragId);
                    setDragId(null);
                    if (p) void moveProject(p, st);
                  }}
                >
                  <div className="fx sb" style={{ marginBottom: 8, padding: '0 4px' }}>
                    <h2>{st}</h2>
                    <span className="mu sm n">{colRows.length}</span>
                  </div>
                  <div className="col" style={{ gap: 8 }}>
                    {colRows.map((p) => (
                      <div
                        key={p.id}
                        draggable
                        onDragStart={() => setDragId(p.id)}
                        className="card wht"
                        style={{
                          padding: 14,
                          opacity: p.paused ? 0.68 : 1,
                          position: 'relative',
                        }}
                      >
                        <Link
                          href={`${BASE}/projects/${p.id}/`}
                          style={{ fontWeight: 600, display: 'block', marginBottom: 2 }}
                        >
                          {p.business}
                        </Link>
                        <p className="mu sm" style={{ marginBottom: 8 }}>
                          {p.name}
                        </p>
                        <div className="fx sb">
                          <Stage value={p.status} />
                          <button
                            type="button"
                            className="btn"
                            style={{ minHeight: 32, padding: '0 12px', fontSize: 13, background: '#EAEBEC' }}
                            onClick={() =>
                              setMoveId((v) => (v === p.id ? null : p.id))
                            }
                          >
                            Move
                          </button>
                        </div>
                        {moveId === p.id ? (
                          <div className="pop" style={{ width: 150 }}>
                            {PROJECT_STAGES.map((target) => (
                              <button
                                key={target}
                                type="button"
                                role="menuitem"
                                className="pop-item"
                                onClick={() => void moveProject(p, target)}
                              >
                                <span>{target}</span>
                              </button>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      ) : (
        <section className="card lp-list" style={{ padding: 0 }}>
          <Table
            rowKey={(r) => r.id}
            rows={rows}
            onRowClick={(r) => router.push(`${BASE}/projects/${r.id}/`)}
            columns={[
              {
                key: 'business',
                label: 'Project',
                render: (r) => (
                  <div className="fx nw" style={{ gap: 9, opacity: r.paused ? 0.65 : 1 }}>
                    <Avatar name={r.business} />
                    <div>
                      <p style={{ fontWeight: 600 }}>{r.business}</p>
                      <p className="mu sm">
                        {r.paused && r.pause_reason ? r.pause_reason : r.name}
                      </p>
                    </div>
                  </div>
                ),
              },
              {
                key: 'stage',
                label: 'Stage',
                render: (r) => <Stage value={r.stage} />,
              },
              {
                key: 'status',
                label: 'Status',
                render: (r) => <Stage value={r.status} />,
              },
              {
                key: 'payment',
                label: 'Payment',
                hideOnMobile: true,
                render: (r) => <Stage value={r.payment} />,
              },
              {
                key: 'launch',
                label: 'Launch',
                hideOnMobile: true,
                align: 'right',
                render: (r) =>
                  r.launch_on ? <Day value={r.launch_on} /> : <span className="mu">—</span>,
              },
            ]}
          />
        </section>
      )}

      <Drawer
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="New project"
        footer={
          <>
            <button type="button" className="btn" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button
              type="submit"
              form="c2-new-project-form"
              className="btn bk"
              disabled={saving || !clientId || !name.trim()}
            >
              {saving ? 'Saving...' : 'Create project'}
            </button>
          </>
        }
      >
        <form id="c2-new-project-form" onSubmit={addProject} className="col" style={{ gap: 12 }}>
          <div className="fld">
            <label htmlFor="np-client">Client</label>
            <Select
              id="np-client"
              className="sel"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.business}
                </option>
              ))}
            </Select>
          </div>
          <div className="fld"><label htmlFor="np-svc">Service</label><Select id="np-svc" value={service} onChange={(e) => { if (!name || name === service) setName(e.target.value); setService(e.target.value); }}>{['Shopify store', 'Website', 'Web & mobile apps', 'Meta Ads', 'Automations'].map((x) => <option key={x} value={x}>{x}</option>)}<option value="">Something else</option></Select><p className="mu sm">{service ? 'The content list, launch list and first tasks of this service are added for you.' : 'You add the lists and tasks yourself.'}</p></div>
          <div className="fld">
            <label htmlFor="np-name">Work</label>
            <input
              id="np-name"
              className="inp"
              required
              placeholder="e.g. Shopify store"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="fld">
            <label htmlFor="np-lead">Project lead</label>
            <Select
              id="np-lead"
              className="sel"
              value={leadId}
              onChange={(e) => setLeadId(e.target.value)}
            >
              <option value="">Unassigned</option>
              {team.filter((m) => (m.roles ?? []).some((x: string) => x === 'project_lead' || x === 'super_admin')).map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="fld">
            <label htmlFor="np-launch">Launch date</label>
            <input
              id="np-launch"
              type="date"
              className="inp"
              value={launchOn}
              onChange={(e) => setLaunchOn(e.target.value)}
            />
          </div>
        </form>
      </Drawer>
    </div>
  );
}
