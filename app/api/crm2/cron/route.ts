import crypto from 'node:crypto';
import { CrmError } from '@/lib/crm2/errors';
import { answer } from '@/lib/crm2/http';
import { sendWaiting } from '@/lib/crm2/mail';
import { asNobody } from '@/lib/crm2/session';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
/** Called only by the Google script: 'mail' every 5 minutes, 'daily' each morning, 'copy' each night. */
export const POST = (req: Request) => answer(async () => {
  const want = process.env.CRM2_GOOGLE_TOKEN || '';
  const b = (await req.json().catch(() => ({}))) as { token?: string; job?: string; tab?: string };
  const h = (s: string) => crypto.createHash('sha256').update(s).digest();
  if (want.length < 24 || !crypto.timingSafeEqual(h(String(b.token || '')), h(want))) throw new CrmError('GONE', 'Not found', 404);
  if (b.job === 'mail') return sendWaiting(25);
  if (b.job === 'daily') return (await asNobody((q) => q('select crm.timers() as r')))[0].r;
  if (b.job === 'copy') return (await asNobody((q) => q('select x as r from crm.sheet_copy($1::text) x', [String(b.tab || '')]))).map((x) => x.r);
  throw new CrmError('GONE', 'Unknown job', 404);
});
