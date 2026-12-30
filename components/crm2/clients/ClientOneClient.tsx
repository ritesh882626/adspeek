'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BASE } from '@/lib/crm2/env';
import { useCrm2Me } from '../Frame';
import { historyText } from '../HistoryText';
import { SendEmail } from '../mail/SendEmail';
import { MeetingsBox } from '../meetings/MeetingsBox';
import { OlderClientDrawer } from './OlderClientDrawer';
import {
  Day,
  Empty,
  ErrorBanner,
  Select,
  Stage,
  formatMoney,
  useList,
  useSave,
  useToast,
} from '../ui';

export default function ClientOneClient({
  id,
  initial,
}: {
  id: string;
  initial: any;
}) {
  const { me } = useCrm2Me();
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  const { data, refresh } = useList<any>('clients.one', { id }, initial);

  const client = data?.client ?? initial?.client;
  const projects: any[] = data?.projects ?? [];
  const dues: any[] = data?.dues ?? [];
  const receipts: any[] = data?.receipts ?? [];
  const quotes: any[] = data?.quotes ?? [];
  const logins: any[] = data?.logins ?? [];
  const story: any[] = data?.story ?? [];
  const meetings: any[] = data?.meetings ?? [];
  const history: any[] = data?.history ?? [];

  const canMoney = me.access.money.see !== 'none';
  const canEditMoney = me.access.money.edit !== 'none';
  const canQuotes = me.access.quotes.see !== 'none';
  const canEditClient = me.access.clients.edit !== 'none';

  const [tab, setTab] = useState<'projects' | 'payments' | 'quotes' | 'story' | 'history'>('projects');
  const [editing, setEditing] = useState(false);
  const [oldOpen, setOldOpen] = useState(false);
  const [write, setWrite] = useState<string | null>(null);
  const canWrite = me.roles.some((r) => ['super_admin', 'accounts', 'sales', 'project_lead'].includes(r));
  const phone = String(client.phone || '').replace(/\D/g, '');
  const [form, setForm] = useState({
    business: client.business || '',
    person: client.person || '',
    email: client.email || '',
    phone: client.phone || '',
    city: client.city || '',
    state: client.state || '',
    address: client.address || '',
    gstin: client.gstin || '',
    status: client.status || 'Active',
    drive_url: client.drive_url || '',
  });

  const [noteBody, setNoteBody] = useState('');
  const [loginName, setLoginName] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginMain, setLoginMain] = useState(false);

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    const res = await run('client.edit', {
      id: client.id,
      version: Number(client.version),
      set: {
        business: form.business.trim(),
        person: form.person.trim(),
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        city: form.city.trim() || null,
        state: form.state.trim() || null,
        address: form.address.trim() || null,
        gstin: form.gstin.trim() || null,
        status: form.status,
        drive_url: form.drive_url.trim() || null,
      },
    });
    if (res.ok) {
      setEditing(false);
      show('Client saved');
      await refresh();
    }
  }

  async function addLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!loginName.trim() || !loginEmail.trim()) return;
    const res = await run('clientLogin.add', {
      client_id: client.id,
      name: loginName.trim(),
      email: loginEmail.trim(),
      main_approver: loginMain,
    });
    if (res.ok) {
      setLoginName('');
      setLoginEmail('');
      setLoginMain(false);
      show('Login added');
      await refresh();
    }
  }

  async function toggleLogin(u: any) {
    const res = await run('clientLogin.edit', {
      id: u.id,
      version: Number(u.version),
      set: {
        status: u.status === 'Active' ? 'Off' : 'Active',
      },
    });
    if (res.ok) {
      show(u.status === 'Active' ? 'Login turned off' : 'Login turned on');
      await refresh();
    }
  }

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteBody.trim()) return;
    const res = await run('note.add', {
      client_id: client.id,
      kind: 'Note',
      body: noteBody.trim(),
    });
    if (res.ok) {
      setNoteBody('');
      show('Note added');
      await refresh();
    }
  }

  return (
    <div>
      <ErrorBanner error={error} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <Link href={`${BASE}/clients/`} className="mu sm">
            ← Clients
          </Link>
          <div className="fx" style={{ gap: 10, marginTop: 4 }}>
            <h1>{client.business}</h1>
            <Stage value={client.status} />
          </div>
          <p className="mu sm">
            {client.code} · {client.person}
            {client.city ? ` · ${client.city}` : ''}
            {data?.person && me.access.leads.see !== 'none' ? <> · <Link href={`${BASE}/leads/people/?person=${data.person.id}`} style={{ fontWeight: 600 }}>Open the lead</Link></> : null}
          </p>
        </div>

        <div className="fx">
          {canWrite ? <button type="button" className="btn" onClick={() => setWrite('')}>Write to client</button> : null}
          {canQuotes && me.access.quotes.edit !== 'none' ? <Link href={`${BASE}/quotes/new/?client=${client.id}`} className="btn">New quote</Link> : null}
          {canEditMoney ? (
            <Link
              href={`${BASE}/payments/?record=1&client=${client.id}`}
              className="btn"
            >
              Record a payment
            </Link>
          ) : null}
          {canEditClient ? (
            <button
              type="button"
              className="btn bk"
              onClick={() => setEditing((v) => !v)}
            >
              {editing ? 'Close edit' : 'Edit client'}
            </button>
          ) : null}
        </div>
      </div>

      {editing ? (
        <form onSubmit={saveEdit} className="card col" style={{ gap: 12, marginBottom: 12 }}>
          <h2>Edit details</h2>
          <div className="a b" style={{ marginBottom: 0 }}>
            <div className="fld">
              <label htmlFor="ce-biz">Business</label>
              <input
                id="ce-biz"
                className="inp"
                required
                value={form.business}
                onChange={(e) => setForm({ ...form, business: e.target.value })}
              />
            </div>
            <div className="fld">
              <label htmlFor="ce-per">Contact person</label>
              <input
                id="ce-per"
                className="inp"
                required
                value={form.person}
                onChange={(e) => setForm({ ...form, person: e.target.value })}
              />
            </div>
            <div className="fld">
              <label htmlFor="ce-em">Email</label>
              <input
                id="ce-em"
                type="email"
                className="inp"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="fld">
              <label htmlFor="ce-ph">Phone</label>
              <input
                id="ce-ph"
                className="inp"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="fld">
              <label htmlFor="ce-city">City</label>
              <input
                id="ce-city"
                className="inp"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div className="fld">
              <label htmlFor="ce-gst">GSTIN</label>
              <input
                id="ce-gst"
                className="inp"
                value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value })}
              />
            </div>
            <div className="fld">
              <label htmlFor="ce-st">Status</label>
              <Select
                id="ce-st"
                className="sel"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Active">Active</option>
                <option value="Paused">Paused</option>
                <option value="Past">Past</option>
              </Select>
            </div>
            <div className="fld">
              <label htmlFor="ce-drv">Drive folder (https://)</label>
              <input
                id="ce-drv"
                className="inp"
                value={form.drive_url}
                onChange={(e) => setForm({ ...form, drive_url: e.target.value })}
              />
            </div>
          </div>
          <div className="fx" style={{ justifyContent: 'flex-end' }}>
            <button type="submit" className="btn bk" disabled={saving}>
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      ) : null}

      <div className="a" style={{ alignItems: 'flex-start' }}>
        <div className="col" style={{ gap: 12 }}>
          <div className="tabs">
            <button
              type="button"
              className={`tab${tab === 'projects' ? ' on' : ''}`}
              onClick={() => setTab('projects')}
            >
              Projects ({projects.length})
            </button>
            {canMoney ? (
              <button
                type="button"
                className={`tab${tab === 'payments' ? ' on' : ''}`}
                onClick={() => setTab('payments')}
              >
                Payments ({dues.length})
              </button>
            ) : null}
            {canQuotes ? (
              <button
                type="button"
                className={`tab${tab === 'quotes' ? ' on' : ''}`}
                onClick={() => setTab('quotes')}
              >
                Quotes ({quotes.length})
              </button>
            ) : null}
            <button type="button" className={`tab${tab === 'story' ? ' on' : ''}`} onClick={() => setTab('story')}>Everything</button>
            <button type="button" className={`tab${tab === 'history' ? ' on' : ''}`} onClick={() => setTab('history')}>Changes</button>
          </div>

          {tab === 'projects' ? (
            <section className="card">
              {canEditMoney ? <div className="fx sb" style={{ marginBottom: 6 }}><span className="mu sm">Work with this client</span><button type="button" className="btn" onClick={() => setOldOpen(true)}>+ Add earlier work</button></div> : null}
              {projects.length === 0 ? (
                <Empty title="No projects yet" />
              ) : (
                projects.map((p) => (
                  <Link
                    key={p.id}
                    href={`${BASE}/projects/${p.id}/`}
                    className="li"
                    style={{ width: '100%' }}
                  >
                    <div className="grow">
                      <p style={{ fontWeight: 600 }}>{p.name}</p>
                      <p className="mu sm">
                        Stage: {p.stage}
                        {p.launch_on ? (
                          <>
                            {' '}
                            · Launch <Day value={p.launch_on} variant="long" />
                          </>
                        ) : null}
                      </p>
                    </div>
                    <Stage value={p.status} />
                  </Link>
                ))
              )}
            </section>
          ) : null}

          {tab === 'payments' && canMoney ? (
            <div className="col" style={{ gap: 12 }}>
              <section className="card">
                <h2 style={{ marginBottom: 8 }}>Payment schedule</h2>
                {dues.length === 0 ? (
                  <p className="mu sm">No payments scheduled.</p>
                ) : (
                  dues.map((d) => (
                    <div key={d.id} className="li">
                      <div className="grow">
                        <p style={{ fontWeight: 600 }}>{d.name}</p>
                        <p className="mu sm">
                          {d.due_on ? <Day value={d.due_on} variant="long" /> : d.gate === 'Build' ? 'When the design is approved' : d.gate === 'Support' ? 'Before launch' : 'No date yet'}
                        </p>
                      </div>
                      <span className="n" style={{ fontWeight: 600 }}>
                        {formatMoney(d.amount)}
                      </span>
                      <Stage value={d.status} />
                    </div>
                  ))
                )}
              </section>

              {receipts.length > 0 ? (
                <section className="card">
                  <h2 style={{ marginBottom: 8 }}>Received</h2>
                  {receipts.map((r) => (
                    <div key={r.id} className="li">
                      <div className="grow">
                        <p style={{ fontWeight: 600 }}>{r.for || 'Payment'}</p>
                        <p className="mu sm">
                          <Day value={r.received_on} variant="long" /> · {r.method}
                        </p>
                      </div>
                      <span className="n" style={{ fontWeight: 600 }}>
                        {formatMoney(r.amount)}
                      </span>
                    </div>
                  ))}
                </section>
              ) : null}
            </div>
          ) : null}

          {tab === 'quotes' && canQuotes ? (
            <section className="card">
              {quotes.length === 0 ? (
                <Empty title="No quotes yet" />
              ) : (
                quotes.map((q) => (
                  <Link
                    key={q.id}
                    href={`${BASE}/quotes/${q.id}/`}
                    className="li"
                    style={{ width: '100%' }}
                  >
                    <div className="grow">
                      <p style={{ fontWeight: 600 }}>{q.number}</p>
                      <p className="mu sm">{q.title}</p>
                    </div>
                    <span className="n" style={{ fontWeight: 600 }}>
                      {formatMoney(q.total)}
                    </span>
                    <Stage value={q.status} />
                  </Link>
                ))
              )}
            </section>
          ) : null}

          {tab === 'story' ? (
            <section className="card col" style={{ gap: 10 }}>
              <form onSubmit={addNote} className="fx" style={{ gap: 8 }}>
                <input
                  className="inp grow"
                  placeholder="Write a note..."
                  value={noteBody}
                  onChange={(e) => setNoteBody(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn bk"
                  disabled={saving || !noteBody.trim()}
                >
                  Save
                </button>
              </form>
              <div>
                {story.map((x, i) => (
                  <div key={i} className={`story ${x.kind}`}>
                    <p style={{ overflowWrap: 'anywhere', whiteSpace: 'pre-line' }}>{x.href ? <Link href={`${BASE}${x.href}/`} style={{ fontWeight: 600 }}>{x.text}</Link> : x.text}</p>
                    <p className="mu sm">{x.kind} · {x.who ? `${x.who} · ` : ''}<Day value={x.at} variant="full" /></p>
                  </div>
                ))}
                {!story.length ? <p className="mu sm">Nothing yet.</p> : null}
              </div>
            </section>
          ) : null}

          {tab === 'history' ? (
            <section className="card">
              {history.length === 0 ? (
                <p className="mu sm">No history yet.</p>
              ) : (
                history.map((h) => (
                  <div key={h.id} className="li">
                    <div className="grow">
                      <p className="sm">{historyText(h)}</p>
                      <p className="mu sm">
                        {h.who || 'System'} · <Day value={h.at} />
                      </p>
                    </div>
                  </div>
                ))
              )}
            </section>
          ) : null}
        </div>

        <div className="col" style={{ gap: 12 }}>
          <section className="card">
            <h2 style={{ marginBottom: 8 }}>Contact</h2>
            <div className="li">
              <span className="mu sm grow">Email</span>
              {client.email ? <a href={`mailto:${client.email}`} style={{ overflowWrap: 'anywhere' }}>{client.email}</a> : <span>—</span>}
            </div>
            <div className="li">
              <span className="mu sm grow">Phone</span>
              {client.phone ? <a href={`https://wa.me/${phone.length === 10 ? `91${phone}` : phone}`} target="_blank" rel="noreferrer" className="n">{client.phone}</a> : <span>—</span>}
            </div>
            <div className="li">
              <span className="mu sm grow">GSTIN</span>
              <span className="n">{client.gstin || '—'}</span>
            </div>
            {client.drive_url ? (
              <div className="li">
                <a
                  href={client.drive_url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn"
                  style={{ width: '100%' }}
                >
                  Open Drive folder
                </a>
              </div>
            ) : null}
          </section>

          <MeetingsBox rows={meetings} about={{ client_id: client.id, name: client.business, email: client.email }} onChanged={refresh} />

          <section className="card">
            <h2 style={{ marginBottom: 8 }}>Client page logins</h2>
            {logins.map((u) => (
              <div key={u.id} className="li">
                <div className="grow">
                  <p style={{ fontWeight: 600 }}>{u.name}</p>
                  <p className="mu sm">{u.email}</p>
                </div>
                {canEditClient ? (
                  <button
                    type="button"
                    className="btn"
                    disabled={saving}
                    onClick={() => toggleLogin(u)}
                  >
                    {u.status === 'Active' ? 'On' : 'Off'}
                  </button>
                ) : (
                  <Stage value={u.status} />
                )}
              </div>
            ))}

            {canEditClient ? (
              <form
                onSubmit={addLogin}
                className="col"
                style={{ gap: 8, marginTop: 10, paddingTop: 10, borderTop: '1px solid #ECEEF1' }}
              >
                <input
                  className="inp"
                  placeholder="Person name"
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                />
                <input
                  type="email"
                  className="inp"
                  placeholder="Email address"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
                <label className="fx sm" style={{ gap: 6 }}>
                  <input
                    type="checkbox"
                    checked={loginMain}
                    onChange={(e) => setLoginMain(e.target.checked)}
                  />
                  <span>Main approver</span>
                </label>
                <button
                  type="submit"
                  className="btn"
                  disabled={saving || !loginName.trim() || !loginEmail.trim()}
                >
                  Add login
                </button>
              </form>
            ) : null}
          </section>
        </div>
      </div>

      <OlderClientDrawer open={oldOpen} onClose={() => setOldOpen(false)} onDone={refresh} client={{ id: client.id, business: client.business }} />
      <SendEmail to={write !== null ? { client: client.id, start: write } : null} onClose={() => setWrite(null)} onSent={refresh} />
    </div>
  );
}
