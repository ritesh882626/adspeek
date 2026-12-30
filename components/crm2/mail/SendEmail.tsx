'use client';

import { useEffect, useMemo, useState } from 'react';
import { Drawer, ErrorBanner, Loading, Select, useDraft, useList, useSave, useToast } from '../ui';

export interface MailTo { person?: string; client?: string; start?: string }

/** One place to write to one lead or one client. Ready texts, names filled in, by email or WhatsApp. */
export function SendEmail({ to, onClose, onSent }: { to: MailTo | null; onClose: () => void; onSent?: () => void }) {
  return to ? <Inner key={to.person || to.client} to={to} onClose={onClose} onSent={onSent} /> : null;
}

function Inner({ to, onClose, onSent }: { to: MailTo; onClose: () => void; onSent?: () => void }) {
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  const { data, loading, error: loadErr } = useList<any>('mail.form', to.client ? { client: to.client } : { person: to.person });
  const id = to.client || to.person;
  const [key, setKey] = useState('');
  const [subject, setSubject, clearSubject] = useDraft(`mail-s:${id}`, '');
  const [body, setBody, clearBody] = useDraft(`mail-b:${id}`, '');
  const who = data?.to;
  const list: any[] = useMemo(() => (data?.templates ?? []).filter((t: any) => t.kind === 'Outreach' || t.kind === 'Client'), [data]);
  const fill = (s: string) =>
    s.replaceAll('[name]', String(who?.name ?? '').split(' ')[0] || 'there').replaceAll('[company]', who?.company || '').replaceAll('[business]', who?.company || '').replaceAll('[link]', data?.link?.v || '');
  const left = Array.from(new Set((subject + body).match(/\[[a-z ]+\]/g) ?? []));
  const phone = String(who?.phone || '').replace(/\D/g, '');
  const wa = phone.length === 10 ? `91${phone}` : phone;

  function pick(k: string) {
    setKey(k);
    const t = list.find((x) => x.key === k);
    if (t) { setSubject(fill(t.subject)); setBody(fill(t.body)); }
  }
  useEffect(() => {
    if (to.start && list.length && !subject && !body) pick(to.start);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list.length]);

  function done(text: string) { clearSubject(); clearBody(); show(text); onSent?.(); onClose(); }
  async function send(e: React.FormEvent) {
    e.preventDefault();
    const r = await run('mail.send', { ...(to.client ? { client_id: to.client } : { person_id: to.person }), subject: subject.trim(), body: body.trim() });
    if (r.ok) done(data?.mode === 'Live' ? 'Email is on its way' : 'Saved. Test mode: it goes to your test email');
  }
  async function whatsapp() {
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(fill(body))}`, '_blank', 'noopener,noreferrer');
    const r = await run('note.add', { ...(to.client ? { client_id: to.client } : { person_id: to.person }), kind: 'WhatsApp', body: fill(body).slice(0, 1500) });
    if (r.ok) done('Opened in WhatsApp and saved in the history');
  }

  return (
    <Drawer
      open
      onClose={onClose}
      title={who ? `Write to ${who.name}` : 'Write a message'}
      subtitle={who ? [who.company, who.email || 'no email yet'].filter(Boolean).join(' · ') : undefined}
      footer={
        <>
          <button type="button" className="btn" disabled={saving || !wa || !body.trim()} onClick={() => void whatsapp()}>Send on WhatsApp</button>
          <button type="submit" form="c2-mail" className="btn bk" disabled={saving || !who?.email || who?.do_not_contact || !subject.trim() || !body.trim() || left.length > 0}>{saving ? 'Sending...' : 'Send email'}</button>
        </>
      }
    >
      <ErrorBanner error={error || loadErr} onDismiss={clearError} />
      {loading && !data ? <Loading rows={4} /> : (
        <form id="c2-mail" onSubmit={send} className="col" style={{ gap: 12 }}>
          {who?.do_not_contact ? <div className="errbar" role="alert"><span>This person asked us not to write.</span></div> : null}
          <div>
            <p className="mu sm" style={{ marginBottom: 6 }}>Ready messages</p>
            <div className="fx" style={{ gap: 6 }}>
              {list.map((t) => <button key={t.key} type="button" className={`tab brd${key === t.key ? ' on' : ''}`} aria-pressed={key === t.key} onClick={() => pick(t.key)}>{t.name}</button>)}
            </div>
          </div>
          <div className="fld"><label htmlFor="ml-s">Subject</label><input id="ml-s" className="inp" value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
          <div className="fld"><label htmlFor="ml-b">Message</label><textarea id="ml-b" className="txa" style={{ minHeight: 230 }} value={body} onChange={(e) => setBody(e.target.value)} /></div>
          {left.length ? <p className="sm" style={{ color: '#8A1C10', fontWeight: 600 }}>Replace {left.join(', ')} before you send.</p> : null}
          <p className="mu sm">It is saved in the history of this {to.client ? 'client' : 'lead'}. Change these texts, or add your own, in Settings, Emails.</p>
        </form>
      )}
    </Drawer>
  );
}
