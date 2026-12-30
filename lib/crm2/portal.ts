import { z } from 'zod';
import type { Q } from './db';
import { CrmError } from './errors';
import { linkHash } from './session';

const id = z.string().uuid();
const one = async (q: Q, s: string, p: any[]) => (await q<{ r: any }>(s, p))[0]?.r ?? null;
const parse = <T extends z.ZodTypeAny>(t: T, v: unknown): z.infer<T> => { const p = t.safeParse(v); if (!p.success) throw new CrmError('WRONG_INPUT', p.error.issues[0].message); return p.data; };

export const portalHome = (q: Q) => one(q, 'select crm.portal_home() r', []);
export async function portalDo(q: Q, action: string, req: string, input: unknown) {
  switch (action) {
    case 'design': { const i = parse(z.object({ id, ok: z.boolean(), comment: z.string().trim().max(4000).nullish() }), input); return one(q, 'select crm.portal_design($1::text::uuid,$2::text::boolean,$3::text) r', [i.id, i.ok, i.comment]); }
    case 'sent': { const i = parse(z.object({ id }), input); await q('select crm.portal_sent($1::text::uuid)', [i.id]); return { ok: true }; }
    case 'ask': { const i = parse(z.object({ project_id: id, body: z.string().trim().min(1, 'Write the change first').max(2000) }), input); return one(q, 'select crm.portal_ask($1::text::uuid,$2::text::uuid,$3::text) r', [parse(id, req), i.project_id, i.body]); }
    case 'answer': { const i = parse(z.object({ id, ok: z.boolean() }), input); return one(q, 'select crm.portal_ask_answer($1::text::uuid,$2::text::boolean) r', [i.id, i.ok]); }
    case 'paid': { const i = parse(z.object({ id, reference: z.string().trim().max(80).nullish() }), input); await q('select crm.portal_paid($1::text::uuid,$2::text)', [i.id, i.reference]); return { ok: true }; }
    default: throw new CrmError('GONE', 'Unknown action', 404);
  }
}
/** The private quote page. The token itself never reaches the database, only its fingerprint. */
export const openQuote = (q: Q, token: string) => one(q, 'select crm.open_quote_link($1::text) r', [linkHash(token)]);
export async function quoteDo(q: Q, action: string, token: string, input: unknown) {
  if (action === 'accept') { const i = parse(z.object({ name: z.string().trim().min(2, 'Write your full name').max(120), email: z.string().trim().email('This email looks wrong').nullish().or(z.literal('')), agreed: z.literal(true, { errorMap: () => ({ message: 'Tick the box to accept' }) }) }), input); return one(q, 'select crm.accept_quote($1::text,$2::text,$3::text) r', [linkHash(token), i.name, i.email]); }
  if (action === 'change') { const i = parse(z.object({ text: z.string().trim().min(1, 'Write what to change').max(1000) }), input); await q('select crm.quote_change($1::text,$2::text)', [linkHash(token), i.text]); return { ok: true }; }
  throw new CrmError('GONE', 'Unknown action', 404);
}
