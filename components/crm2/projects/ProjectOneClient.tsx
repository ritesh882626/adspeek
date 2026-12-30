'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BASE } from '@/lib/crm2/env';
import { PROJECT_STAGES, TASK_STATUS, CHECK_STATUS } from '../constants';
import { useCrm2Me } from '../Frame';
import { historyText } from '../HistoryText';
import { SendEmail } from '../mail/SendEmail';
import { MeetingsBox } from '../meetings/MeetingsBox';
import { EditTask } from './EditTask';
import {
  Day,
  Empty,
  ErrorBanner,
  Select,
  Stage,
  formatMoney,
  useAsk,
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
  const money: any[] | null = data?.money ? [...data.money].sort((a, b) => place(a) - place(b)) : null;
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
  const [name, setName] = useState<string>(project.name || '');
  const [launchOn, setLaunchOn] = useState(String(project.launch_on || '').slice(0, 10));
  const [waitingFor, setWaitingFor] = useState(project.waiting_for || 'Us');
  const [driveUrl, setDriveUrl] = useState(project.drive_url || '');
  const [fridayNote, setFridayNote] = useState(project.friday_note || '');

  const [write, setWrite] = useState<string | null>(null);
  const [task, setTask] = useState<any>(null);
  const [preview, setPreview] = useState(project.preview_url || '');
  // When a move or an answer changes these on the server, the boxes follow, so saving never puts the old value back.
  useEffect(() => { setWaitingFor(project.waiting_for || 'Us'); }, [project.waiting_for]);
  useEffect(() => { setLaunchOn(String(project.launch_on || '').slice(0, 10)); }, [project.launch_on]);
  const leads = allTeam.filter((m) => m.id === project.lead_id || (m.roles ?? []).some((x: string) => x === 'project_lead' || x === 'super_admin'));
  const over = project.stage === 'Cancelled' || project.stage === 'Closed';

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
        ...(launchOn !== String(project.launch_on || '').slice(0, 10) ? { launch_on: launchOn || null } : {}),
        ...(waitingFor !== project.waiting_for ? { waiting_for: waitingFor as any } : {}),
        ...(driveUrl.trim() !== (project.drive_url || '') ? { drive_url: driveUrl.trim() || null } : {}),
        ...(fridayNote.trim() !== (project.friday_note || '') ? { friday_note: fridayNote.trim() || null } : {}),
        ...(name.trim() && name.trim() !== project.name ? { name: name.trim() } : {}),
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

  async function designAnswer(d: any, ok: boolean) {
    const comment = ok ? null : await ask({ title: 'What should change?', hint: 'Write what the client told you. It counts as one round of changes.', type: 'long', label: 'Changes', ok: 'Save' });
    if (!ok && comment === null) return;
    const res = await run('design.answer', { id: d.id, ok, comment });
    if (res.ok) { show(ok ? 'Design approved' : 'Changes saved'); await refresh(); }
  }

  async function workAnswer(ok: boolean) {
    const comment = ok ? null : await ask({ title: 'What should change?', hint: 'It becomes a task in this project.', type: 'long', label: 'Changes', ok: 'Save' });
    if (!ok && comment === null) return;
    const res = await run('project.answer', { id: project.id, ok, comment });
    if (res.ok) { show(ok ? 'Saved. You can move it to Launch' : 'Saved as a task'); await refresh(); }
  }

  async function savePreview() {
    const res = await run('project.edit', { id: project.id, version: Number(project.version), set: { preview_url: preview.trim() || null } });
    if (res.ok) { show('Preview link saved. The client sees it on their page'); await refresh(); }
  }

  async function cancelProject() {
    const why = await ask({ title: 'Cancel this project?', hint: 'Payments that are not paid yet are cancelled too. You can bring it back later.', label: 'Why?', ok: 'Cancel project' });
    if (!why) return;
    const res = await run('project.cancel', { id: project.id, reason: why });
    if (res.ok) { show('Project cancelled'); await refresh(); }
  }

  async function restoreProject() {
    const res = await run('project.restore', { id: project.id });
    if (res.ok) { show('Project is back, with its open payments'); await refresh(); }
  }

  async function member(id: string, on: boolean) {
    const res = await run('member.join', { project_id: project.id, member_id: id, on });
    if (res.ok) await refresh();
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
            <h1>{project.client_id && me.access.clients.see !== 'none' ? <Link href={`${BASE}/clients/${project.client_id}/`}>{project.business}</Link> : project.business}</h1>
            <Stage value={project.stage} />
            <Stage value={project.status} />
          </div>
          <p className="mu sm">
            {project.name}
            {project.service && project.service !== project.name ? ` · ${project.service}` : ''}
            {project.quote_id && me.access.quotes.see !== 'none' ? <> · <Link href={`${BASE}/quotes/${project.quote_id}/`} style={{ fontWeight: 600 }}>Open the quote</Link></> : null}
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
              {client?.id ? <button type="button" className="btn" onClick={() => setWrite('')}>Write to client</button> : null}
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="btn bk"
                  disabled={project.paused || project.stage === 'Cancelled'}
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

      {project.stage === 'Cancelled' ? (
        <div className="card fx sb" style={{ background: '#FBDDDD', marginBottom: 12, padding: '11px 14px' }}><span><strong>This project is cancelled.</strong> {project.pause_reason}</span>{isOwner ? <button type="button" className="btn" disabled={saving} onClick={() => void restoreProject()}>Bring it back</button> : null}</div>
      ) : project.paused ? (
        <div className="card fx sb" style={{ background: '#FFE9BF', marginBottom: 12, padding: '11px 14px' }}><span><strong>Paused.</strong> {project.pause_reason}</span>{isLeadOrOwner ? <button type="button" className="btn" disabled={saving} onClick={togglePause}>Start again</button> : null}</div>
      ) : null}

      {project.stage === 'Approve' ? (
        <section className="card col" style={{ gap: 10, marginBottom: 12 }}>
          <div className="fx sb"><h2>The client checks the finished work</h2><Stage value={project.store_ok_at ? 'Client said yes' : 'Waiting for the client'} tone={project.store_ok_at ? 'good' : 'wait'} /></div>
          {project.store_ok_at ? <p className="mu">{project.store_ok_by}, <Day value={project.store_ok_at} variant="full" />. You can move it to Launch.</p> : (
            <>
              <p className="mu">They got an email and see a yes button on their page. If they told you by phone or WhatsApp, write it down here.</p>
              {isLeadOrOwner ? <div className="fx nw" style={{ gap: 6 }}><input className="inp grow" style={{ minWidth: 0 }} aria-label="Preview link" placeholder="https:// link where they can see it" value={preview} onChange={(e) => setPreview(e.target.value)} /><button type="button" className="btn" disabled={saving || preview === (project.preview_url || '')} onClick={() => void savePreview()}>Save link</button></div> : null}
              {isLeadOrOwner ? <div className="fx" style={{ gap: 6 }}><button type="button" className="btn bk" disabled={saving} onClick={() => void workAnswer(true)}>They said yes</button><button type="button" className="btn" disabled={saving} onClick={() => void workAnswer(false)}>They want changes</button></div> : null}
            </>
          )}
        </section>
      ) : null}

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
                    <option value="">Nobody yet</option>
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
                      <button type="button" className="lnk" onClick={() => setTask(t)}>{t.title}</button>
                      {t.status === 'Stuck' && t.note ? <p className="sm" style={{ color: '#8A1C10' }}>Stuck: {t.note}</p> : t.details ? <p className="mu sm" style={{ overflowWrap: 'anywhere' }}>{t.details.slice(0, 140)}</p> : null}
                      <p className="mu sm">
                        {t.assignee || 'Nobody yet'}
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
                      <p className="mu sm">Sent <Day value={d.sent_at} variant="long" />{d.decided_by ? <> · {d.decided_by}</> : null}</p>
                      {isLeadOrOwner && d.status === 'Waiting' ? <div className="fx" style={{ gap: 6, marginTop: 7 }}><button type="button" className="btn" disabled={saving} onClick={() => void designAnswer(d, true)}>Client said yes</button><button type="button" className="btn" disabled={saving} onClick={() => void designAnswer(d, false)}>Client wants changes</button></div> : null}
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
                      {a.reply ? <p className="mu sm">Our answer: {a.reply}</p> : null}
                      {isLeadOrOwner && ['Included', 'Agreed'].includes(a.status) ? <div style={{ marginTop: 8 }}><button type="button" className="btn" disabled={saving} onClick={() => void updateAsk(a, 'Done')}>Mark as done</button></div> : null}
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
                    <p className="sm">{historyText(h)}</p>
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
            <div className="fx sb" style={{ marginBottom: 8 }}><h2>Payments</h2>{money && me.access.money.edit !== 'none' && project.client_id ? <Link href={`${BASE}/payments/?record=1&client=${project.client_id}`} className="btn slim">Record a payment</Link> : null}</div>
            {gates.length === 0 && !money ? (
              <p className="mu sm">No payments in this project.</p>
            ) : money ? (
              money.map((d) => (
                <div key={d.id} className="li">
                  <div className="grow">
                    <p style={{ fontWeight: 500 }}>{d.name}</p>
                    <p className="mu sm">{formatMoney(d.amount)}{d.due_on ? <> · <Day value={d.due_on} /></> : d.gate === 'Build' ? ' · when the design is approved' : d.gate === 'Support' ? ' · before launch' : ''}</p>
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
                      {g.due_on ? <Day value={g.due_on} variant="long" /> : g.gate === 'Build' ? 'When the design is approved' : g.gate === 'Support' ? 'Before launch' : 'No date yet'}
                    </p>
                  </div>
                  <Stage value={g.is_paid ? 'Paid' : 'Not paid'} />
                </div>
              ))
            )}
          </section>

          {client?.id ? <MeetingsBox rows={data?.meetings ?? []} about={{ client_id: client.id, project_id: project.id, name: project.business, email: client.email }} can={isLeadOrOwner} onChanged={refresh} /> : null}

          {isLeadOrOwner ? (
            <form onSubmit={saveSettings} className="card col" style={{ gap: 10 }}>
              <div className="fx sb">
                <h2>Project settings</h2>
                <button
                  type="button"
                  className="btn"
                  disabled={saving || over}
                  onClick={togglePause}
                >
                  {project.paused ? 'Start again' : 'Pause'}
                </button>
              </div>

              <div className="fld"><label htmlFor="ps-name">Work</label><input id="ps-name" className="inp" value={name} onChange={(e) => setName(e.target.value)} /></div>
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
                <label htmlFor="ps-drv">Drive folder (the client sees it too)</label>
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
                {leads.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </Select>
              <div className="fx" style={{ gap: 6 }}>{members.map((m) => <span key={m.id} className="chip" style={{ gap: 6 }}>{m.name}<button type="button" className="chx" aria-label={`Remove ${m.name}`} onClick={() => void member(m.id, false)}>×</button></span>)}</div>
              <Select aria-label="Add a person to this project" value="" onChange={(e) => e.target.value && void member(e.target.value, true)}><option value="">+ Add a person</option>{allTeam.filter((m) => !members.some((x) => x.id === m.id)).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</Select>
            </section>
          ) : null}

          {client ? (
            <section className="card">
              <h2 style={{ marginBottom: 6 }}>Client</h2>
              <p style={{ fontWeight: 600 }}>{me.access.clients.see !== 'none' ? <Link href={`${BASE}/clients/${client.id}/`}>{client.business}</Link> : client.business}</p>
              <p className="mu sm">{[client.person, client.phone, client.email].filter(Boolean).join(' · ')}</p>
            </section>
          ) : null}
        </div>
      </div>

      {isOwner && !over ? <p style={{ marginTop: 14 }}><button type="button" className="btn" disabled={saving} onClick={() => void cancelProject()}>Cancel this project</button></p> : null}

      <EditTask task={task} team={allTeam} canDelete={isLeadOrOwner} canDone={isLeadOrOwner} onClose={() => setTask(null)} onSaved={refresh} />
      <SendEmail to={write !== null && client?.id ? { client: client.id, start: write } : null} onClose={() => setWrite(null)} onSent={refresh} />
    </div>
  );
}
