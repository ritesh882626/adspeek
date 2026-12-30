import crypto from 'node:crypto';
import { z } from 'zod';
import type { Q } from './db';
import { CrmError } from './errors';
import { linkHash, quoteToken, type Me } from './session';

const id = z.string().uuid();
const txt = (max = 300) => z.string().trim().max(max);
const must = (max = 300) => txt(max).min(1, 'Fill this in');
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const opt = <T extends z.ZodTypeAny>(t: T) => t.nullish().or(z.literal('').transform(() => null));
const money = z.coerce.number().int().min(0).max(999999999);
export const STAGES = ['New', 'Ready', 'Contacted', 'Meeting', 'Quote sent', 'Won', 'Lost'] as const;
export const SOURCES = ['Meta ads', 'Apollo', 'Google Business', 'Google search', 'LinkedIn', 'Website', 'Someone told us'] as const;
export const RESULTS = ['Talked', 'No answer', 'Interested', 'Wants a quote', 'Meeting booked', 'Not interested', 'Wrong number'] as const;
export const PROJECT_STAGES = ['Content', 'Design', 'Build', 'Approve', 'Launch', 'Support', 'Closed'] as const;
export const PLACES = ['Google Meet', 'Phone', 'WhatsApp', 'In person'] as const;
export const SERVICES = ['Shopify store', 'Website', 'Web & mobile apps', 'Meta Ads', 'Automations'] as const;
export const TASK_STATUS = ['To do', 'Doing', 'Stuck', 'Ready to check', 'Done'] as const;

interface Ctx { q: Q; me: Me; req: string }
interface Action<I extends z.ZodTypeAny = z.ZodTypeAny> { input: I; run: (c: Ctx, i: z.infer<I>) => Promise<any> }
const act = <I extends z.ZodTypeAny>(input: I, run: (c: Ctx, i: z.infer<I>) => Promise<any>): Action<I> => ({ input, run });
const one = async (q: Q, sql: string, p: any[]) => (await q<{ r: any }>(sql, p))[0]?.r ?? null;
const J = (v: unknown) => JSON.stringify(v);

/** Saves only the boxes that were sent. If someone else changed the row since it was opened, nothing is saved. */
async function edit(c: Ctx, table: string, cols: Record<string, string>, i: { id: string; version?: number | null; set: Record<string, any> }) {
  const keys = Object.keys(i.set).filter((k) => k in cols && i.set[k] !== undefined);
  if (!keys.length) throw new CrmError('EMPTY', 'Nothing was changed');
  const sql = `update crm.${table} set ${keys.map((k, n) => `${k}=$${n + 3}::text::${cols[k]}`).join(',')} where id=$1::text::uuid and deleted_at is null and ($2::text is null or version=$2::text::int) returning id::text, version`;
  const r = await c.q(sql, [i.id, i.version ?? null, ...keys.map((k) => i.set[k])]);
  if (r.length) return r[0];
  const now = await c.q(`select version from crm.${table} where id=$1::text::uuid and deleted_at is null`, [i.id]);
  if (!now.length) throw new CrmError('GONE', 'This was deleted or it is not yours', 404);
  if (i.version && (now[0] as any).version !== i.version) throw new CrmError('CHANGED', 'Someone else changed this. Look at the new version first', 409);
  throw new CrmError('NOT_ALLOWED', 'Your role cannot do this', 403);
}
const editInput = <T extends z.ZodRawShape>(shape: T) => z.object({ id, version: z.number().int().nullish(), set: z.object(shape).partial().strict() });
const T = 'text', D = 'date', U = 'uuid', N = 'numeric', B = 'boolean', I = 'int';

