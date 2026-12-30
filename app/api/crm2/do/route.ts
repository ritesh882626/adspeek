import { runAction } from '@/lib/crm2/actions';
import { answer, body, mailLater } from '@/lib/crm2/http';
import { asTeam, teamToken } from '@/lib/crm2/session';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
/** POST { action, id, input }. id is made once per press, so a double press or a retry saves once. */
export const POST = (req: Request) => answer(async () => {
  const b = await body(req);
  const r = await asTeam(await teamToken(), (q, me) => runAction(q, me, String(b.action), String(b.id), b.input));
  mailLater();
  return r;
});
