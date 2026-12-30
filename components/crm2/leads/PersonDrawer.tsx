'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BASE } from '@/lib/crm2/env';
import { SOURCES, STAGES } from '../constants';
import { formatDay } from '../ui/Day';
import { useCrm2Me } from '../Frame';
import { SendEmail } from '../mail/SendEmail';
import { MeetingsBox } from '../meetings/MeetingsBox';
import { EditPerson } from './EditPerson';
import { LastContact, LogDrawer, NextContact, useLead } from './FollowUp';
import {
  Day,
  Drawer,
  ErrorBanner,
  Loading,
  Select,
  Stage,
  formatMoney,
  useDraft,
  useList,
  useSave,
  useToast,
} from '../ui';

const say = (x: unknown) => (x === null || x === undefined || x === '' ? 'empty' : x === true ? 'yes' : x === false ? 'no' : /^\d{4}-\d\d-\d\d$/.test(String(x)) ? formatDay(String(x), 'full') : String(x));
function formatHistory(h: any): string {
  const ch = h.changes;
  if (!ch || typeof ch !== 'object') return `${h.action || 'Updated'}`;
  const parts: string[] = [];
  for (const [k, v] of Object.entries(ch)) {
    if (Array.isArray(v) || (v && typeof v === 'object' && ('from' in v || 'to' in v))) {
      if (['company_id', 'owner_id', 'upload_id'].includes(k)) { parts.push(k === 'owner_id' ? 'Given to someone else' : 'Company changed'); continue; }
      const val = (Array.isArray(v) ? { from: v[0], to: v[1] } : v) as { from?: unknown; to?: unknown };
      const label = k.replace(/_/g, ' ');
      parts.push(
        `${label[0].toUpperCase()}${label.slice(1)} changed from ${say(val.from)} to ${say(val.to)}`
      );
    }
  }
  return parts.length > 0 ? parts.join(' · ') : h.action || 'Updated';
}

