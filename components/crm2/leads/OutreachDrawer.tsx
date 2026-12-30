'use client';

import { useEffect, useState } from 'react';
import {
  Drawer,
  ErrorBanner,
  Select,
  useList,
  useSave,
  useToast,
} from '../ui';

export interface OutreachRecipient {
  id: string;
  name: string;
  email?: string | null;
  company?: string | null;
}

export function OutreachDrawer({
  open,
  recipients,
  onRemove,
  onClose,
  onSent,
}: {
  open: boolean;
  recipients: OutreachRecipient[];
  onRemove: (id: string) => void;
  onClose: () => void;
  onSent: () => void;
}) {
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  const { data } = useList<{ today: number; templates: any[] }>(
    'leads.email',
    open ? {} : undefined,
    open ? undefined : { today: 0, templates: [] }
  );

  const [templateKey, setTemplateKey] = useState<string>('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  const withEmail = recipients.filter((r) => !!r.email);
  const withoutEmail = recipients.length - withEmail.length;
  const first = withEmail[0];

  useEffect(() => {
    if (!open) return;
    clearError();
  }, [open, clearError]);

  function applyTemplate(key: string) {
    setTemplateKey(key);
    if (!key) {
      setSubject('');
      setBody('');
      return;
    }
    const tpl = (data?.templates ?? []).find((t) => t.key === key);
    if (tpl) {
      setSubject(tpl.subject || '');
      setBody(tpl.body || '');
    }
  }

  function renderPreview(text: string): string {
    if (!first) return text;
    return text
      .replace(/\[name\]/gi, first.name.split(' ')[0] || first.name)
      .replace(/\[company\]/gi, first.company || 'your store');
  }

  async function sendAll(e: React.FormEvent) {
    e.preventDefault();
    if (withEmail.length === 0 || withEmail.length > 200 || !subject.trim() || !body.trim()) {
      return;
    }
    const res = await run('people.email', {
      ids: withEmail.map((r) => r.id),
      subject: subject.trim(),
      body: body.trim(),
    });
    if (res.ok) {
      const sent = Number(res.data?.queued ?? withEmail.length);
      show(
        withoutEmail > 0
          ? `Sent to ${sent} people. ${withoutEmail} had no email.`
          : `Sent to ${sent} ${sent === 1 ? 'person' : 'people'}.`
      );
      onSent();
      onClose();
    }
  }

  const todaySent =
    typeof data?.today === 'number' ? data.today : (data?.today as any)?.sent ?? 0;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Send email"
      subtitle={`${todaySent} emails sent today`}
      footer={
        <>
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="c2-outreach-form"
            className="btn bk"
            disabled={
              saving ||
              withEmail.length === 0 ||
              withEmail.length > 200 ||
              !subject.trim() ||
              !body.trim()
            }
          >
            {saving ? 'Sending...' : `Send to ${withEmail.length}`}
          </button>
        </>
      }
    >
      <ErrorBanner error={error} onDismiss={clearError} />

      <div className="fx" style={{ gap: 6 }}>
        {recipients.map((r) => (
          <span key={r.id} className="chip" style={{ gap: 6 }}>
            <span>
              {r.name}
              {!r.email ? ' (no email)' : ''}
            </span>
            <button
              type="button"
              aria-label={`Remove ${r.name}`}
              onClick={() => onRemove(r.id)}
              style={{
                border: 0,
                background: 'none',
                cursor: 'pointer',
                padding: 0,
                fontWeight: 600,
              }}
            >
              ×
            </button>
          </span>
        ))}
      </div>

      {withoutEmail > 0 ? (
        <p className="mu sm">
          {withoutEmail} {withoutEmail === 1 ? 'person has' : 'people have'} no email and will be skipped.
        </p>
      ) : null}

      <form id="c2-outreach-form" onSubmit={sendAll} className="col" style={{ gap: 12 }}>
        <div className="fld">
          <label htmlFor="em-tpl">Start from</label>
          <Select
            id="em-tpl"
            className="sel"
            value={templateKey}
            onChange={(e) => applyTemplate(e.target.value)}
          >
            <option value="">Empty</option>
            {(data?.templates ?? []).map((t) => (
              <option key={t.key} value={t.key}>
                {t.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="fld">
          <label htmlFor="em-sub">Subject</label>
          <input
            id="em-sub"
            className="inp"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>

        <div className="fld">
          <label htmlFor="em-body">Message (keep [name] and [company])</label>
          <textarea
            id="em-body"
            className="txa"
            style={{ minHeight: 130 }}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </div>

        {first && (subject || body) ? (
          <section className="card" style={{ background: '#F6F7F8' }}>
            <p className="mu sm" style={{ marginBottom: 4 }}>
              Preview for {first.name}
            </p>
            <p style={{ fontWeight: 600, marginBottom: 6 }}>
              {renderPreview(subject)}
            </p>
            <p className="sm" style={{ whiteSpace: 'pre-wrap' }}>
              {renderPreview(body)}
            </p>
          </section>
        ) : null}
      </form>
    </Drawer>
  );
}