export const actions = {
  // people and companies
  'person.add': act(z.object({ name: must(120), company: opt(txt(160)), website: opt(txt(200)), city: opt(txt(80)), job: opt(txt(120)), email: opt(z.string().trim().email('This email looks wrong')), phone: opt(txt(30)), linkedin: opt(txt(300)), source: z.enum(SOURCES), stage: z.enum(STAGES).optional(), needs: opt(txt(300)), budget: opt(txt(60)), next_step: opt(txt(200)), next_on: opt(day), note: opt(txt(2000)), owner_id: opt(id) }),
    ({ q, req }, i) => one(q, 'select crm.add_person($1::text::uuid,$2::text::jsonb) r', [req, J(i)])),
  'person.edit': act(editInput({ name: must(120), job: opt(txt(120)), email: opt(z.string().trim().toLowerCase().email('This email looks wrong')), phone: opt(txt(30)), linkedin: opt(txt(300)), stage: z.enum(STAGES), source: z.enum(SOURCES), owner_id: id, needs: opt(txt(300)), budget: opt(txt(60)), next_step: opt(txt(200)), next_on: opt(day), lost_reason: opt(txt(300)), do_not_contact: z.boolean(), last_contacted_on: opt(day), company_id: opt(id) }),
    (c, i) => edit(c, 'people', { name: T, job: T, email: T, phone: T, linkedin: T, stage: T, source: T, owner_id: U, needs: T, budget: T, next_step: T, next_on: D, lost_reason: T, do_not_contact: B, last_contacted_on: D, company_id: U }, i)),
  'people.edit': act(z.object({ ids: z.array(id).min(1).max(200), stage: z.enum(STAGES).optional(), source: z.enum(SOURCES).optional(), owner_id: id.optional(), lost_reason: opt(txt(300)) }), async ({ q }, i) => {
    if (i.stage === 'Lost' && !i.lost_reason) throw new CrmError('REASON', 'Choose why these leads are lost');
    const r = await q('update crm.people set stage=coalesce($2::text,stage), source=coalesce($3::text,source), owner_id=coalesce($4::text::uuid,owner_id), lost_reason=coalesce($5::text,lost_reason) where id in (select x::uuid from jsonb_array_elements_text($1::text::jsonb) x) and deleted_at is null returning id::text', [J(i.ids), i.stage, i.source, i.owner_id, i.lost_reason]);
    return { changed: r.length, skipped: i.ids.length - r.length };
  }),
  /** One press after a call or message: what happened, the note, the next date and the stage, saved together. */
  'person.log': act(z.object({ person_id: id, how: z.enum(['Call', 'WhatsApp', 'Email', 'Meeting']), result: z.enum(RESULTS), note: opt(txt(2000)), next_on: opt(day), next_step: opt(txt(200)), lost_reason: opt(txt(300)) }), async ({ q, me }, i) => {
    const lost = i.result === 'Not interested' || i.result === 'Wrong number';
    if (lost && !i.lost_reason) throw new CrmError('REASON', 'Choose why this lead is lost');
    const r = await q(`update crm.people set last_contacted_on=crm.today(), stage=case when $2::text='lost' then 'Lost' when $2::text='meet' and stage in ('New','Ready','Contacted') then 'Meeting' when stage in ('New','Ready','Lost') then 'Contacted' else stage end, lost_reason=$3::text, next_on=$4::text::date, next_step=$5::text where id=$1::text::uuid and deleted_at is null and stage<>'Won' returning id::text, stage`, [i.person_id, lost ? 'lost' : i.result === 'Meeting booked' ? 'meet' : 'go', lost ? i.lost_reason : null, lost ? null : i.next_on, lost ? null : i.next_step]);
    if (!r.length) { const w = await q("update crm.people set last_contacted_on=crm.today(), next_on=$2::text::date, next_step=$3::text where id=$1::text::uuid and deleted_at is null and stage='Won' returning id::text, stage", [i.person_id, i.next_on, i.next_step]); if (!w.length) throw new CrmError('NOT_ALLOWED', 'This lead is not yours', 403); r.push(w[0]); }
    await q('insert into crm.activities(person_id,kind,body,created_by) values ($1::text::uuid,$2::text,$3::text,$4::text::uuid)', [i.person_id, i.how, i.result + (lost && i.lost_reason ? ` (${i.lost_reason})` : '') + (i.note ? `. ${i.note}` : ''), me.id]);
    return r[0];
  }),
  'note.add': act(z.object({ person_id: opt(id), company_id: opt(id), client_id: opt(id), kind: z.enum(['Note', 'Call', 'Email', 'WhatsApp', 'Meeting']), body: must(4000) }), async ({ q, me }, i) => {
    await q('insert into crm.activities(person_id,company_id,client_id,kind,body,created_by) values ($1::text::uuid,$2::text::uuid,$3::text::uuid,$4::text,$5::text,$6::text::uuid)', [i.person_id, i.company_id, i.client_id, i.kind, i.body, me.id]);
    if (i.person_id && i.kind !== 'Note') await q("update crm.people set last_contacted_on=crm.today(), stage=case when stage in ('New','Ready') then 'Contacted' else stage end where id=$1::text::uuid", [i.person_id]);
    return { ok: true };
  }),
  'company.add': act(z.object({ name: must(160), website: opt(txt(200)), industry: opt(txt(80)), city: opt(txt(80)), country: opt(txt(80)), size: opt(txt(40)), phone: opt(txt(30)), source: z.enum(SOURCES) }), async ({ q, me }, i) =>
    (await q('insert into crm.companies(name,website,industry,city,country,size,phone,source,owner_id) values ($1::text,$2::text,$3::text,$4::text,$5::text,$6::text,$7::text,$8::text,$9::text::uuid) returning id::text, version', [i.name, i.website, i.industry, i.city, i.country, i.size, i.phone, i.source, me.id]))[0]),
  'company.edit': act(editInput({ name: must(160), website: opt(txt(200)), industry: opt(txt(80)), city: opt(txt(80)), country: opt(txt(80)), size: opt(txt(40)), phone: opt(txt(30)), email: opt(txt(160)), linkedin: opt(txt(300)), maps_url: opt(txt(400)), owner_id: id, no_one_found: z.boolean() }),
    (c, i) => edit(c, 'companies', { name: T, website: T, industry: T, city: T, country: T, size: T, phone: T, email: T, linkedin: T, maps_url: T, owner_id: U, no_one_found: B }, i)),
  'people.upload': act(z.object({ upload_id: id, file: must(200), source: z.enum(SOURCES), rows: z.array(z.record(z.string(), z.string().max(500).nullable())).min(1).max(200) }),
    ({ q, req }, i) => one(q, 'select crm.upload_people($1::text::uuid,$2::text::uuid,$3::text,$4::text,$5::text::jsonb) r', [req, i.upload_id, i.file, i.source, J(i.rows)])),
  'people.undoUpload': act(z.object({ upload_id: id }), ({ q, req }, i) => one(q, 'select crm.undo_upload($1::text::uuid,$2::text::uuid) r', [req, i.upload_id])),
  'people.email': act(z.object({ ids: z.array(id).min(1).max(200), subject: must(200), body: must(8000) }),
    ({ q, req }, i) => one(q, 'select crm.send_outreach($1::text::uuid,(select array_agg(x::uuid) from jsonb_array_elements_text($2::text::jsonb) x),$3::text,$4::text) r', [req, J(i.ids), i.subject, i.body])),

  // quotes
  'quote.save': act(z.object({ id: opt(id), version: z.number().int().nullish(), title: must(160), person_id: opt(id), client_id: opt(id), notes: opt(txt(4000)), discount_pct: z.coerce.number().min(0).max(100).default(0), discount_reason: opt(txt(300)), items: z.array(z.object({ price_item_id: opt(id), name: opt(txt(200)), qty: z.coerce.number().int().min(1).max(999), unit_price: money.nullish(), billing: z.enum(['One-time', 'Setup', 'Monthly']).optional() })).min(1, 'Add at least one item').max(100), parts: z.array(z.object({ name: must(80), share: z.coerce.number().positive().max(100), gate: z.enum(['None', 'Start', 'Build', 'Support']) })).max(6).optional() }),
    ({ q, req }, { id: qid, version, ...d }) => one(q, 'select crm.save_quote($1::text::uuid,$2::text::uuid,$3::text::int,$4::text::jsonb) r', [req, qid, version, J(d)])),
  'quote.approve': act(z.object({ id }), ({ q, req }, i) => one(q, 'select crm.approve_quote($1::text::uuid,$2::text::uuid) r', [req, i.id])),
  'quote.doc': act(z.object({ id, kind: z.enum(['Quotation', 'Proposal']), agreement: z.boolean(), asked: opt(txt(1200)), deliver: opt(txt(1200)), days: z.coerce.number().int().min(1, 'Write 1 day or more').max(365).nullish() }), ({ q, req }, { id: qid, ...d }) => one(q, 'select crm.set_quote_doc($1::text::uuid,$2::text::uuid,$3::text::jsonb) r', [req, qid, J(d)])),
  /** email=false only makes the private link, to paste on WhatsApp. The same quote always has the same link. */
  'quote.send': act(z.object({ id, version: z.number().int().nullish(), email: z.boolean().default(true), subject: must(200), body: must(8000).refine((s) => s.includes('[link]'), 'Keep [link] in the message'), valid_until: opt(day) }), async ({ q, req }, i) => {
    const token = quoteToken(i.id);
    const site = await one(q, "select value#>>'{}' r from crm.settings where key='site_url'", []);
    const link = `${site}/portal/quote/${token}/`;
    const date = await one(q, "select crm.nice_date(coalesce($1::text::date,crm.today()+crm.setting_num('quote_valid_days')::int)) r", [i.valid_until]);
    const name = (await one(q, 'select split_part(coalesce(p.name,c.person),\' \',1) r from crm.quotes x left join crm.people p on p.id=x.person_id left join crm.clients c on c.id=x.client_id where x.id=$1::text::uuid', [i.id])) || 'there';
    const f = (s: string) => s.replaceAll('[link]', link).replaceAll('[name]', name).replaceAll('[date]', date);
    const r = await one(q, 'select crm.send_quote($1::text::uuid,$2::text::uuid,$3::text::int,$4::text,$5::text,$6::text) r', [req, i.id, i.version, linkHash(token), i.email ? f(i.subject) : null, i.email ? f(i.body) : null]);
    await q('select crm.after_send($1::text::uuid,$2::text::date)', [i.id, i.valid_until]);
    return { ...r, link };
  }),
  'quote.lost': act(z.object({ id, reason: must(300) }), ({ q, req }, i) => one(q, 'select crm.quote_lost($1::text::uuid,$2::text::uuid,$3::text) r', [req, i.id, i.reason])),

  // meetings
  'meeting.save': act(z.object({ id: opt(id), title: must(160), day, time: z.string().regex(/^\d{2}:\d{2}$/, 'Choose a time'), minutes: z.coerce.number().int().min(5).max(600).default(30), place: z.enum(PLACES), link: opt(txt(500)), agenda: opt(txt(2000)), person_id: opt(id), client_id: opt(id), project_id: opt(id), owner_id: opt(id), invite: z.boolean().default(false) }).refine((x) => x.id || x.person_id || x.client_id || x.project_id, 'Choose who the meeting is with'),
    ({ q, req }, { id: mid, ...d }) => one(q, 'select crm.save_meeting($1::text::uuid,$2::text::uuid,$3::text::jsonb) r', [req, mid, J(d)])),
  'meeting.end': act(z.object({ id, status: z.enum(['Done', 'Missed', 'Cancelled']), notes: opt(txt(4000)), next_on: opt(day) }), ({ q, req }, i) => one(q, 'select crm.end_meeting($1::text::uuid,$2::text::uuid,$3::text,$4::text,$5::text::date) r', [req, i.id, i.status, i.notes, i.next_on])),
  /** One email to one lead or one client. [name], [company], [business] and [link] are filled in the database. */
  'mail.send': act(z.object({ person_id: opt(id), client_id: opt(id), subject: must(200), body: must(8000) }).refine((x) => !!x.person_id !== !!x.client_id, 'Choose one lead or one client'), ({ q, req }, i) => one(q, 'select crm.send_mail($1::text::uuid,$2::text::uuid,$3::text::uuid,$4::text,$5::text) r', [req, i.person_id, i.client_id, i.subject, i.body])),

  // clients
  'client.add': act(z.object({ business: must(160), person: must(120), email: opt(z.string().trim().email('This email looks wrong')), phone: opt(txt(30)), city: opt(txt(80)), state: opt(txt(80)), address: opt(txt(300)), gstin: opt(z.string().trim().toUpperCase().regex(/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/, 'This GST number looks wrong')), status: z.enum(['Active', 'Past', 'Paused']).default('Past'), since: opt(day), source: opt(z.enum(SOURCES)), sure: z.boolean().optional() }),
    ({ q, req }, i) => one(q, 'select crm.add_client($1::text::uuid,$2::text::jsonb) r', [req, J(i)])),
  /** Work that was sold, made and paid before the portal. Makes the client (or uses one), the project, the price and every old payment in one step. No email goes out. */
  'client.oldWork': act(z.object({ client_id: opt(id), client: z.object({ business: must(160), person: must(120), email: opt(z.string().trim().email('This email looks wrong')), phone: opt(txt(30)), city: opt(txt(80)), since: opt(day), source: opt(z.enum(SOURCES)), sure: z.boolean().optional() }).optional(), work: must(160), service: opt(z.enum(SERVICES)), stage: z.enum(PROJECT_STAGES), started_on: opt(day), finished_on: opt(day), price: money.refine((n) => n > 0, 'Write the full price'), rest_on: opt(day), payments: z.array(z.object({ amount: money.refine((n) => n > 0, 'Write the amount first'), on: day, method: z.enum(['UPI', 'Bank transfer', 'Card', 'Cash', 'Other']), reference: opt(txt(80)), invoice: opt(txt(40)) })).max(20) }).refine((x) => x.client_id || x.client, 'Choose the client'),
    ({ q, req }, i) => one(q, 'select crm.add_old_work($1::text::uuid,$2::text::jsonb) r', [req, J(i)])),
  'client.edit': act(editInput({ business: must(160), person: must(120), email: opt(z.string().trim().toLowerCase().email('This email looks wrong')), phone: opt(txt(30)), city: opt(txt(80)), state: opt(txt(80)), country: opt(txt(80)), address: opt(txt(300)), gstin: opt(z.string().trim().toUpperCase().regex(/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/, 'This GST number looks wrong')), status: z.enum(['Active', 'Past', 'Paused']), drive_url: opt(z.string().trim().url().startsWith('https://')) }),
    (c, i) => edit(c, 'clients', { business: T, person: T, email: T, phone: T, city: T, state: T, country: T, address: T, gstin: T, status: T, drive_url: T }, i)),
  'clientLogin.add': act(z.object({ client_id: id, name: must(120), email: z.string().trim().toLowerCase().email('This email looks wrong'), phone: opt(txt(30)), main_approver: z.boolean().default(false) }), async ({ q }, i) =>
    (await q('insert into crm.client_users(client_id,name,email,phone,main_approver) values ($1::text::uuid,$2::text,$3::text,$4::text,$5::text::boolean) returning id::text, version', [i.client_id, i.name, i.email, i.phone, i.main_approver]))[0]),
  'clientLogin.edit': act(editInput({ name: must(120), phone: opt(txt(30)), main_approver: z.boolean(), status: z.enum(['Active', 'Off']) }), (c, i) => edit(c, 'client_users', { name: T, phone: T, main_approver: B, status: T }, i)),

  // projects, tasks, monthly work
  'project.add': act(z.object({ client_id: id, name: must(160), lead_id: opt(id), launch_on: opt(day), service: opt(z.enum(SERVICES)) }), ({ q, req }, i) => one(q, 'select crm.add_project($1::text::uuid,$2::text::uuid,$3::text,$4::text::uuid,$5::text::date,$6::text) r', [req, i.client_id, i.name, i.lead_id, i.launch_on, i.service])),
  'project.edit': act(editInput({ name: must(160), launch_on: opt(day), waiting_for: z.enum(['Us', 'Client', 'Nobody']), paused: z.boolean(), pause_reason: opt(txt(300)), friday_note: opt(txt(2000)), drive_url: opt(z.string().trim().url('Paste the full link').startsWith('https://', 'Paste a link that starts with https://')), preview_url: opt(z.string().trim().url('Paste the full link').startsWith('https://', 'Paste a link that starts with https://')) }),
    (c, i) => edit(c, 'projects', { name: T, launch_on: D, waiting_for: T, paused: B, pause_reason: T, friday_note: T, drive_url: T, preview_url: T }, i)),
  'project.move': act(z.object({ id, version: z.number().int().nullish(), to: z.enum(PROJECT_STAGES), reason: opt(txt(300)) }), ({ q, req }, i) => one(q, 'select crm.move_project($1::text::uuid,$2::text::uuid,$3::text::int,$4::text,$5::text) r', [req, i.id, i.version, i.to, i.reason])),
  'project.lead': act(z.object({ id, lead_id: opt(id) }), ({ q, req }, i) => one(q, 'select crm.set_project_lead($1::text::uuid,$2::text::uuid,$3::text::uuid) r', [req, i.id, i.lead_id])),
  'project.cancel': act(z.object({ id, reason: must(300) }), ({ q, req }, i) => one(q, 'select crm.cancel_project($1::text::uuid,$2::text::uuid,$3::text) r', [req, i.id, i.reason])),
  'project.restore': act(z.object({ id }), ({ q, req }, i) => one(q, 'select crm.restore_project($1::text::uuid,$2::text::uuid) r', [req, i.id])),
  /** The client answered by phone or WhatsApp, so the team writes it down. */
  'project.answer': act(z.object({ id, ok: z.boolean(), comment: opt(txt(2000)) }), ({ q, req }, i) => one(q, 'select crm.team_work_answer($1::text::uuid,$2::text::uuid,$3::text::boolean,$4::text) r', [req, i.id, i.ok, i.comment])),
  'design.answer': act(z.object({ id, ok: z.boolean(), comment: opt(txt(2000)) }), ({ q, req }, i) => one(q, 'select crm.design_answer($1::text::uuid,$2::text::uuid,$3::text::boolean,$4::text) r', [req, i.id, i.ok, i.comment])),
  'project.message': act(z.object({ id, subject: must(200), body: must(8000) }), ({ q, req }, i) => one(q, 'select crm.message_client($1::text::uuid,$2::text::uuid,$3::text,$4::text) r', [req, i.id, i.subject, i.body])),
  'member.join': act(z.object({ project_id: id, member_id: id, on: z.boolean() }), async ({ q }, i) => {
    await q(i.on ? 'insert into crm.project_members(project_id,member_id) values ($1::text::uuid,$2::text::uuid) on conflict do nothing' : 'delete from crm.project_members where project_id=$1::text::uuid and member_id=$2::text::uuid', [i.project_id, i.member_id]); return { ok: true };
  }),
  'task.add': act(z.object({ project_id: id, title: must(200), details: opt(txt(4000)), assignee_id: opt(id), due_on: opt(day), before_launch: z.boolean().default(false) }), async ({ q }, i) =>
    (await q('insert into crm.tasks(project_id,title,details,assignee_id,due_on,before_launch) values ($1::text::uuid,$2::text,$3::text,$4::text::uuid,$5::text::date,$6::text::boolean) returning id::text, version', [i.project_id, i.title, i.details, i.assignee_id, i.due_on, i.before_launch]))[0]),
  'task.edit': act(editInput({ title: must(200), details: opt(txt(4000)), assignee_id: opt(id), due_on: opt(day), status: z.enum(TASK_STATUS), note: opt(txt(2000)), before_launch: z.boolean() }), async (c, i) => {
    if (i.set.status === 'Stuck' && !i.set.note) throw new CrmError('REASON', 'Write what stops you');
    if (i.set.status === 'Done' && c.me.access.tasks.edit !== 'all' && !c.me.roles.includes('project_lead')) throw new CrmError('NOT_ALLOWED', 'Mark it as ready to check. The project lead marks it as done', 403);
    return edit(c, 'tasks', { title: T, details: T, assignee_id: U, due_on: D, status: T, note: T, before_launch: B }, i);
  }),
  'check.add': act(z.object({ project_id: id, name: must(200), owner: z.enum(['Us', 'Client']), step: z.enum(['Content', 'Launch']) }), async ({ q }, i) =>
    (await q('insert into crm.checklist(project_id,name,owner,step,sort) values ($1::text::uuid,$2::text,$3::text,$4::text,99) returning id::text, version', [i.project_id, i.name, i.owner, i.step]))[0]),
  'check.edit': act(editInput({ name: must(200), status: z.enum(['Waiting', 'Sent by client', 'Done', 'Not needed']) }), (c, i) => edit(c, 'checklist', { name: T, status: T }, i)),
  'design.send': act(z.object({ project_id: id, name: must(120), link: z.string().trim().url('Paste the full link').startsWith('https://', 'Paste a link that starts with https://') }), async ({ q }, i) => {
    const r = (await q("insert into crm.designs(project_id,name,link,revision) values ($1::text::uuid,$2::text,$3::text,(select coalesce(max(revision),0)+1 from crm.designs where project_id=$1::text::uuid and name=$2::text)) returning id::text, revision", [i.project_id, i.name, i.link]))[0];
    await q("update crm.projects set waiting_for='Client' where id=$1::text::uuid", [i.project_id]); return r;
  }),
  'ask.price': act(z.object({ id, price: money, reply: opt(txt(1000)) }), ({ q, req }, i) => one(q, 'select crm.price_ask($1::text::uuid,$2::text::uuid,$3::text::numeric,$4::text) r', [req, i.id, i.price, i.reply])),
  'ask.edit': act(z.object({ id, status: z.enum(['Included', 'Refused', 'Done']), reply: opt(txt(1000)) }), async ({ q }, i) => {
    const r = await q("update crm.client_asks set status=$2::text, reply=coalesce($3::text,reply) where id=$1::text::uuid and status<>'Price sent' returning id::text", [i.id, i.status, i.reply]);
    if (!r.length) throw new CrmError('NOT_ALLOWED', 'This ask cannot be changed now', 403); return r[0];
  }),
  'month.edit': act(editInput({ planned: z.boolean(), running: z.boolean(), checked: z.boolean(), report_sent: z.boolean() }), async (c, i) => {
    if (i.set.running) { const m = await c.q('select paused from crm.months where id=$1::text::uuid', [i.id]); if ((m[0] as any)?.paused) throw new CrmError('WAIT', 'This month is not paid yet'); }
    return edit(c, 'months', { planned: B, running: B, checked: B, report_sent: B }, i);
  }),
  'plan.edit': act(z.object({ id, lead_id: opt(id), stop: z.boolean().nullish() }), ({ q, req }, i) => one(q, 'select crm.set_plan($1::text::uuid,$2::text::uuid,$3::text::uuid,$4::text::boolean) r', [req, i.id, i.lead_id, i.stop])),

  // money
  'payment.record': act(z.object({ client_id: id, amount: money.refine((n) => n > 0, 'Write the amount first'), received_on: day, method: z.enum(['UPI', 'Bank transfer', 'Card', 'Cash', 'Other']), reference: opt(txt(80)), invoice: z.enum(['now', 'later', 'has']), invoice_number: opt(txt(40)), send: z.boolean().default(false), sure: z.boolean().optional(), parts: z.array(z.object({ due_id: id, amount: money.refine((n) => n > 0) })).max(20) }), async ({ q, req }, i) => {
    const r = await one(q, 'select crm.record_payment($1::text::uuid,$2::text::jsonb) r', [req, J(i)]);
    if (i.send && i.invoice === 'now') await one(q, 'select crm.send_invoice(md5($1::text||\':send\')::uuid,$2::text::uuid) r', [req, r.id]);
    return r;
  }),
  'payment.cancel': act(z.object({ id, reason: must(300) }), ({ q, req }, i) => one(q, 'select crm.cancel_payment($1::text::uuid,$2::text::uuid,$3::text) r', [req, i.id, i.reason])),
  'payment.useAdvance': act(z.object({ receipt_id: id, due_id: id, amount: money }), ({ q, req }, i) => one(q, 'select crm.use_advance($1::text::uuid,$2::text::uuid,$3::text::uuid,$4::text::numeric) r', [req, i.receipt_id, i.due_id, i.amount])),
  'invoice.send': act(z.object({ receipt_id: id }), ({ q, req }, i) => one(q, 'select crm.send_invoice($1::text::uuid,$2::text::uuid) r', [req, i.receipt_id])),
  'invoice.make': act(z.object({ receipt_id: id }), ({ q, req }, i) => one(q, 'select crm.invoice_for($1::text::uuid,$2::text::uuid) r', [req, i.receipt_id])),
  'due.add': act(z.object({ client_id: id, project_id: opt(id), name: must(120), amount: money, due_on: opt(day) }), ({ q, req }, i) => one(q, 'select crm.add_due($1::text::uuid,$2::text::uuid,$3::text::uuid,$4::text,$5::text::numeric,$6::text::date) r', [req, i.client_id, i.project_id, i.name, i.amount, i.due_on])),
  'due.cancel': act(z.object({ id, reason: must(300) }), ({ q, req }, i) => one(q, 'select crm.cancel_due($1::text::uuid,$2::text::uuid,$3::text) r', [req, i.id, i.reason])),
  'expense.add': act(z.object({ category: must(60), details: opt(txt(300)), amount: money.refine((n) => n > 0, 'Write the amount first'), spent_on: day, method: opt(txt(40)), project_id: opt(id), bill_url: opt(z.string().trim().url().startsWith('https://')), source: opt(z.enum(SOURCES)) }), async ({ q }, i) =>
    (await q('insert into crm.expenses(category,details,amount,spent_on,method,project_id,bill_url,source) values ($1::text,$2::text,$3::text::numeric,$4::text::date,$5::text,$6::text::uuid,$7::text,$8::text) returning id::text, version', [i.category, i.details, i.amount, i.spent_on, i.method, i.project_id, i.bill_url, i.source]))[0]),
  'expense.edit': act(editInput({ category: must(60), details: opt(txt(300)), amount: money, spent_on: day, method: opt(txt(40)), project_id: opt(id), bill_url: opt(txt(500)) }), (c, i) => edit(c, 'expenses', { category: T, details: T, amount: N, spent_on: D, method: T, project_id: U, bill_url: T }, i)),

  // settings
  'team.save': act(z.object({ id: opt(id), name: must(120), email: z.string().trim().toLowerCase().email('This email looks wrong'), roles: z.array(z.enum(['super_admin', 'sales', 'researcher', 'project_lead', 'maker', 'accounts'])).min(1, 'Choose at least one role') }),
    ({ q, req }, i) => one(q, 'select crm.save_member($1::text::uuid,$2::text::uuid,$3::text,$4::text,(select array_agg(x) from jsonb_array_elements_text($5::text::jsonb) x)) r', [req, i.id, i.name, i.email, J(i.roles)])),
  'team.remove': act(z.object({ id, give_to: id }), ({ q, req }, i) => one(q, 'select crm.remove_member($1::text::uuid,$2::text::uuid,$3::text::uuid) r', [req, i.id, i.give_to])),
  'price.add': act(z.object({ service: must(80), section: opt(txt(80)), name: must(200), price: money, billing: z.enum(['One-time', 'Setup', 'Monthly']), description: opt(txt(500)) }), async ({ q }, i) =>
    (await q('insert into crm.price_items(service,name,price,billing,description,sort,section) values ($1::text,$2::text,$3::text::numeric,$4::text,$5::text,999,$6::text) returning id::text, version', [i.service, i.name, i.price, i.billing, i.description, i.section]))[0]),
  'price.edit': act(editInput({ service: must(80), section: opt(txt(80)), billing: z.enum(['One-time', 'Setup', 'Monthly']), name: must(200), price: money, description: opt(txt(500)), active: z.boolean(), sort: z.number().int() }), (c, i) => edit(c, 'price_items', { service: T, section: T, billing: T, name: T, price: N, description: T, active: B, sort: I }, i)),
  'setting.save': act(z.discriminatedUnion('key', [
    z.object({ key: z.literal('gst_pct'), value: z.coerce.number().min(0).max(28) }), z.object({ key: z.literal('gst_number'), value: opt(z.string().trim().toUpperCase().regex(/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/, 'This GST number looks wrong')) }),
    z.object({ key: z.literal('sales_goal_month'), value: money }), z.object({ key: z.literal('research_goal_day'), value: z.coerce.number().int().min(1).max(500) }), z.object({ key: z.literal('emails_per_day'), value: z.coerce.number().int().min(0).max(1500) }), z.object({ key: z.literal('quote_valid_days'), value: z.coerce.number().int().min(1).max(90) }),
    z.object({ key: z.literal('test_email'), value: opt(z.string().trim().toLowerCase().email('This email looks wrong')) }), z.object({ key: z.literal('company_address'), value: must(300) }), z.object({ key: z.literal('company_phone'), value: opt(txt(30)) }), z.object({ key: z.literal('sign_name'), value: opt(txt(120)) }), z.object({ key: z.literal('upi_name'), value: opt(txt(80)) }), z.object({ key: z.literal('upi_id'), value: opt(z.string().trim().regex(/^[\w.-]{2,}@[A-Za-z][\w.-]+$/, 'This UPI ID looks wrong')) }),
    z.object({ key: z.literal('reminders_on'), value: z.boolean() }), z.object({ key: z.literal('friday_on'), value: z.boolean() }), z.object({ key: z.literal('client_mails_on'), value: z.boolean() }), z.object({ key: z.literal('team_mails_on'), value: z.boolean() }), z.object({ key: z.literal('summary_on'), value: z.boolean() }), z.object({ key: z.literal('quote_followups_on'), value: z.boolean() }),
  ]), async ({ q }, i) => { const r = await q('update crm.settings set value=$2::text::jsonb where key=$1::text returning key', [i.key, J(i.value ?? null)]); if (!r.length) throw new CrmError('NOT_ALLOWED', 'Only the super admin can change this', 403); return r[0]; }),
  'template.save': act(z.object({ key: must(40), subject: must(200), body: must(8000) }), async ({ q }, i) => { const r = await q('update crm.templates set subject=$2::text, body=$3::text where key=$1::text returning key', [i.key, i.subject, i.body]); if (!r.length) throw new CrmError('NOT_ALLOWED', 'Only the super admin can change this', 403); return r[0]; }),
  'template.own': act(z.object({ key: opt(z.string().regex(/^my_/)), kind: z.enum(['Outreach', 'Client']), name: must(80), subject: must(200), body: must(8000) }), async ({ q }, i) => ({ key: await one(q, 'select crm.save_template($1::text,$2::text,$3::text,$4::text,$5::text) r', [i.key, i.kind, i.name, i.subject, i.body]) })),
  'template.remove': act(z.object({ key: must(40) }), async ({ q }, i) => { await q('select crm.drop_template($1::text)', [i.key]); return { ok: true }; }),
  /** A new secret key for forms and other tools that send leads in. Shown once; only its fingerprint is saved. The old key stops. */
  'leadKey.new': act(z.object({ sure: z.literal(true) }), async ({ q }) => { const key = 'lead_' + crypto.randomBytes(24).toString('base64url'); const r = await q("update crm.settings set value=to_jsonb($1::text) where key='lead_key_hash' returning key", [linkHash(key)]); if (!r.length) throw new CrmError('NOT_ALLOWED', 'Only the super admin can change this', 403); return { key }; }),
  'leadKey.off': act(z.object({ sure: z.literal(true) }), async ({ q }) => { const r = await q("update crm.settings set value='null'::jsonb where key='lead_key_hash' returning key", []); if (!r.length) throw new CrmError('NOT_ALLOWED', 'Only the super admin can change this', 403); return { ok: true }; }),
  'row.remove': act(z.object({ table: z.enum(['people', 'companies', 'quotes', 'tasks', 'checklist', 'expenses', 'price_items', 'clients', 'client_users', 'projects']), id, people: z.enum(['keep', 'delete']).optional() }), async ({ q }, i) => {
    if (i.table === 'companies') { const p = await q('select id::text from crm.people where company_id=$1::text::uuid and deleted_at is null', [i.id]);
      if (p.length && !i.people) throw new CrmError('HAS_PEOPLE', `This company has ${p.length} ${p.length === 1 ? 'person' : 'people'}. Choose what happens to them`, 409, String(p.length));
      if (i.people === 'keep') await q('update crm.people set company_id=null where company_id=$1::text::uuid', [i.id]); else for (const x of p as any[]) await q("select crm.remove_row('people',$1::text::uuid)", [x.id]); }
    await q('select crm.remove_row($1::text,$2::text::uuid)', [i.table, i.id]); return { ok: true };
  }),
  'row.bringBack': act(z.object({ table: must(40), id }), async ({ q }, i) => { await q('select crm.bring_back($1::text,$2::text::uuid)', [i.table, i.id]); return { ok: true }; }),
};
export type ActionName = keyof typeof actions;
export type ActionInput<N extends ActionName> = z.input<(typeof actions)[N]['input']>;

export async function runAction(q: Q, me: Me, name: string, req: string, input: unknown) {
  const a = (Object.prototype.hasOwnProperty.call(actions, name) ? (actions as any)[name] : null) as Action | null;
  if (!a) throw new CrmError('GONE', 'Unknown action', 404);
  if (!id.safeParse(req).success) throw new CrmError('NEEDS_ID', 'Press the button again');
  const p = a.input.safeParse(input);
  if (!p.success) { const e = p.error.issues[0]; throw new CrmError('WRONG_INPUT', e.message, 400, e.path.join('.')); }
  return a.run({ q, me, req }, p.data);
}