export function PersonDrawer({
  personId,
  onClose,
  onChanged,
}: {
  personId: string | null;
  onClose: () => void;
  onChanged: () => void;
}) {
  const { me } = useCrm2Me();
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  const { data, loading, error: loadErr, refresh } = useList<any>(
    'leads.person',
    personId ? { id: personId } : undefined,
    personId ? undefined : null
  );

  const [editField, setEditField] = useState<string | null>(null);
  const [draftVal, setDraftVal] = useState<string>('');
  const [noteKind, setNoteKind] = useState<'Note' | 'Call' | 'Email' | 'WhatsApp' | 'Meeting'>('Note');
  const [noteBody, setNoteBody, clearNoteDraft] = useDraft<string>(
    `note:${personId || 'none'}`,
    ''
  );

  useEffect(() => {
    setEditField(null);
    clearError();
  }, [personId, clearError]);

  const lead = useLead(async () => { await refresh(); onChanged(); });
  const [logHow, setLogHow] = useState<'Call' | 'WhatsApp' | null>(null);
  const person = data?.person?.id === personId ? data?.person : undefined;
  const notes: any[] = data?.notes ?? [];
  const quotes: any[] = data?.quotes ?? [];
  const history: any[] = data?.history ?? [];

  const [editAll, setEditAll] = useState(false);
  const [write, setWrite] = useState(false);
  const canEdit = me.access.leads.edit !== 'none';
  const canEmail = me.roles[0] !== 'researcher' && me.access.leads.edit !== 'none';
  const canQuote = me.access.quotes.see !== 'none';
  const phoneDigits = person?.phone ? String(person.phone).replace(/[^\d]/g, '') : '';

  async function saveField(field: string, value: unknown) {
    if (!person) return;
    const res = await run('person.edit', {
      id: person.id,
      version: Number(person.version),
      set: {
        [field]: value === '' ? null : value,
      },
    });
    if (res.ok) {
      setEditField(null);
      show('Saved');
      await refresh();
      onChanged();
    }
  }

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (!person || !noteBody.trim()) return;
    const res = await run('note.add', {
      person_id: person.id,
      kind: noteKind,
      body: noteBody.trim(),
    });
    if (res.ok) {
      clearNoteDraft();
      show('Note added');
      await refresh();
      onChanged();
    }
  }

  function renderEditable(
    field: string,
    label: string,
    val: string | null | undefined,
    type: 'text' | 'email' | 'date' | 'select' = 'text',
    options?: readonly string[]
  ) {
    const isEditing = editField === field;
    return (
      <div
        className="li"
        style={{ justifyContent: 'space-between', alignItems: 'center', gap: 12 }}
      >
        <span className="mu sm" style={{ width: 96, flex: 'none' }}>
          {label}
        </span>
        {type === 'select' && options ? (
          <div className="grow"><Select value={val ?? ''} aria-label={label} onChange={(e) => (field === 'stage' ? void lead.stage(person, e.target.value) : void saveField(field, e.target.value))}>
            {options.map((o) => <option key={o} value={o}>{o}</option>)}
          </Select></div>
        ) : isEditing ? (
          (
            <input
              type={type}
              className="inp"
              autoFocus
              value={draftVal}
              onChange={(e) => setDraftVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void saveField(field, draftVal.trim());
                } else if (e.key === 'Escape') {
                  setEditField(null);
                }
              }}
              onBlur={() => {
                if (draftVal.trim() !== (val ?? '')) {
                  void saveField(field, draftVal.trim());
                } else {
                  setEditField(null);
                }
              }}
            />
          )
        ) : (
          <button
            type="button"
            className="grow"
            onClick={() => {
              setEditField(field);
              setDraftVal(val ?? '');
            }}
            style={{
              border: 0,
              background: 'none',
              textAlign: 'left',
              padding: '4px 6px',
              borderRadius: 6,
              cursor: 'pointer',
              color: val ? '#121318' : '#5B606B',
              font: '500 13px var(--font-body, Inter, sans-serif)',
            }}
          >
            {val ? (type === 'date' ? formatDay(val, 'full') : val) : 'Click to add'}
          </button>
        )}
      </div>
    );
  }

  return (
    <>
    <Drawer
      open={!!personId}
      onClose={onClose}
      title={person ? person.name : 'Person'}
      subtitle={person ? [person.job, person.company].filter(Boolean).join(' · ') : undefined}
    >
      <ErrorBanner error={error || lead.error || loadErr} onDismiss={() => { clearError(); lead.clearError(); }} />

      {loading && !person ? (
        <Loading rows={4} />
      ) : person ? (
        <>
          {person.do_not_contact ? (
            <div className="errbar" role="alert">
              <span>Do not contact is on for this person.</span>
            </div>
          ) : null}

          <div className="fx" style={{ gap: 8 }}>
            <Stage value={person.stage} />
            {canEdit ? <button type="button" className="btn lm" onClick={() => setEditAll(true)}>Edit</button> : null}
            {canEmail ? <button type="button" className="btn" disabled={!person.email || person.do_not_contact} onClick={() => setWrite(true)}>{person.email ? 'Email' : 'No email yet'}</button> : null}
            {phoneDigits ? (
              <>
                <a
                  onClick={() => setTimeout(() => setLogHow('WhatsApp'), 400)}
                  href={`https://wa.me/${phoneDigits}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn"
                >
                  WhatsApp
                </a>
                <a href={`tel:${person.phone}`} className="btn" onClick={() => setTimeout(() => setLogHow('Call'), 400)}>
                  Call
                </a>
              </>
            ) : (
              <button type="button" className="btn" disabled>
                No phone yet
              </button>
            )}
            {canQuote ? (
              <Link
                href={`${BASE}/quotes/new/?person=${person.id}`}
                className="btn bk"
              >
                Make a quote
              </Link>
            ) : null}
          </div>

          {data?.client ? <Link href={`${BASE}/clients/${data.client.id}/`} className="card fx sb" style={{ background: '#DDF3E4' }}><span><strong>This lead is a client now.</strong> Projects, payments and papers are on the client page.</span><span className="btn">Open client</span></Link> : null}

          <section className="card fu">
            <div><p className="mu sm">Last contact</p><LastContact p={person} /></div>
            <div><p className="mu sm">{person.stage === 'Lost' ? 'Why lost' : 'Follow up'}</p><NextContact p={person} onSet={(x) => void lead.next(person, x)} onReason={() => void lead.reason(person)} />{person.next_step && person.stage !== 'Lost' ? <p className="mu sm">{person.next_step}</p> : null}</div>
            <button type="button" className="btn bk" onClick={() => setLogHow('Call')}>Log a contact</button>
          </section>

          <section className="card" style={{ padding: '8px 14px' }}>
            {renderEditable('name', 'Name', person.name)}
            {renderEditable('job', 'Job', person.job)}
            {renderEditable('email', 'Email', person.email, 'email')}
            {renderEditable('phone', 'Phone', person.phone)}
            {renderEditable('linkedin', 'LinkedIn', person.linkedin)}
            {renderEditable('stage', 'Stage', person.stage, 'select', STAGES)}
            {renderEditable('source', 'Source', person.source, 'select', SOURCES)}
            {renderEditable('needs', 'Needs', person.needs)}
            {renderEditable('budget', 'Budget', person.budget)}
            {renderEditable('next_step', 'Next step', person.next_step)}
            {person.company_id ? (
              <div className="li" style={{ justifyContent: 'space-between' }}>
                <span className="mu sm" style={{ width: 96 }}>
                  Company
                </span>
                <Link
                  href={`${BASE}/leads/companies/${person.company_id}/`}
                  className="grow"
                  style={{ fontWeight: 600, padding: '4px 6px' }}
                >
                  {person.company}
                </Link>
              </div>
            ) : null}
          </section>

          <MeetingsBox rows={data?.meetings ?? []} about={{ person_id: person.id, name: person.name, email: person.email }} can={canEdit} onChanged={() => { void refresh(); onChanged(); }} />

          <form onSubmit={addNote} className="card col" style={{ gap: 10 }}>
            <div className="fx sb">
              <h2>Write a note</h2>
              <Select
                className="sel"
                style={{ width: 'auto', minHeight: 28 }}
                value={noteKind}
                onChange={(e) => setNoteKind(e.target.value as any)}
                aria-label="Note type"
              >
                <option value="Note">Note</option>
                <option value="Call">Call</option>
                <option value="Email">Email</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Meeting">Meeting</option>
              </Select>
            </div>
            <textarea
              className="txa"
              placeholder="Write what happened..."
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
            />
            <div className="fx sb">
              <span className="mu sm">
                {noteBody ? 'Draft kept until saved' : ''}
              </span>
              <button
                type="submit"
                className="btn bk"
                disabled={saving || !noteBody.trim()}
              >
                Save note
              </button>
            </div>
          </form>

          {quotes.length > 0 ? (
            <section className="card">
              <h2 style={{ marginBottom: 8 }}>Quotes</h2>
              {quotes.map((q) => (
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
              ))}
            </section>
          ) : null}

          <section className="card">
            <h2 style={{ marginBottom: 8 }}>Calls, messages and notes</h2>
            {notes.length === 0 ? (
              <p className="mu sm">Nothing yet. Press Log a contact after your first call.</p>
            ) : (
              notes.map((n) => (
                <div key={n.id} className="li" style={{ alignItems: 'flex-start' }}>
                  <Stage value={n.kind} />
                  <div className="grow">
                    <p>{n.body}</p>
                    <p className="mu sm">
                      {n.who || 'Team'} · <Day value={n.created_at} variant="long" />
                    </p>
                  </div>
                </div>
              ))
            )}
          </section>

          {history.length > 0 ? (
            <section className="card">
              <h2 style={{ marginBottom: 8 }}>History</h2>
              {history.slice(0, 10).map((h) => (
                <div key={h.id} className="li" style={{ alignItems: 'flex-start' }}>
                  <div className="grow">
                    <p className="sm">{formatHistory(h)}</p>
                    <p className="mu sm">
                      {h.who || 'System'} · <Day value={h.at} variant="long" />
                    </p>
                  </div>
                </div>
              ))}
            </section>
          ) : null}
        </>
      ) : null}
    </Drawer>
    <EditPerson person={editAll ? person : null} onClose={() => setEditAll(false)} onSaved={async () => { await refresh(); onChanged(); }} />
    <SendEmail to={write && person ? { person: person.id } : null} onClose={() => setWrite(false)} onSent={() => { void refresh(); onChanged(); }} />
    <LogDrawer person={logHow ? person : null} how={logHow ?? undefined} onClose={() => setLogHow(null)} onSaved={async () => { await refresh(); onChanged(); }} />
    </>
  );
}
