'use client';

import { useEffect, useState } from 'react';
import { Drawer, ErrorBanner, SearchBox, Select, localDay, useList, useSave, useToast } from '../ui';

export interface MeetingWith { person_id?: string | null; client_id?: string | null; project_id?: string | null; name?: string; email?: string | null }
const pad = (n: number) => String(n).padStart(2, '0');
export const niceTime = (t: string) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`; };

/** Opens Google Calendar with everything filled in. India time. */
export function calendarLink(m: any) {
  const start = new Date(`${m.day}T${m.time}:00+05:30`); const end = new Date(start.getTime() + Number(m.minutes || 30) * 60000);
  const f = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const q = new URLSearchParams({ action: 'TEMPLATE', text: `${m.title}${m.business || m.person ? `, ${m.business || m.person}` : ''}`, dates: `${f(start)}/${f(end)}`, details: [m.agenda, m.phone && `Phone: ${m.phone}`].filter(Boolean).join('\n'), location: m.link || m.place });
  if (m.email) q.set('add', m.email);
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function MeetingDrawer({ open, onClose, onSaved, meeting, about }: { open: boolean; onClose: () => void; onSaved: () => void; meeting?: any; about?: MeetingWith | null }) {
  return open ? <Inner key={meeting?.id ?? 'new'} onClose={onClose} onSaved={onSaved} meeting={meeting} about={about} /> : null;
}

function Inner({ onClose, onSaved, meeting, about }: { onClose: () => void; onSaved: () => void; meeting?: any; about?: MeetingWith | null }) {
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  const { data: team } = useList<any[]>('team.names');
  const [who, setWho] = useState<MeetingWith | null>(meeting ? { person_id: meeting.person_id, client_id: meeting.client_id, project_id: meeting.project_id, name: meeting.business || meeting.person, email: meeting.email } : about ?? null);
  const [q, setQ] = useState(''); const [find, setFind] = useState('');
  useEffect(() => { const t = setTimeout(() => setFind(q.trim()), 200); return () => clearTimeout(t); }, [q]);
  const { data: found } = useList<any>('meetings.who', { q: find }, who ? { people: [], clients: [] } : undefined);
  const [f, setF] = useState({ title: meeting?.title ?? 'First call', day: meeting?.day ?? localDay(1), time: meeting?.time ?? '11:00', minutes: String(meeting?.minutes ?? 30), place: meeting?.place ?? 'Google Meet', link: meeting?.link ?? '', agenda: meeting?.agenda ?? '', owner_id: meeting?.owner_id ?? '' });
  const [invite, setInvite] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));

  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!who) return;
    const r = await run('meeting.save', { ...(meeting ? { id: meeting.id } : {}), title: f.title.trim(), day: f.day, time: f.time, minutes: Number(f.minutes), place: f.place as any, link: f.link.trim() || null, agenda: f.agenda.trim() || null, owner_id: f.owner_id || null, person_id: who.person_id || null, client_id: who.client_id || null, project_id: who.project_id || null, invite });
    if (r.ok) { show(r.data?.mailed ? 'Meeting saved, the invite is on its way' : 'Meeting saved'); onSaved(); onClose(); }
  }

  return (
    <Drawer open onClose={onClose} title={meeting ? 'Change the meeting' : 'Plan a meeting'} subtitle="Times are India time"
      footer={<><button type="button" className="btn" onClick={onClose}>Cancel</button><button type="submit" form="c2-meet" className="btn bk" disabled={saving || !who || !f.title.trim()}>{saving ? 'Saving...' : 'Save meeting'}</button></>}>
      <ErrorBanner error={error} onDismiss={clearError} />
      <form id="c2-meet" onSubmit={save} className="col" style={{ gap: 12 }}>
        <div className="fld">
          <label>With</label>
          {who ? (
            <div className="fx sb" style={{ background: '#F3F3F2', padding: '12px 16px', borderRadius: 16 }}>
              <div><p style={{ fontWeight: 600 }}>{who.name || 'Chosen'}</p><p className="mu sm">{who.email || 'No email'}</p></div>
              {!meeting && !about ? <button type="button" className="btn" onClick={() => setWho(null)}>Change</button> : null}
            </div>
          ) : (
            <>
              <SearchBox label="Find a lead or client" placeholder="Name, company, phone..." value={q} onChange={setQ} width={320} style={{ width: '100%' }} />
              <div className="card" style={{ padding: 6 }}>
                {[...(found?.clients ?? []).map((c: any) => ({ k: c.id, a: c.business, b: `${c.person} · client`, w: { client_id: c.id, name: c.business, email: c.email } })), ...(found?.people ?? []).map((p: any) => ({ k: p.id, a: p.name, b: p.company || p.email || 'lead', w: { person_id: p.id, name: p.name, email: p.email } }))].map((x) => (
                  <button key={x.k} type="button" className="pop-item" onClick={() => setWho(x.w)}><span style={{ fontWeight: 600 }}>{x.a}</span><span className="mu sm">{x.b}</span></button>
                ))}
                {found && !(found.clients?.length || found.people?.length) ? <p className="mu sm" style={{ padding: 8 }}>Nobody found. Add the lead first.</p> : null}
              </div>
            </>
          )}
        </div>
        <div className="fld"><label htmlFor="mt-t">What is it about</label><input id="mt-t" className="inp" value={f.title} onChange={set('title')} />
          <div className="fx" style={{ gap: 6 }}>{['First call', 'Show the quote', 'Design review', 'Weekly call', 'Handover'].map((t) => <button key={t} type="button" className={`tab brd${f.title === t ? ' on' : ''}`} onClick={() => setF((x) => ({ ...x, title: t }))}>{t}</button>)}</div>
        </div>
        <div className="g3">
          <div className="fld"><label htmlFor="mt-d">Day</label><input id="mt-d" type="date" className="inp" required value={f.day} onChange={set('day')} /></div>
          <div className="fld"><label htmlFor="mt-h">Time</label><input id="mt-h" type="time" className="inp" required value={f.time} onChange={set('time')} /></div>
          <div className="fld"><label htmlFor="mt-m">Length</label><Select id="mt-m" value={f.minutes} onChange={set('minutes')}>{['15', '30', '45', '60', '90'].concat(['15', '30', '45', '60', '90'].includes(f.minutes) ? [] : [f.minutes]).map((m) => <option key={m} value={m}>{`${m} min`}</option>)}</Select></div>
        </div>
        <div className="fld"><label htmlFor="mt-p">Where</label><Select id="mt-p" value={f.place} onChange={set('place')}><option value="Google Meet">Google Meet</option><option value="Phone">Phone</option><option value="WhatsApp">WhatsApp</option><option value="In person">In person</option></Select></div>
        {f.place === 'Google Meet' || f.place === 'In person' ? (
          <div className="fld"><label htmlFor="mt-l">{f.place === 'In person' ? 'Address' : 'Meet link'}</label>
            <div className="fx nw" style={{ gap: 6 }}><input id="mt-l" className="inp grow" placeholder={f.place === 'In person' ? 'Office, street, city' : 'https://meet.google.com/...'} value={f.link} onChange={set('link')} />{f.place === 'Google Meet' ? <a className="btn" href="https://meet.google.com/new" target="_blank" rel="noreferrer">New link</a> : null}</div></div>
        ) : null}
        {(team ?? []).length > 1 ? <div className="fld"><label htmlFor="mt-o">Who takes it</label><Select id="mt-o" value={f.owner_id} onChange={set('owner_id')}><option value="">Me</option>{(team ?? []).map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}</Select></div> : null}
        <div className="fld"><label htmlFor="mt-a">What to talk about (only for us)</label><textarea id="mt-a" className="txa" value={f.agenda} onChange={set('agenda')} /></div>
        <label className="fx sm" style={{ gap: 8 }}><input type="checkbox" checked={invite} disabled={!who?.email} onChange={(e) => setInvite(e.target.checked)} /><span>{who && !who.email ? 'No email, so no invite can be sent' : 'Email the invite to them. They also get a reminder on the day'}</span></label>
      </form>
    </Drawer>
  );
}

export function EndMeeting({ meeting, onClose, onSaved }: { meeting: any | null; onClose: () => void; onSaved: (next: 'quote' | null) => void }) {
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  const [status, setStatus] = useState<'Done' | 'Missed' | 'Cancelled'>('Done');
  const [notes, setNotes] = useState(''); const [next, setNext] = useState('');
  useEffect(() => { setStatus('Done'); setNotes(''); setNext(localDay(2)); clearError(); }, [meeting?.id, clearError]);
  async function save(quote: boolean) {
    const r = await run('meeting.end', { id: meeting.id, status, notes: notes.trim() || null, next_on: status === 'Cancelled' ? null : next || null });
    if (r.ok) { show('Saved in the history'); onSaved(quote ? 'quote' : null); onClose(); }
  }
  return (
    <Drawer open={!!meeting} onClose={onClose} title="How did it go?" subtitle={meeting ? `${meeting.title}, ${meeting.business || meeting.person || ''}` : undefined}
      footer={<><button type="button" className="btn" disabled={saving} onClick={() => void save(false)}>Save</button>{meeting?.person_id && status === 'Done' ? <button type="button" className="btn bk" disabled={saving} onClick={() => void save(true)}>Save and make a quote</button> : null}</>}>
      <ErrorBanner error={error} onDismiss={clearError} />
      <div className="fx" style={{ gap: 6 }}>{([['Done', 'We talked'], ['Missed', 'They did not come'], ['Cancelled', 'Cancelled']] as const).map(([k, l]) => <button key={k} type="button" className={`tab brd${status === k ? ' on' : ''}`} aria-pressed={status === k} onClick={() => setStatus(k)}>{l}</button>)}</div>
      <div className="fld"><label htmlFor="em-n">Notes</label><textarea id="em-n" className="txa" style={{ minHeight: 130 }} placeholder="What do they want, what did you promise?" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
      {status !== 'Cancelled' && meeting?.person_id ? <div className="fld"><label htmlFor="em-x">Contact them again on</label><input id="em-x" type="date" className="inp" value={next} onChange={(e) => setNext(e.target.value)} /></div> : null}
    </Drawer>
  );
}
