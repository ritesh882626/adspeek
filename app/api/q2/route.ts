import { answer, body, mailLater } from '@/lib/crm2/http';
import { quoteDo } from '@/lib/crm2/portal';
import { asNobody } from '@/lib/crm2/session';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
/** POST { action:'accept'|'change', token, input } from the private quote page. */
export const POST = (req: Request) => answer(async () => {
  const b = await body(req);
  const r = await asNobody((q) => quoteDo(q, String(b.action), String(b.token || ''), b.input));
  mailLater();
  return r;
});
