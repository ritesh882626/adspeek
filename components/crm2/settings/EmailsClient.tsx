'use client';

import { useState } from 'react';
import { ErrorBanner, Select, Stage, useAsk, useList, useSave, useToast } from '../ui';
import { SettingsTabs } from './SettingsTabs';

const GROUPS = [
  { name: 'Leads', kinds: ['Outreach'], about: 'you choose one when you write to a lead' },
  { name: 'Clients', kinds: ['Client'], about: 'you choose one when you write to a client' },
  { name: 'Meetings', kinds: ['Meeting'], about: 'the invite, and the reminder on the day' },
  { name: 'Quotes and papers', kinds: ['Quote', 'Proposal', 'Agreement'], about: 'used when you send a quote' },
  { name: 'Projects', kinds: ['Project', 'Friday update'], about: 'sent when the work moves on' },
  { name: 'Money', kinds: ['Invoice', 'Reminder'], about: 'invoices and payment reminders' },
];
const SWITCH = [
  { key: 'client_mails_on', name: 'Project news to clients', about: 'Welcome, design ready, price for extra work, ready to check, live' },
  { key: 'reminders_on', name: 'Payment reminders', about: '3 days before, on the day, 3 and 7 days late' },
  { key: 'quote_followups_on', name: 'Quote follow-ups', about: '3 days after sending, and 2 days before it ends' },
  { key: 'friday_on', name: 'Friday update', about: 'The Friday note of each running project' },
  { key: 'team_mails_on', name: 'Tasks to the team', about: 'A new task, stuck, ready to check' },
  { key: 'summary_on', name: 'Your day, each morning', about: 'Each person gets meetings, follow-ups, tasks and money to collect' },
];

