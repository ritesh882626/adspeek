import { z } from 'zod';
import type { Q } from './db';
import { CrmError } from './errors';
import { agreementBody, duePay, fingerprint, invoiceWithPay, withPay } from './documents';
import { linkHash } from './session';

const id = z.string().uuid();
const one = async (q: Q, s: string, p: any[]) => (await q<{ r: any }>(s, p))[0]?.r ?? null;
const parse = <T extends z.ZodTypeAny>(t: T, v: unknown): z.infer<T> => { const p = t.safeParse(v); if (!p.success) throw new CrmError('WRONG_INPUT', p.error.issues[0].message); return p.data; };

export const portalHome = (q: Q) => one(q, 'select crm.portal_home() r', []);
export async function portalDo(q: Q, action: string, req: string, input: unknown) {
  switch (action) {
    case 'design': { const i = parse(z.object({ id, ok: z.boolean(), comment: z.string().trim().max(4000).nullish() }), input); return one(q, 'select crm.portal_design($1::text::uuid,$2::text::boolean,$3::text) r', [i.id, i.ok, i.comment]); }
    case 'work': { const i = parse(z.object({ id, ok: z.boolean(), comment: z.string().trim().max(4000).nullish() }), input); return one(q, 'select crm.portal_work($1::text::uuid,$2::text::boolean,$3::text) r', [i.id, i.ok, i.comment]); }
    case 'sent': { const i = parse(z.object({ id }), input); await q('select crm.portal_sent($1::text::uuid)', [i.id]); return { ok: true }; }
    case 'ask': { const i = parse(z.object({ project_id: id, body: z.string().trim().min(1, 'Write the change first').max(2000) }), input); return one(q, 'select crm.portal_ask($1::text::uuid,$2::text::uuid,$3::text) r', [parse(id, req), i.project_id, i.body]); }
    case 'answer': { const i = parse(z.object({ id, ok: z.boolean() }), input); return one(q, 'select crm.portal_ask_answer($1::text::uuid,$2::text::boolean) r', [i.id, i.ok]); }
    case 'paid': { const i = parse(z.object({ id, reference: z.string().trim().max(80).nullish() }), input); await q('select crm.portal_paid($1::text::uuid,$2::text)', [i.id, i.reference]); return { ok: true }; }
    default: throw new CrmError('GONE', 'Unknown action', 404);
  }
}
export const portalDocs = (q: Q) => one(q, 'select crm.portal_docs() r', []);
/** The QR code for the payment that is due next, for the client's payments page. */
export async function nextPay(q: Q) {
  const [home, docs] = [await portalHome(q), await portalDocs(q)];
  const due = (home?.payments ?? []).filter((p: any) => p.due_on && Number(p.paid) < Number(p.amount) && !p.said_paid).sort((a: any, b: any) => String(a.due_on).localeCompare(String(b.due_on)))[0];
  return due ? { id: due.id as string, pay: duePay(docs, due) } : null;
}
export const invoiceDoc = async (q: Q, number: string) => invoiceWithPay(await one(q, 'select crm.invoice_doc($1::text) r', [number]));
export const quoteDoc = async (q: Q, quoteId: string) => withAgreement(withPay(await one(q, 'select crm.quote_doc($1::text::uuid) r', [quoteId])));
/** The agreement as the client sees it: the signed copy when there is one, else the text to sign. */
function withAgreement(d: any) {
  if (!d) return d;
  if (d.signed) return { ...d, agreement: d.signed.body };
  if (!d.doc?.agreement) return d;
  const body = agreementBody(d); return { ...d, agreement: body, print: fingerprint(body) };
}
const linkDoc = async (q: Q, token: string) => withAgreement(withPay(await one(q, 'select crm.link_doc($1::text) r', [linkHash(token)])));
/** The private quote page. The token itself never reaches the database, only its fingerprint. */
export async function openQuote(q: Q, token: string) {
  const r = await one(q, 'select crm.open_quote_link($1::text) r', [linkHash(token)]);
  return r && (r.state === 'open' || r.state === 'accepted') ? { ...r, paper: await linkDoc(q, token) } : r;
}
const signer = { name: z.string().trim().min(2, 'Write your full name').max(120), email: z.string().trim().toLowerCase().email('This email looks wrong') };
export async function quoteDo(q: Q, action: string, token: string, input: unknown) {
  if (action === 'proposal') { const i = parse(z.object(signer), input); return one(q, 'select crm.proposal_ok($1::text,$2::text,$3::text) r', [linkHash(token), i.name, i.email]); }
  if (action === 'sign') {
    const i = parse(z.object({ ...signer, print: z.string().length(64), agreed: z.literal(true, { errorMap: () => ({ message: 'Tick the box to sign' }) }) }), input);
    const d = await linkDoc(q, token); if (!d) throw new CrmError('CLOSED', 'This proposal is not open any more', 409);
    if (!d.signed && d.print !== i.print) throw new CrmError('CHANGED', 'The agreement was changed. Open this page again and read it once more', 409);
    const site = await one(q, 'select crm.setting_text(\'site_url\') r', []);
    return one(q, 'select crm.sign_agreement($1::text,$2::text,$3::text,$4::text::jsonb,$5::text,$6::text) r', [linkHash(token), i.name, i.email, JSON.stringify(d.agreement), i.print, `${site}/portal/quote/${token}/`]);
  }
  if (action === 'accept') {
    if (await one(q, 'select crm.needs_sign($1::text) r', [linkHash(token)])) throw new CrmError('SIGN', 'Accept the proposal and sign the agreement', 409);
    const i = parse(z.object({ name: z.string().trim().min(2, 'Write your full name').max(120), email: z.string().trim().email('This email looks wrong').nullish().or(z.literal('')), agreed: z.literal(true, { errorMap: () => ({ message: 'Tick the box to accept' }) }) }), input); return one(q, 'select crm.accept_quote($1::text,$2::text,$3::text) r', [linkHash(token), i.name, i.email]); }
  if (action === 'change') { const i = parse(z.object({ text: z.string().trim().min(1, 'Write what to change').max(1000) }), input); await q('select crm.quote_change($1::text,$2::text)', [linkHash(token), i.text]); return { ok: true }; }
  throw new CrmError('GONE', 'Unknown action', 404);
}
