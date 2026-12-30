import crypto from 'node:crypto';
import { z } from 'zod';
import { answer, body, mailLater } from '@/lib/crm2/http';
import { CrmError } from '@/lib/crm2/errors';
import { asNobody, codeHash } from '@/lib/crm2/session';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
/** The answer is the same for a known and an unknown email. */
export const POST = (req: Request) => answer(async () => {
  const b = await body(req);
  const e = z.string().trim().toLowerCase().email().safeParse(b.email);
  if (!e.success) throw new CrmError('WRONG_INPUT', 'This email looks wrong');
  const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  await asNobody((q) => q('select crm.client_code($1::text,$2::text,$3::text)', [e.data, code, codeHash(e.data, code)]));
  mailLater();
  return { text: 'If this email has a client page, a code is on its way. It works for 10 minutes.' };
});