export default function EmailsClient({ initial }: { initial: any }) {
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  const { data, refresh } = useList<any>('settings.messages', {}, initial);

  const settings: any[] = data?.settings ?? initial?.settings ?? [];
  const templates: any[] = data?.templates ?? initial?.templates ?? [];
  const todayObj = data?.today ?? initial?.today ?? {};
  const todayCount = Number(
    typeof todayObj === 'number' ? todayObj : todayObj?.sent ?? 0
  );
  const failedCount = Number(todayObj?.failed ?? 0);

  const getSetting = (k: string) =>
    settings.find((s) => s.key === k)?.value;

  const mode = String(getSetting('mode') || 'Test');
  const [testEmail, setTestEmail] = useState(String(getSetting('test_email') || ''));
  const [limit, setLimit] = useState(String(getSetting('emails_per_day') || '50'));

  const [selectedKey, setSelectedKey] = useState(templates[0]?.key || '');
  const [own, setOwn] = useState<null | { kind: 'Outreach' | 'Client'; name: string }>(null);
  const activeTpl = own ? null : templates.find((t) => t.key === selectedKey) ?? templates[0];
  const mine = String(activeTpl?.key ?? '').startsWith('my_');
  const [tplSub, setTplSub] = useState(activeTpl?.subject || '');
  const [tplBody, setTplBody] = useState(activeTpl?.body || '');
  const [tplName, setTplName] = useState(activeTpl?.name || '');
  const ask = useAsk();

  function selectTemplate(t: any) {
    setOwn(null);
    setSelectedKey(t.key);
    setTplSub(t.subject || '');
    setTplBody(t.body || '');
    setTplName(t.name || '');
  }

  async function saveSetting(key: string, value: unknown) {
    const res = await run('setting.save', { key, value } as any);
    if (res.ok) {
      show('Saved');
      await refresh();
    }
  }

  async function saveTemplate(e: React.FormEvent) {
    e.preventDefault();
    if (own || mine) {
      const res = await run('template.own', { key: own ? null : activeTpl.key, kind: own?.kind ?? activeTpl.kind, name: (own?.name ?? tplName).trim(), subject: tplSub.trim(), body: tplBody.trim() });
      if (res.ok) { show('Message saved'); setOwn(null); setSelectedKey(res.data.key); await refresh(); }
      return;
    }
    if (!activeTpl) return;
    const res = await run('template.save', { key: activeTpl.key, subject: tplSub.trim(), body: tplBody.trim() });
    if (res.ok) { show('Message saved'); await refresh(); }
  }
  async function removeTemplate() {
    if (!(await ask({ title: `Delete "${activeTpl.name}"?`, type: 'none', ok: 'Delete' }))) return;
    const res = await run('template.remove', { key: activeTpl.key });
    if (res.ok) { show('Message deleted'); selectTemplate(templates[0]); await refresh(); }
  }
  const left = Array.from(new Set((tplSub + tplBody).match(/\[[a-z]+\]/g) ?? []));

  return (
    <div>
      <ErrorBanner error={error} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>Emails & reminders</h1>
          <p className="mu sm">
            From work@adspeek.in · {todayCount} sent today
            {failedCount > 0 ? ` · ${failedCount} failed` : ''}
          </p>
        </div>
        <Stage value={mode} tone={mode === 'Test' ? 'wait' : 'good'} />
      </div>

      <div style={{ marginBottom: 14 }}>
        <SettingsTabs />
      </div>

      {mode === 'Test' ? (
        <div
          className="card"
          style={{ background: '#FFE9BF', marginBottom: 12, padding: '11px 14px' }}
        >
          <strong>Test mode:</strong> every email goes to{' '}
          <span>{getSetting('test_email') || 'the test inbox'}</span>.
          Claude switches Live mode on when everything is checked.
        </div>
      ) : null}

      <div className="a" style={{ alignItems: 'flex-start' }}>
        <section className="card col" style={{ gap: 14 }}>
          <div className="fx sb"><h2>Ready messages</h2><button type="button" className="btn" onClick={() => { setOwn({ kind: 'Outreach', name: '' }); setTplSub(''); setTplBody('Hello [name],\n\n\n\nAdsPeek'); }}>+ Own message</button></div>
          {GROUPS.map((g) => { const list = templates.filter((t) => g.kinds.includes(t.kind)); return list.length ? (
            <div key={g.name}>
              <p className="mu sm" style={{ marginBottom: 6 }}><strong style={{ color: '#121318' }}>{g.name}</strong> · {g.about}</p>
              <div className="fx" style={{ gap: 6 }}>{list.map((t) => <button key={t.key} type="button" className={`tab brd${activeTpl?.key === t.key ? ' on' : ''}`} aria-pressed={activeTpl?.key === t.key} onClick={() => selectTemplate(t)}>{t.name}</button>)}</div>
            </div>
          ) : null; })}

          {activeTpl || own ? (
            <form onSubmit={saveTemplate} className="col" style={{ gap: 10, paddingTop: 12, borderTop: '1px solid #ECEEF1' }}>
              {own || mine ? (
                <div className="g2">
                  <div className="fld"><label htmlFor="em-nm">Name of this message</label><input id="em-nm" className="inp" required value={own ? own.name : tplName} onChange={(e) => (own ? setOwn({ ...own, name: e.target.value }) : setTplName(e.target.value))} /></div>
                  {own ? <div className="fld"><label htmlFor="em-kd">For</label><Select id="em-kd" value={own.kind} onChange={(e) => setOwn({ ...own, kind: e.target.value as any })}><option value="Outreach">Leads</option><option value="Client">Clients</option></Select></div> : null}
                </div>
              ) : <h2>{activeTpl.name}</h2>}
              <div className="fld"><label htmlFor="em-tpl-sub">Subject</label><input id="em-tpl-sub" className="inp" required value={tplSub} onChange={(e) => setTplSub(e.target.value)} /></div>
              <div className="fld"><label htmlFor="em-tpl-body">Message</label><textarea id="em-tpl-body" className="txa" required style={{ minHeight: 210 }} value={tplBody} onChange={(e) => setTplBody(e.target.value)} /></div>
              <p className="mu sm">{left.length ? <>The portal fills in {left.join(' ')}. Keep the brackets.</> : 'You can use [name], [company] and [link]. The portal fills them in.'}</p>
              <div className="fx" style={{ justifyContent: 'flex-end', gap: 8 }}>
                {mine ? <button type="button" className="btn" disabled={saving} onClick={() => void removeTemplate()}>Delete</button> : null}
                {own ? <button type="button" className="btn" onClick={() => selectTemplate(templates[0])}>Cancel</button> : null}
                <button type="submit" className="btn bk" disabled={saving}>Save message</button>
              </div>
            </form>
          ) : null}
        </section>

        <section className="card col" style={{ gap: 12 }}>
          <h2>Controls</h2>

          <div className="fld">
            <label htmlFor="em-test">Test email address</label>
            <div className="fx" style={{ gap: 6 }}>
              <input
                id="em-test"
                type="email"
                className="inp grow"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
              />
              <button
                type="button"
                className="btn"
                onClick={() => void saveSetting('test_email', testEmail.trim())}
              >
                Save
              </button>
            </div>
          </div>

          <div className="fld">
            <label htmlFor="em-lim">Daily email limit</label>
            <div className="fx" style={{ gap: 6 }}>
              <input
                id="em-lim"
                type="number"
                className="inp grow"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
              />
              <button
                type="button"
                className="btn"
                onClick={() => void saveSetting('emails_per_day', Number(limit))}
              >
                Save
              </button>
            </div>
          </div>

          <h2 style={{ marginTop: 6 }}>Sent by itself</h2>
          {SWITCH.map((w) => { const on = getSetting(w.key) === true || getSetting(w.key) === 'true'; return (
            <div key={w.key} className="li" style={{ alignItems: 'flex-start' }}>
              <div className="grow"><p style={{ fontWeight: 600 }}>{w.name}</p><p className="mu sm">{w.about}</p></div>
              <button type="button" className={`btn${on ? ' lm' : ''}`} aria-pressed={on} aria-label={`${w.name}: ${on ? 'on' : 'off'}`} disabled={saving} onClick={() => void saveSetting(w.key, !on)}>{on ? 'On' : 'Off'}</button>
            </div>
          ); })}
        </section>
      </div>
    </div>
  );
}
