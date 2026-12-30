import { answer, body, mailLater } from '@/lib/crm2/http';
import { portalDo } from '@/lib/crm2/portal';
import { asClient, clientToken } from '@/lib/crm2/session';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
export const POST = (req: Request) => answer(async () => {
  const b = await body(req);
  const r = await asClient(await clientToken(), (q) => portalDo(q, String(b.action), String(b.id), b.input));
  mailLater();
  return r;
});
