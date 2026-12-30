import { answer } from '@/lib/crm2/http';
import { portalHome } from '@/lib/crm2/portal';
import { asClient, clientToken } from '@/lib/crm2/session';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
export const GET = () => answer(async () => asClient(await clientToken(), async (q, me) => ({ me: { name: me.name, main_approver: me.main_approver }, ...(await portalHome(q)) })));
