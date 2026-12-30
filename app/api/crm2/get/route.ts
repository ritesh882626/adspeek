import { runRead } from '@/lib/crm2/reads';
import { answer } from '@/lib/crm2/http';
import { asTeam, teamToken } from '@/lib/crm2/session';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
/** GET ?name=leads.people&page=1&stage=New */
export const GET = (req: Request) => answer(async () => {
  const { name, ...input } = Object.fromEntries([...new URL(req.url).searchParams].filter(([, v]) => v !== ''));
  return asTeam(await teamToken(), (q, me) => runRead(q, me, name || '', input));
});
