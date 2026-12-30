'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BASE } from '@/lib/crm2/env';
import { SOURCES, STAGES } from '../constants';
import { formatDay } from '../ui/Day';
import { useCrm2Me } from '../Frame';
import {
  Day,
  Drawer,
  ErrorBanner,
  Loading,
  Stage,
  formatMoney,
  useDraft,
  useList,
  useSave,
  useToast,
} from '../ui';

function formatHistory(h: any): string {
  const ch = h.changes;
  if (!ch || typeof ch !== 'object') return `${h.action || 'Updated'}`;
  const parts: string[] = [];
  for (const [k, v] of Object.entries(ch)) {
    if (v && typeof v === 'object' && ('from' in v || 'to' in v)) {
      const val = v as { from?: unknown; to?: unknown };
      const label = k.replace(/_/g, ' ');
      parts.push(
        `${label[0].toUpperCase()}${label.slice(1)} changed from ${val.from ?? 'empty'} to ${val.to ?? 'empty'}`
      );
    }
  }
  return parts.length > 0 ? parts.join(' · ') : h.action || 'Updated';
}

export function PersonDrawer({
  personId,
  onClose,
  onChanged,
  onOpenEmail,
}: {
  personId: string | null;
  onClose: () => void;
  onChanged: () => void;
  onOpenEmail?: (person: any) => void;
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

  const person = data?.person;
  const notes: any[] = data?.notes ?? [];
  const quotes: any[] = data?.quotes ?? [];
  const history: any[] = data?.history ?? [];

  const canEmail = me.roles[0] !== 'researcher' && me.access.leads.edit !== 'none';
  const canQuote = me.access.quotes.see !== 'none';
  const phoneDigits = person?.phone ? String(person.phone).replace(/[^\d]/g, '') : '';

  async function saveField(field: string, value: unknown) {
    if (!person) return;
    const res = await run('person.edit', {
      id: person.id,
      version: Number(person.version),
      [field]: value === '' ? null : value,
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
        {isEditing ? (
          type === 'select' && options ? (
            <select
              className="sel"
              autoFocus
              value={draftVal}
              onChange={(e) => void saveField(field, e.target.value)}
              onBlur={() => setEditField(null)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setEditField(null);
              }}
            >
              {options.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          ) : (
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
    <Drawer
      open={!!personId}
      onClose={onClose}
      title={person ? person.name : 'Person'}
      subtitle={person ? [person.job, person.company].filter(Boolean).join(' · ') : undefined}
    >
      <ErrorBanner error={error || loadErr} onDismiss={clearError} />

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
            {canEmail && onOpenEmail ? (
              <button
                type="button"
                className="btn"
                disabled={!person.email || person.do_not_contact}
                onClick={() => onOpenEmail(person)}
              >
                Email
              </button>
            ) : null}
            {phoneDigits ? (
              <>
                <a
                  href={`https://wa.me/${phoneDigits}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn"
                >
                  WhatsApp
                </a>
                <a href={`tel:${person.phone}`} className="btn">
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
                Send quote
              </Link>
            ) : null}
          </div>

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
            {renderEditable('next_on', 'When', person.next_on, 'date')}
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

          <form onSubmit={addNote} className="card col" style={{ gap: 10 }}>
            <div className="fx sb">
              <h2>Add a note</h2>
              <select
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
              </select>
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
            <h2 style={{ marginBottom: 8 }}>Notes</h2>
            {notes.length === 0 ? (
              <p className="mu sm">No notes yet.</p>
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
  );
}
