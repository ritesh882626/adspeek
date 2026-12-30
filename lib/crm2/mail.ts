import { asNobody } from './session';

interface Mail { id: string; to_email: string; subject: string; body: string }
/** Takes waiting emails from the line and gives them to the Google sender (work@adspeek.in). Never throws: an email problem must not undo a saved change. */
export async function sendWaiting(max = 10): Promise<{ sent: number; failed: number }> {
  const url = (process.env.CRM2_GOOGLE_URL || '').trim();
  const token = (process.env.CRM2_GOOGLE_TOKEN || '').trim();
  if (!url || !token) return { sent: 0, failed: 0 };
  let mails: Mail[] = [];
  try {
    mails = await asNobody((q) => q<Mail>('select id::text, to_email, subject, body from crm.take_emails($1::text::int)', [max]));
    if (!mails.length) return { sent: 0, failed: 0 };
    let results: { id: string; ok: boolean; error?: string }[] = [];
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, action: 'send', mails: mails.map((m) => ({ id: m.id, to: m.to_email, subject: m.subject, body: m.body })) }), redirect: 'follow', signal: AbortSignal.timeout(50000) });
      const j = await r.json();
      if (!j?.ok) throw new Error(String(j?.error || 'sender refused'));
      results = j.results || [];
    } catch (e: any) {
      // The answer was lost, so we cannot know if they went out. The Google side remembers each id and never sends it twice.
      results = mails.map((m) => ({ id: m.id, ok: false, error: String(e?.message || e).slice(0, 200) }));
    }
    const by = new Map(results.map((x) => [x.id, x]));
    let sent = 0;
    await asNobody(async (q) => { for (const m of mails) { const x = by.get(m.id) || { ok: false, error: 'no answer' }; if (x.ok) sent++; await q('select crm.email_result($1::text::uuid,$2::text::boolean,$3::text)', [m.id, x.ok, x.error]); } });
    return { sent, failed: mails.length - sent };
  } catch (e) { console.error('crm2 mail', (e as Error)?.message); return { sent: 0, failed: mails.length }; }
}
