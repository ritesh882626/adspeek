import { cleanLead, doorKeyOk, doorLead } from '@/lib/crm2/door';
import { CrmError } from '@/lib/crm2/errors';
import { answer } from '@/lib/crm2/http';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
/** Leads from other tools (Meta lead ads through n8n, a landing page, a form). Header: x-lead-key. */
export const POST = (req: Request) => answer(async () => {
  const key = req.headers.get('x-lead-key') || (req.headers.get('authorization') || '').replace(/^Bearer /, '');
  if (!(await doorKeyOk(key))) throw new CrmError('NOT_ALLOWED', 'The key is wrong', 401);
  const raw = await req.text(); if (raw.length > 20000) throw new CrmError('WRONG_INPUT', 'Too long');
  let b: any; try { b = JSON.parse(raw); } catch { throw new CrmError('WRONG_INPUT', 'Send JSON'); }
  const d = cleanLead(b); if (!d.email && !d.phone) throw new CrmError('EMPTY', 'Send an email or a phone');
  return doorLead(d);
});
