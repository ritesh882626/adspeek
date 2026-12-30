'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BASE } from '@/lib/crm2/env';
import { PROJECT_STAGES, TASK_STATUS, CHECK_STATUS } from '../constants';
import { useCrm2Me } from '../Frame';
import {
  Day,
  Drawer,
  Empty,
  ErrorBanner,
  Select,
  Stage,
  formatMoney,
  useAsk,
  useDraft,
  useList,
  useSave,
  useToast,
} from '../ui';

export default function ProjectOneClient({
  id,
  initial,
  allTeam,
}: {
  id: string;
  initial: any;
  allTeam: any[];
}) {
  const { me } = useCrm2Me();
  const { show } = useToast();
  const ask = useAsk();
  const { run, saving, error, clearError } = useSave();
  const { data, refresh } = useList<any>('projects.one', { id }, initial);

  const project = data?.project ?? initial?.project;
  const tasks: any[] = data?.tasks ?? [];
  const checklist: any[] = data?.checklist ?? [];
  const designs: any[] = data?.designs ?? [];
  const asks: any[] = data?.asks ?? [];
  const GATE_ORDER = ['Start', 'Build', 'Support'];
  const place = (x: any) => (GATE_ORDER.indexOf(x.gate) + 1) || 9;
  const gates: any[] = [...(data?.gates ?? [])].sort((a, b) => place(a) - place(b));
  const money: any[] | null = data?.money ?? null;
  const client = data?.client;
  const members: any[] = data?.team ?? [];
  const history: any[] = data?.history ?? [];

  const isOwner = me.roles[0] === 'super_admin';
  const isLeadOrOwner = isOwner || me.roles.includes('project_lead');

  const [tab, setTab] = useState<'tasks' | 'content' | 'design' | 'asks' | 'history'>('tasks');
  const [moveOpen, setMoveOpen] = useState(false);

  // Add task inline
  const [tTitle, setTTitle] = useState('');
  const [tWho, setTWho] = useState('');
  const [tDay, setTDay] = useState('');
  const [tLaunch, setTLaunch] = useState(false);

  // Add checklist item
  const [cName, setCName] = useState('');
  const [cStep, setCStep] = useState<'Content' | 'Launch'>('Content');
  const [cOwner, setCOwner] = useState<'Client' | 'Us'>('Client');

  // Send design
  const [dName, setDName] = useState('');
  const [dLink, setDLink] = useState('');

  // Project edit fields
  const [launchOn, setLaunchOn] = useState(project.launch_on || '');
  const [waitingFor, setWaitingFor] = useState(project.waiting_for || 'Us');
  const [driveUrl, setDriveUrl] = useState(project.drive_url || '');
  const [fridayNote, setFridayNote] = useState(project.friday_note || '');

  // Message client drawer
  const [msgOpen, setMsgOpen] = useState(false);
  const [msgSub, setMsgSub, clearMsgSub] = useDraft(`pmsg-sub:${id}`, '');
  const [msgBody, setMsgBody, clearMsgBody] = useDraft(`pmsg-body:${id}`, '');

  const contentItems = checklist.filter((c) => c.step === 'Content');
  const launchItems = checklist.filter((c) => c.step === 'Launch');
  const contentDone = contentItems.filter(
    (c) => c.status === 'Done' || c.status === 'Not needed'
  ).length;

  async function moveTo(stage: (typeof PROJECT_STAGES)[number]) {
    setMoveOpen(false);
    if (stage === project.stage) return;
    const curIdx = PROJECT_STAGES.indexOf(project.stage);
    const nxtIdx = PROJECT_STAGES.indexOf(stage as any);
    let reason: string | null = null;
    if (nxtIdx < curIdx) {
      const r = await ask({ title: 'Why does this project go back a stage?', label: 'Write the reason', ok: 'Move back' });
      if (r === null) return;
      reason = r.trim() || 'Moved back';
    }
    const res = await run('project.move', {
      id: project.id,
      version: Number(project.version),
      to: stage,
      ...(reason ? { reason } : {}),
    });
    if (res.ok) {
      show(`Moved to ${stage}`);
      await refresh();
    } else if (res.code === 'WAIT' && isOwner) {
      const why = await ask({ title: 'This project has to wait', hint: `${res.text}. You can still move it. Your reason is kept in the history.`, label: 'Why move it now?', ok: 'Move anyway' });
      if (why && why.trim()) {
        const res2 = await run('project.move', {
          id: project.id,
          version: Number(project.version),
          to: stage,
          reason: why.trim(),
        });
        if (res2.ok) {
          show(`Moved to ${stage}`);
          await refresh();
        }
      }
    }
  }

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!tTitle.trim()) return;
    const res = await run('task.add', {
      project_id: project.id,
      title: tTitle.trim(),
      assignee_id: tWho || null,
      due_on: tDay || null,
      before_launch: tLaunch,
    });
    if (res.ok) {
      setTTitle('');
      setTDay('');
      setTLaunch(false);
      show('Task added');
      await refresh();
    }
  }

  async function setTaskStatus(t: any, status: (typeof TASK_STATUS)[number]) {
    let note: string | null = null;
    if (status === 'Stuck') {
      const n = await ask({ title: 'What is blocking this task?', label: 'Write what you need', ok: 'Mark as stuck' });
      if (n === null) return;
      note = n.trim() || 'Blocked';
    }
    const res = await run('task.edit', {
      id: t.id,
      version: Number(t.version),
      set: {
        status,
        ...(note ? { note } : {}),
      },
    });
    if (res.ok) {
      show(`Task marked ${status}`);
      await refresh();
    }
  }

  async function addCheck(e: React.FormEvent) {
    e.preventDefault();
    if (!cName.trim()) return;
    const res = await run('check.add', {
      project_id: project.id,
      name: cName.trim(),
      owner: cOwner,
      step: cStep,
    });
    if (res.ok) {
      setCName('');
      show('Item added');
      await refresh();
    }
  }

  async function updateCheck(c: any, status: (typeof CHECK_STATUS)[number]) {
    const res = await run('check.edit', {
      id: c.id,
      version: Number(c.version),
      set: {
        status,
      },
    });
    if (res.ok) {
      await refresh();
    }
  }

  async function sendDesign(e: React.FormEvent) {
    e.preventDefault();
    if (!dName.trim() || !dLink.trim()) return;
    const res = await run('design.send', {
      project_id: project.id,
      name: dName.trim(),
      link: dLink.trim(),
    });
    if (res.ok) {
      setDName('');
      setDLink('');
      show('Design sent to client');
      await refresh();
    }
  }

  async function updateAsk(a: any, status: 'Included' | 'Refused' | 'Done') {
    const res = await run('ask.edit', { id: a.id, status });
    if (res.ok) {
      show(`Updated request`);
      await refresh();
    }
  }

  async function priceAsk(a: any) {
    const p = await ask({ title: 'What is the extra price?', hint: 'In rupees. Write 0 if it is included. The client sees this price and says yes or no.', type: 'money', label: 'Price', ok: 'Send price' });
    if (p === null) return;
    const num = Number(p);
    if (!Number.isFinite(num) || num < 0) return;
    const res = await run('ask.price', { id: a.id, price: num });
    if (res.ok) {
      show('Price sent to client');
      await refresh();
    }
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await run('project.edit', {
      id: project.id,
      version: Number(project.version),
      set: {
        launch_on: launchOn || null,
        waiting_for: waitingFor,
        drive_url: driveUrl.trim() || null,
        friday_note: fridayNote.trim() || null,
      },
    });
    if (res.ok) {
      show('Project saved');
      await refresh();
    }
  }

  async function togglePause() {
    if (!project.paused) {
      const reason = await ask({ title: 'Why pause this project?', label: 'Write the reason', ok: 'Pause project' });
      if (!reason || !reason.trim()) return;
      const res = await run('project.edit', {
      id: project.id,
      version: Number(project.version),
      set: {
        paused: true,
        pause_reason: reason.trim(),
      },
    });
      if (res.ok) {
        show('Project paused');
        await refresh();
      }
    } else {
      const res = await run('project.edit', {
      id: project.id,
      version: Number(project.version),
      set: {
        paused: false,
        pause_reason: null,
      },
    });
      if (res.ok) {
        show('Project resumed');
        await refresh();
      }
    }
  }

  async function sendClientMsg(e: React.FormEvent) {
    e.preventDefault();
    if (!msgSub.trim() || !msgBody.trim()) return;
    const res = await run('project.message', {
      id: project.id,
      subject: msgSub.trim(),
      body: msgBody.trim(),
    });
    if (res.ok) {
      clearMsgSub();
      clearMsgBody();
      setMsgOpen(false);
      show('Message sent');
    }
  }

  return (
    <div>
      <ErrorBanner error={error} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <Link href={`${BASE}/projects/`} className="mu sm">
            ← Projects
          </Link>
          <div className="fx" style={{ gap: 10, marginTop: 4 }}>
            <h1>{project.business}</h1>
            <Stage value={project.stage} />
            <Stage value={project.status} />
          </div>
          <p className="mu sm">
            {project.name}
            {project.lead ? ` · Lead: ${project.lead}` : ''}
            {project.launch_on ? (
              <>
                {' '}
                · Launch <Day value={project.launch_on} variant="long" />
              </>
            ) : null}
          </p>
        </div>

        <div className="fx" style={{ position: 'relative' }}>
          {isLeadOrOwner ? (
            <>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setMsgSub('Your store is ready to check');
                  setMsgBody(
                    'Hi,\n\nYour store preview is ready to check here:\nhttps://'
                  );
                  setMsgOpen(true);
                }}
              >
                Send preview
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setMsgOpen(true)}
              >
                Message client
              </button>
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="btn bk"
                  onClick={() => setMoveOpen((v) => !v)}
                >
                  Move stage
                </button>
                {moveOpen ? (
                  <div className="pop">
                    {PROJECT_STAGES.map((st) => (
                      <button
                        key={st}
                        type="button"
                        role="menuitem"
                        className="pop-item"
                        onClick={() => void moveTo(st)}
                      >
                        <span>{st}</span>
                        {st === project.stage ? <Stage value="Now" tone="good" /> : null}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* Stage line */}
      <div className="card fx" style={{ gap: 8, marginBottom: 12, padding: '10px 14px' }}>
        {PROJECT_STAGES.slice(0, 6).map((st) => {
          const curIdx = PROJECT_STAGES.indexOf(project.stage);
          const idx = PROJECT_STAGES.indexOf(st);
          const tone = idx < curIdx ? 'good' : idx === curIdx ? 'wait' : '';
          return <Stage key={st} value={st} tone={tone} />;
        })}
      </div>

      <div className="a" style={{ alignItems: 'flex-start' }}>
        <div className="col" style={{ gap: 12 }}>
          <div className="tabs">
            <button
              type="button"
              className={`tab${tab === 'tasks' ? ' on' : ''}`}
              onClick={() => setTab('tasks')}
            >
              Tasks ({tasks.length})
            </button>
            <button
              type="button"
              className={`tab${tab === 'content' ? ' on' : ''}`}
              onClick={() => setTab('content')}
            >
              Content & launch ({contentDone}/{contentItems.length})
            </button>
            <button
              type="button"
              className={`tab${tab === 'design' ? ' on' : ''}`}
              onClick={() => setTab('design')}
            >
              Design ({designs.length})
            </button>
            <button
              type="button"
              className={`tab${tab === 'asks' ? ' on' : ''}`}
              onClick={() => setTab('asks')}
            >
              Client asks ({asks.length})
            </button>
            <button
              type="button"
              className={`tab${tab === 'history' ? ' on' : ''}`}
              onClick={() => setTab('history')}
            >
              History
            </button>
          </div>

          {tab === 'tasks' ? (
            <section className="card col" style={{ gap: 10 }}>
              {isLeadOrOwner ? (
                <form onSubmit={addTask} className="fx" style={{ gap: 6 }}>
                  <input
                    className="inp grow"
                    style={{ flex: '1 1 200px', minWidth: 0 }}
                    placeholder="Add a task..."
                    value={tTitle}
                    onChange={(e) => setTTitle(e.target.value)}
                  />
                  <Select
                    className="sel"
                    style={{ width: 130 }}
                    value={tWho}
                    onChange={(e) => setTWho(e.target.value)}
                    aria-label="Task assignee"
                  >
                    <option value="">Anyone</option>
                    {allTeam.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </Select>
                  <input
                    type="date"
                    className="inp"
                    style={{ width: 136 }}
                    value={tDay}
                    onChange={(e) => setTDay(e.target.value)}
                    aria-label="Task due date"
                  />
                  <label className="fx sm" style={{ gap: 4 }}>
                    <input
                      type="checkbox"
                      checked={tLaunch}
                      onChange={(e) => setTLaunch(e.target.checked)}
                    />
                    <span>Before launch</span>
                  </label>
                  <button
                    type="submit"
                    className="btn bk"
                    disabled={saving || !tTitle.trim()}
                  >
                    Add
                  </button>
                </form>
              ) : null}

              {tasks.length === 0 ? (
                <Empty title="No tasks yet" />
              ) : (
                tasks.map((t) => (
                  <div key={t.id} className="li">
                    <div className="grow">
                      <p style={{ fontWeight: 600 }}>{t.title}</p>
                      <p className="mu sm">
                        {t.assignee || 'Unassigned'}
                        {t.due_on ? (
                          <>
                            {' '}
                            · <Day value={t.due_on} />
                          </>
                        ) : null}
                        {t.before_launch ? ' · Before launch' : ''}
                      </p>
                    </div>
                    <Select
                      className="sel"
                      style={{ width: 136, minHeight: 28 }}
                      aria-label={`Status for ${t.title}`}
                      value={t.status}
                      onChange={(e) => void setTaskStatus(t, e.target.value as any)}
                    >
                      <option value="To do">To do</option>
                      <option value="Doing">Doing</option>
                      <option value="Ready to check">Ready to check</option>
                      <option value="Stuck">Stuck</option>
                      {isLeadOrOwner ? <option value="Done">Done</option> : null}
                    </Select>
                  </div>
                ))
              )}
            </section>
          ) : null}

          {tab === 'content' ? (
            <section className="card col" style={{ gap: 12 }}>
              {isLeadOrOwner ? (
                <form onSubmit={addCheck} className="fx" style={{ gap: 6 }}>
                  <input
                    className="inp grow"
                    placeholder="Add checklist item..."
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                  />
                  <Select
                    className="sel"
                    style={{ width: 110 }}
                    value={cStep}
                    onChange={(e) => setCStep(e.target.value as any)}
                  >
                    <option value="Content">Content</option>
                    <option value="Launch">Launch</option>
                  </Select>
                  <Select
                    className="sel"
                    style={{ width: 100 }}
                    value={cOwner}
                    onChange={(e) => setCOwner(e.target.value as any)}
                  >
                    <option value="Client">Client</option>
                    <option value="Us">Us</option>
                  </Select>
                  <button
                    type="submit"
                    className="btn bk"
                    disabled={saving || !cName.trim()}
                  >
                    Add
                  </button>
                </form>
              ) : null}

              <div>
                <h2 style={{ marginBottom: 6 }}>
                  Content ({contentDone} of {contentItems.length} here)
                </h2>
                {contentItems.map((c) => (
                  <div key={c.id} className="li">
                    <div className="grow">
                      <p style={{ fontWeight: 500 }}>{c.name}</p>
                      <p className="mu sm">{c.owner}</p>
                    </div>
                    <Select
                      className="sel"
                      style={{ width: 136, minHeight: 28 }}
                      value={c.status}
                      onChange={(e) => void updateCheck(c, e.target.value as any)}
                    >
                      <option value="Waiting">Waiting</option>
                      <option value="Sent by client">Sent by client</option>
                      <option value="Done">Done</option>
                      <option value="Not needed">Not needed</option>
                    </Select>
                  </div>
                ))}
              </div>

              {launchItems.length > 0 ? (
                <div>
                  <h2 style={{ marginBottom: 6 }}>Launch checklist</h2>
                  {launchItems.map((c) => (
                    <div key={c.id} className="li">
                      <div className="grow">
                        <p style={{ fontWeight: 500 }}>{c.name}</p>
                        <p className="mu sm">{c.owner}</p>
                      </div>
                      <Select
                        className="sel"
                        style={{ width: 136, minHeight: 28 }}
                        value={c.status}
                        onChange={(e) => void updateCheck(c, e.target.value as any)}
                      >
                        <option value="Waiting">Waiting</option>
                        <option value="Sent by client">Sent by client</option>
                        <option value="Done">Done</option>
                        <option value="Not needed">Not needed</option>
                      </Select>
                    </div>
                  ))}
                </div>
              ) : null}
            </section>
          ) : null}

          {tab === 'design' ? (
            <section className="card col" style={{ gap: 12 }}>
              <p className="mu sm">
                {project.design_rounds ?? 0} of {project.design_limit ?? 2} free rounds used
              </p>
              {isLeadOrOwner ? (
                <form onSubmit={sendDesign} className="fx" style={{ gap: 8 }}>
                  <input
                    className="inp"
                    style={{ width: 180 }}
                    placeholder="Screen name (e.g. Homepage)"
                    value={dName}
                    onChange={(e) => setDName(e.target.value)}
                  />
                  <input
                    className="inp grow"
                    placeholder="https:// link to design..."
                    value={dLink}
                    onChange={(e) => setDLink(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="btn bk"
                    disabled={saving || !dName.trim() || !dLink.trim()}
                  >
                    Send design
                  </button>
                </form>
              ) : null}
              {designs.length === 0 ? (
                <Empty title="No designs sent yet" />
              ) : (
                designs.map((d) => (
                  <div key={d.id} className="li">
                    <div className="grow">
                      <a
                        href={d.link}
                        target="_blank"
                        rel="noreferrer"
                        style={{ fontWeight: 600 }}
                      >
                        {d.name} v{d.revision}
                      </a>
                      {d.comment ? <p className="mu sm">“{d.comment}”</p> : null}
                    </div>
                    <Stage value={d.status} />
                  </div>
                ))
              )}
            </section>
          ) : null}

          {tab === 'asks' ? (
            <section className="card">
              {asks.length === 0 ? (
                <Empty title="No client requests yet" />
              ) : (
                asks.map((a) => (
                  <div key={a.id} className="li" style={{ alignItems: 'flex-start' }}>
                    <div className="grow">
                      <p style={{ fontWeight: 600 }}>“{a.body}”</p>
                      <p className="mu sm">
                        {a.asked_by} · <Day value={a.created_at} variant="long" />
                      </p>
                      {isLeadOrOwner && a.status === 'New' ? (
                        <div className="fx" style={{ gap: 6, marginTop: 8 }}>
                          <button
                            type="button"
                            className="btn bk"
                            disabled={saving}
                            onClick={() => void updateAsk(a, 'Included')}
                          >
                            Include
                          </button>
                          {isOwner ? (
                            <button
                              type="button"
                              className="btn"
                              disabled={saving}
                              onClick={() => void priceAsk(a)}
                            >
                              Set price
                            </button>
                          ) : null}
                          <button
                            type="button"
                            className="btn"
                            disabled={saving}
                            onClick={() => void updateAsk(a, 'Refused')}
                          >
                            Refuse
                          </button>
                        </div>
                      ) : null}
                    </div>
                    <Stage value={a.status} />
                  </div>
                ))
              )}
            </section>
          ) : null}

          {tab === 'history' ? (
            <section className="card">
              {history.map((h) => (
                <div key={h.id} className="li">
                  <div className="grow">
                    <p className="sm">{h.action}</p>
                    <p className="mu sm">
                      {h.who || 'System'} · <Day value={h.at} />
                    </p>
                  </div>
                </div>
              ))}
            </section>
          ) : null}
        </div>

        <div className="col" style={{ gap: 12 }}>
          <section className="card">
            <h2 style={{ marginBottom: 8 }}>Payment gates</h2>
            {gates.length === 0 && !money ? (
              <p className="mu sm">No payment gates.</p>
            ) : money ? (
              money.map((d) => (
                <div key={d.id} className="li">
                  <div className="grow">
                    <p style={{ fontWeight: 500 }}>{d.name}</p>
                    <p className="mu sm">{formatMoney(d.amount)}</p>
                  </div>
                  <Stage value={d.status} />
                </div>
              ))
            ) : (
              gates.map((g) => (
                <div key={g.id} className="li">
                  <div className="grow">
                    <p style={{ fontWeight: 500 }}>{g.name}</p>
                    <p className="mu sm">
                      {g.due_on ? <Day value={g.due_on} variant="long" /> : g.gate}
                    </p>
                  </div>
                  <Stage value={g.is_paid ? 'Paid' : 'Not paid'} />
                </div>
              ))
            )}
          </section>

          {isLeadOrOwner ? (
            <form onSubmit={saveSettings} className="card col" style={{ gap: 10 }}>
              <div className="fx sb">
                <h2>Project settings</h2>
                <button
                  type="button"
                  className="btn"
                  disabled={saving}
                  onClick={togglePause}
                >
                  {project.paused ? 'Resume' : 'Pause'}
                </button>
              </div>

              <div className="fld">
                <label htmlFor="ps-launch">Launch date</label>
                <input
                  id="ps-launch"
                  type="date"
                  className="inp"
                  value={launchOn}
                  onChange={(e) => setLaunchOn(e.target.value)}
                />
              </div>
              <div className="fld">
                <label htmlFor="ps-wait">Waiting for</label>
                <Select
                  id="ps-wait"
                  className="sel"
                  value={waitingFor}
                  onChange={(e) => setWaitingFor(e.target.value)}
                >
                  <option value="Us">Us</option>
                  <option value="Client">Client</option>
                  <option value="Nobody">Nobody</option>
                </Select>
              </div>
              <div className="fld">
                <label htmlFor="ps-drv">Drive folder (https://)</label>
                <input
                  id="ps-drv"
                  className="inp"
                  value={driveUrl}
                  onChange={(e) => setDriveUrl(e.target.value)}
                />
              </div>
              <div className="fld">
                <label htmlFor="ps-fri">Friday update note</label>
                <textarea
                  id="ps-fri"
                  className="txa"
                  value={fridayNote}
                  onChange={(e) => setFridayNote(e.target.value)}
                />
              </div>
              <button type="submit" className="btn bk" disabled={saving}>
                Save settings
              </button>
            </form>
          ) : null}

          {isOwner ? (
            <section className="card col" style={{ gap: 8 }}>
              <h2>Team</h2>
              <Select
                className="sel"
                aria-label="Project lead"
                value={project.lead_id || ''}
                onChange={async (e) => {
                  const res = await run('project.lead', {
                    id: project.id,
                    lead_id: e.target.value || null,
                  });
                  if (res.ok) {
                    show('Lead updated');
                    await refresh();
                  }
                }}
              >
                <option value="">No lead</option>
                {allTeam.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </Select>
              {members.length > 0 ? (
                <p className="mu sm">
                  Members: {members.map((m) => m.name).join(', ')}
                </p>
              ) : null}
            </section>
          ) : null}

          {client ? (
            <section className="card">
              <h2 style={{ marginBottom: 6 }}>Client</h2>
              <p style={{ fontWeight: 600 }}>{client.business}</p>
              <p className="mu sm">{client.person}</p>
            </section>
          ) : null}
        </div>
      </div>

      <Drawer
        open={msgOpen}
        onClose={() => setMsgOpen(false)}
        title={`Message ${project.business}`}
        footer={
          <>
            <button type="button" className="btn" onClick={() => setMsgOpen(false)}>
              Cancel
            </button>
            <button
              type="submit"
              form="c2-proj-msg"
              className="btn bk"
              disabled={saving || !msgSub.trim() || !msgBody.trim()}
            >
              Send email
            </button>
          </>
        }
      >
        <form id="c2-proj-msg" onSubmit={sendClientMsg} className="col" style={{ gap: 12 }}>
          <div className="fld">
            <label htmlFor="pm-sub">Subject</label>
            <input
              id="pm-sub"
              className="inp"
              required
              value={msgSub}
              onChange={(e) => setMsgSub(e.target.value)}
            />
          </div>
          <div className="fld">
            <label htmlFor="pm-body">Message</label>
            <textarea
              id="pm-body"
              className="txa"
              style={{ minHeight: 140 }}
              required
              value={msgBody}
              onChange={(e) => setMsgBody(e.target.value)}
            />
          </div>
        </form>
      </Drawer>
    </div>
  );
}
