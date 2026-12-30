'use client';

import { useState } from 'react';
import { ErrorBanner, Stage, useList, useSave, useToast } from '../ui';
import { SettingsTabs } from './SettingsTabs';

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
  const remindersOn = getSetting('reminders_on') !== false;
  const fridayOn = getSetting('friday_on') !== false;

  const [selectedKey, setSelectedKey] = useState(templates[0]?.key || '');
  const activeTpl = templates.find((t) => t.key === selectedKey) ?? templates[0];
  const [tplSub, setTplSub] = useState(activeTpl?.subject || '');
  const [tplBody, setTplBody] = useState(activeTpl?.body || '');

  function selectTemplate(t: any) {
    setSelectedKey(t.key);
    setTplSub(t.subject || '');
    setTplBody(t.body || '');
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
    if (!activeTpl) return;
    const res = await run('template.save', {
      key: activeTpl.key,
      subject: tplSub.trim(),
      body: tplBody.trim(),
    });
    if (res.ok) {
      show('Template saved');
      await refresh();
    }
  }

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
        <section className="card col" style={{ gap: 12 }}>
          <div className="fx sb">
            <h2>Templates</h2>
            <div className="tabs">
              {templates.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  className={`tab${activeTpl?.key === t.key ? ' on' : ''}`}
                  onClick={() => selectTemplate(t)}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          {activeTpl ? (
            <form onSubmit={saveTemplate} className="col" style={{ gap: 10 }}>
              <div className="fld">
                <label htmlFor="em-tpl-sub">Subject</label>
                <input
                  id="em-tpl-sub"
                  className="inp"
                  value={tplSub}
                  onChange={(e) => setTplSub(e.target.value)}
                />
              </div>
              <div className="fld">
                <label htmlFor="em-tpl-body">
                  Message (keep words inside [brackets])
                </label>
                <textarea
                  id="em-tpl-body"
                  className="txa"
                  style={{ minHeight: 140 }}
                  value={tplBody}
                  onChange={(e) => setTplBody(e.target.value)}
                />
              </div>
              <div className="fx" style={{ justifyContent: 'flex-end' }}>
                <button type="submit" className="btn bk" disabled={saving}>
                  Save template
                </button>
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

          <div className="li">
            <span className="grow">Payment reminders</span>
            <button
              type="button"
              className={`btn${remindersOn ? ' lm' : ''}`}
              disabled={saving}
              onClick={() => void saveSetting('reminders_on', !remindersOn)}
            >
              {remindersOn ? 'On' : 'Off'}
            </button>
          </div>

          <div className="li">
            <span className="grow">Friday updates</span>
            <button
              type="button"
              className={`btn${fridayOn ? ' lm' : ''}`}
              disabled={saving}
              onClick={() => void saveSetting('friday_on', !fridayOn)}
            >
              {fridayOn ? 'On' : 'Off'}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
