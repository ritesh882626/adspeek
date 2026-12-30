import { randomUUID as uid } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type ActionInput, type ActionName, runAction } from './actions';
import { __setDbForTests, openLocal } from './db';
import { doorKeyOk, doorLead } from './door';
import { toCrmError } from './errors';
import { portalDo, portalHome, quoteDo } from './portal';
import { reads, runRead } from './reads';
import { asClient, asNobody, asTeam, codeHash, openClientSession, openTeamSession } from './session';

let d: Awaited<ReturnType<typeof openLocal>>;
const WHO = { owner: 'ritesh', sales: 'asha', lead: 'vikram', maker: 'aman', accounts: 'neha' } as const;
type Who = keyof typeof WHO;
const T = {} as Record<Who, string>;
const act = <N extends ActionName>(w: Who, a: N, input: ActionInput<N>, id: string = uid()) => asTeam(T[w], (q, me) => runAction(q, me, a, id, input)) as Promise<any>;
const get = (w: Who, r: keyof typeof reads, i: any = {}) => asTeam(T[w], (q, me) => runRead(q, me, r, i)) as Promise<any>;
const code = async (p: Promise<any>) => { try { await p; return 'allowed'; } catch (e) { return toCrmError(e).code; } };
const one = async (sql: string) => (await d.root(sql))[0] as any;
const n = async (sql: string) => Number((await one(`select count(*)::int as n from ${sql}`)).n);
const today = async (plus = 0) => (await one(`select to_char(crm.today()+${plus},'YYYY-MM-DD') as d`)).d as string;
const mails = (like: string) => n(`crm.outbox where dedupe_key like '${like}'`);

beforeAll(async () => { process.env.CRM2_ENABLED = 'true'; d = await openLocal(); __setDbForTests(d); for (const w of Object.keys(WHO) as Who[]) T[w] = (await openTeamSession(`${WHO[w]}@adspeek.example`))!; }, 60000);
afterAll(async () => { __setDbForTests(undefined); await d.end(); });

describe('quotes', () => {
  let id = '';
  it('sales keeps a special price and an own item the owner put in, but cannot make one', async () => {
    const person = (await get('sales', 'leads.people', { q: 'Emily' })).rows[0].id; const p = (await get('sales', 'quotes.form')).prices[0];
    const a = await act('sales', 'quote.save', { title: 'Edit me', person_id: person, items: [{ price_item_id: p.id, qty: 1 }] }); id = a.id;
    const b = await act('owner', 'quote.save', { id, title: 'Edit me', person_id: person, items: [{ price_item_id: p.id, name: 'Special name', qty: 1, unit_price: 5000, billing: 'Monthly' }, { name: 'Own work', qty: 1, unit_price: 700, billing: 'One-time' }] }); expect([b.monthly, b.total]).toEqual([5000, 700]);
    const its = (await get('sales', 'quotes.one', { id })).items; const back = its.map((x: any) => ({ price_item_id: x.price_item_id, name: x.name, qty: 2 }));
    const c = await act('sales', 'quote.save', { id, title: 'Edit me', person_id: person, items: back }); expect([c.monthly, c.total]).toEqual([10000, 1400]);
    expect(await code(act('sales', 'quote.save', { id, title: 'x', person_id: person, items: [{ name: 'My own', qty: 1, unit_price: 5 }] }))).toBe('PRICE_LIST');
  });
  it('the chosen end date is kept, and the lead gets a follow-up date', async () => {
    const until = await today(20); await act('sales', 'quote.send', { id, subject: 'Hi', body: '[link] until [date]', valid_until: until });
    const q = (await get('sales', 'quotes.one', { id })).quote; expect(String(q.valid_until).slice(0, 10)).toBe(until); const p = (await get('sales', 'leads.person', { id: q.person_id })).person; expect(p.next_step).toMatch(/Ask about quote/); expect(p.days).toBe(2);
    expect(await code(act('sales', 'quote.send', { id, subject: 'Hi', body: '[link]', valid_until: '2020-01-01' }))).toBe('DATE');
  });
  it('an accepted quote starts the right list, tasks and welcome mail for its service', async () => {
    const person = (await get('sales', 'leads.people', { q: 'Tom Reyes' })).rows[0]; const ad = await act('owner', 'price.add', { service: 'Meta Ads', section: 'Leads', name: 'Setup · Leads', price: 9000, billing: 'Setup' });
    const q = await act('sales', 'quote.save', { title: 'Ads setup', person_id: person.id, items: [{ price_item_id: ad.id, qty: 1 }] }); if (!person.email) await act('sales', 'person.edit', { id: person.id, set: { email: 'tom@reyes.example' } });
    const s = await act('sales', 'quote.send', { id: q.id, subject: 'x', body: '[link]' }); const r = await asNobody((x) => quoteDo(x, 'accept', s.link.split('/portal/quote/')[1].replace('/', ''), { name: 'Tom Reyes', agreed: true })) as any;
    const pj = (await get('owner', 'projects.one', { id: r.project_id })); expect(pj.project.service).toBe('Meta Ads'); expect(pj.checklist.some((k: any) => /pixel/i.test(k.name))).toBe(true); expect(pj.checklist.some((k: any) => /Product list/.test(k.name))).toBe(false); expect(pj.tasks.length).toBe(2); expect(pj.project.lead).toBe('Vikram Rao');
    expect(await mails(`welcome:${r.project_id}`)).toBe(1); expect((await get('owner', 'clients.one', { id: r.client_id })).story.length).toBeGreaterThan(2);
  });
});

describe('an older client who already paid everything', () => {
  const old = async (x: any = {}) => ({ client: { business: 'Purana Store', person: 'Mohan Lal', email: 'mohan@purana.example' }, work: 'Shopify store', service: 'Shopify store' as const, stage: 'Closed' as const, finished_on: await today(-90), price: 40000, payments: [{ amount: 15000, on: await today(-120), method: 'UPI' as const }, { amount: 25000, on: await today(-90), method: 'UPI' as const, invoice: 'OLD-7' }], ...x });
  it('one step saves client, project, price and payments; nothing is owed, nothing is sent', async () => {
    const before = await n('crm.outbox'); const key = uid(); const i = await old(); const r = await act('owner', 'client.oldWork', i, key); expect((await act('owner', 'client.oldWork', i, key)).client_id).toBe(r.client_id); expect(Number(r.left)).toBe(0);
    const c = await get('owner', 'clients.one', { id: r.client_id }); expect([c.client.status, c.projects.length, c.projects[0].stage, c.dues.length, c.dues[0].status, c.receipts.length]).toEqual(['Past', 1, 'Closed', 1, 'Paid', 2]);
    expect(c.receipts.map((x: any) => x.invoice).sort()).toEqual(['OLD-7', null]); expect(await n('crm.outbox')).toBe(before);
    expect((await get('accounts', 'payments.received', { view: 'noinvoice', q: 'Purana' })).total).toBe(0); expect(await n(`crm.tasks where project_id='${r.project_id}'`)).toBe(0);
    const more = await act('accounts', 'client.oldWork', { client_id: r.client_id, work: 'Second work', stage: 'Support', finished_on: await today(-3), price: 1000, payments: [{ amount: 400, on: await today(-3), method: 'Cash' }] }); expect(Number(more.left)).toBe(600);
    expect((await get('owner', 'clients.one', { id: r.client_id })).client.status).toBe('Active');
  });
  it('wrong numbers and other roles are refused, and nothing half is left', async () => {
    const c = await n('crm.clients'); expect(await code(act('owner', 'client.oldWork', await old({ client: { business: 'B', person: 'B' }, price: 100 })))).toBe('SPLIT'); expect(await code(act('sales', 'client.oldWork', await old()))).toBe('NOT_ALLOWED'); expect(await code(act('owner', 'client.oldWork', await old({ payments: [] })))).toBe('ALREADY_THERE');
    expect(await code(act('owner', 'client.oldWork', await old({ client: { business: 'Q', person: 'Q' }, payments: [{ amount: 5, on: await today(2), method: 'UPI' }] })))).toBe('DATE'); expect(await n('crm.clients')).toBe(c);
  });
});

describe('meetings', () => {
  it('plan, invite, change, finish: the lead moves with it', async () => {
    const p = (await get('sales', 'leads.people', { q: 'Dev Malik' })).rows[0]; const day = await today(1);
    expect(await code(act('sales', 'meeting.save', { title: 'Call', day, time: '15:30', place: 'Phone', person_id: p.id, invite: true }))).toBe('NO_EMAIL');
    const m = await act('sales', 'meeting.save', { title: 'First call', day, time: '15:30', place: 'Phone', person_id: p.id }); let x = await get('sales', 'leads.person', { id: p.id }); expect([x.person.stage, x.person.days, x.meetings[0].time, x.meetings[0].day]).toEqual(['Meeting', 1, '15:30', day]);
    await act('sales', 'person.edit', { id: p.id, set: { email: 'dev@malik.example' } }); await act('sales', 'meeting.save', { id: m.id, title: 'First call', day, time: '16:00', place: 'Google Meet', link: 'https://meet.google.com/abc', invite: true });
    const o = await one(`select subject, body from crm.outbox where dedupe_key like 'meet:${m.id}:%'`); expect(o.subject).toMatch(/4:00 PM India time/); expect(o.body).toMatch(/meet.google.com/); expect(o.body).not.toMatch(/\[/);
    expect((await get('sales', 'meetings.list')).rows.some((r: any) => r.id === m.id)).toBe(true); expect((await get('maker', 'meetings.list', { view: 'all', q: 'Dev Malik' })).total).toBe(0); expect(await code(act('maker', 'meeting.end', { id: m.id, status: 'Done' }))).toBe('NOT_ALLOWED');
    await act('sales', 'meeting.end', { id: m.id, status: 'Done', notes: 'Wants 40 products', next_on: await today(3) }); x = await get('sales', 'leads.person', { id: p.id }); expect(x.person.days).toBe(3); expect(x.notes[0].body).toMatch(/40 products/); expect(await code(act('sales', 'meeting.end', { id: m.id, status: 'Done' }))).not.toBe('SIGN_IN');
    expect(await code(act('sales', 'meeting.save', { id: m.id, title: 'x', day, time: '10:00', place: 'Phone' }))).toBe('LOCKED'); expect(await code(act('maker', 'meeting.save', { title: 'x', day, time: '10:00', place: 'Phone', person_id: p.id }))).toBe('NOT_ALLOWED');
  });
});

describe('messages and own templates', () => {
  it('fills the names, saves it in the history, stops for people who said no', async () => {
    const p = (await get('sales', 'leads.people', { q: 'Emily' })).rows[0]; await act('sales', 'mail.send', { person_id: p.id, subject: 'Hi [name]', body: 'For [company]' }); expect((await one("select body from crm.outbox where subject='Hi Emily'")).body).toBe('For Harbour & Pine'); expect((await get('sales', 'leads.person', { id: p.id })).notes[0].body).toBe('Hi Emily');
    await act('sales', 'person.edit', { id: p.id, set: { do_not_contact: true } }); expect(await code(act('sales', 'mail.send', { person_id: p.id, subject: 'x', body: 'y' }))).toBe('STOP'); await act('sales', 'person.edit', { id: p.id, set: { do_not_contact: false } });
    const c = await one("select id::text from crm.clients where business='Kairo Home'"); await act('owner', 'mail.send', { client_id: c.id, subject: 'Hi [name]', body: '[link]' }); expect(await code(act('maker', 'mail.send', { client_id: c.id, subject: 'x', body: 'y' }))).toBe('NOT_ALLOWED');
    const f = await get('owner', 'mail.form', { client: c.id }); expect(f.templates.length).toBeGreaterThanOrEqual(6); for (const t of f.templates) expect(t.kind).not.toBe('Outreach');
  });
  it('own templates can be made, changed and removed; the portal texts stay', async () => {
    const { key } = await act('owner', 'template.own', { kind: 'Client', name: 'Diwali', subject: 'Happy Diwali', body: 'Hello [name]' }); await act('owner', 'template.own', { key, kind: 'Client', name: 'Diwali', subject: 'New', body: 'Hello' }); expect((await get('owner', 'settings.messages')).templates.find((t: any) => t.key === key).subject).toBe('New');
    await act('owner', 'template.remove', { key }); expect(await code(act('owner', 'template.remove', { key: 'invoice' }))).toBe('NEVER'); expect(await code(act('sales', 'template.own', { kind: 'Client', name: 'x', subject: 'x', body: 'x' }))).toBe('NOT_ALLOWED');
  });
  it('every ready text only uses words the portal can fill', async () => { for (const t of (await d.root('select key, subject||body as x from crm.templates')) as any[]) for (const w of t.x.match(/\[[a-z]+\]/g) ?? []) expect(['[name]', '[company]', '[business]', '[link]', '[date]', '[amount]', '[work]', '[number]', '[note]', '[title]', '[time]', '[place]', '[days]'], t.key).toContain(w); });
});

describe('projects are joined up', () => {
  let pid = '', cid = ''; const v = async () => (await get('owner', 'projects.one', { id: pid })).project;
  const go = async (w: Who, to: any, reason?: string) => act(w, 'project.move', { id: pid, version: (await v()).version, to, reason });
  it('a project made by hand gets its list and tasks; design mail, answer by phone, second payment', async () => {
    cid = (await one("select id::text from crm.clients where business='Kairo Home'")).id; const lead = (await one("select id::text from crm.members where name='Vikram Rao'")).id;
    pid = (await act('owner', 'project.add', { client_id: cid, name: 'New site', lead_id: lead, service: 'Website' })).id; let x = await get('lead', 'projects.one', { id: pid }); expect([x.checklist.length, x.tasks.length]).toEqual([6, 2]);
    for (const k of x.checklist) await act('lead', 'check.edit', { id: k.id, set: { status: 'Done' } }); await go('lead', 'Design'); await act('lead', 'project.edit', { id: pid, set: { paused: true, pause_reason: 'Holiday' } }); expect(await code(go('lead', 'Build'))).toBe('WAIT'); await act('lead', 'project.edit', { id: pid, set: { paused: false } });
    await d.root(`insert into crm.dues(client_id,project_id,name,amount,gate) values ('${cid}','${pid}','Second',500,'Build')`);
    const g = await act('lead', 'design.send', { project_id: pid, name: 'Home', link: 'https://figma.com/x' }); expect(await mails(`design:${g.id}`)).toBe(1); expect(await code(act('maker', 'design.answer', { id: g.id, ok: true }))).toBe('NOT_ALLOWED');
    await act('lead', 'design.answer', { id: g.id, ok: true }); expect((await one(`select due_on is not null as ok from crm.dues where project_id='${pid}'`)).ok).toBe(true); expect(await code(go('lead', 'Build'))).toBe('WAIT'); await go('owner', 'Build', 'They pay tomorrow');
  });
  it('the owner skips the design: the second payment still gets a date', async () => {
    const p2 = (await act('owner', 'project.add', { client_id: cid, name: 'Skip' })).id; await d.root(`insert into crm.dues(client_id,project_id,name,amount,gate) values ('${cid}','${p2}','Second',500,'Build')`);
    for (const to of ['Design', 'Build'] as const) await act('owner', 'project.move', { id: p2, to, reason: 'Fast' }); expect((await one(`select due_on is not null as ok from crm.dues where project_id='${p2}'`)).ok).toBe(true);
    await act('owner', 'project.cancel', { id: p2, reason: 'Stopped' }); expect((await get('owner', 'projects.one', { id: p2 })).project.stage).toBe('Cancelled'); await act('owner', 'project.restore', { id: p2 }); expect((await get('owner', 'projects.one', { id: p2 })).project.stage).toBe('Build'); expect((await one(`select cancelled_at is null as ok from crm.dues where project_id='${p2}'`)).ok).toBe(true); expect(await code(act('lead', 'project.restore', { id: p2 }))).toBe('NOT_ALLOWED');
  });
  it('tasks tell the right person', async () => {
    const aman = (await one("select id::text from crm.members where name='Aman Verma'")).id; const t = await act('lead', 'task.add', { project_id: pid, title: 'Footer', assignee_id: aman }); expect(await mails(`task:${t.id}:%`)).toBe(1); await act('maker', 'task.edit', { id: t.id, set: { status: 'Stuck', note: 'No logo' } });
    expect((await one(`select to_email from crm.outbox where dedupe_key like 'task:${t.id}:%' and subject like 'Stuck%'`)).to_email).toBe('vikram@adspeek.example'); await d.root(`update crm.tasks set status='Done' where project_id='${pid}'`);
  });
  it('the client says yes to the finished work on his own page, only then it can launch', async () => {
    await go('lead', 'Approve'); expect(await mails(`check:${pid}:%`)).toBe(1); expect(await code(go('lead', 'Launch'))).toBe('WAIT');
    const e = (await one(`select email from crm.client_users where client_id='${cid}' and main_approver limit 1`)).email; await asNobody((q) => q('select crm.client_code($1::text,$2::text,$3::text)', [e, '123456', codeHash(e, '123456')])); const c = (await openClientSession(e, '123456'))!;
    const say = (i: any) => asClient(c, (q) => portalDo(q, 'work', uid(), i)); expect(await code(say({ id: pid, ok: false }))).toBe('REASON'); await say({ id: pid, ok: false, comment: 'Bigger logo' }); expect(await n(`crm.tasks where project_id='${pid}' and title like 'Client asks: Bigger logo'`)).toBe(1); await d.root(`update crm.tasks set status='Done' where project_id='${pid}'`);
    await say({ id: pid, ok: true }); expect(((await asClient(c, (q) => portalHome(q))) as any).projects.find((x: any) => x.id === pid).store_ok_at).toBeTruthy(); expect(await code(say({ id: (await one(`select id::text from crm.projects where client_id<>'${cid}' limit 1`)).id, ok: true }))).toBe('NOT_ALLOWED'); await go('lead', 'Launch');
    await d.root(`update crm.dues set paid=amount where project_id='${pid}'`); await go('lead', 'Support'); expect(await mails(`live:${pid}`)).toBe(1); expect((await get('lead', 'projects.one', { id: pid })).history.length).toBeGreaterThan(8);
  });
  it('project lead and designer still see no amounts', async () => { for (const w of ['lead', 'maker'] as Who[]) expect(JSON.stringify(await get(w, 'overview'))).not.toMatch(/"(amount|total|paid)"/); expect((await get('lead', 'projects.one', { id: pid })).money).toBeNull(); });
});

describe('companies filter', () => {
  it('filters join together and the counts are right', async () => {
    const f = await get('owner', 'leads.companyFacets'); const all = (await get('owner', 'leads.companies')).total; expect(f.country.reduce((s: number, x: any) => s + Number(x.n), 0)).toBe(Number(all)); const c = f.country[0];
    expect(Number((await get('owner', 'leads.companies', { country: c.k })).total)).toBe(Number(c.n)); expect(Number((await get('owner', 'leads.companies', { country: f.country.map((x: any) => x.k).join('|') })).total)).toBe(Number(all));
    const some = Number((await get('owner', 'leads.companies', { people: 'some' })).total), none = Number((await get('owner', 'leads.companies', { people: 'none' })).total); expect(some + none).toBe(Number(all)); expect(some).toBe(Number(f.some));
    for (const r of (await get('owner', 'leads.companies', { has: 'website', country: 'India', sort: 'name' })).rows) { expect(r.website).toBeTruthy(); expect(r.country).toBe('India'); } expect((await get('owner', 'leads.companies', { stage: 'Won' })).total).toBeGreaterThan(0); expect(await code(get('lead', 'leads.companyFacets'))).toBe('NOT_ALLOWED');
  });
});

describe('leads from outside and the morning job', () => {
  it('a form lead comes in once, with an owner and a mail; a wrong key is refused', async () => {
    const a = await doorLead({ name: 'Walk In', phone: '+91 91234 56789', company: 'Walk Co', source: 'Meta ads', note: 'Needs a store' }); const p = (await get('sales', 'leads.person', { id: a.id })); expect([p.person.owner, p.person.stage, p.person.source, p.person.days, p.person.company]).toEqual(['Asha Mehta', 'New', 'Meta ads', 0, 'Walk Co']); expect(p.notes[0].body).toMatch(/Needs a store/);
    expect((await doorLead({ phone: '09123456789' })).again).toBe(true); expect(await n("crm.people where name='Walk In'")).toBe(1); expect(await mails(`door:${a.id}:%`)).toBeGreaterThan(0); expect(await code(doorLead({ name: 'x' }))).toBe('EMPTY');
    const { key } = await act('owner', 'leadKey.new', { sure: true }); expect(await doorKeyOk(key)).toBe(true); expect(await doorKeyOk(key + 'x')).toBe(false); await act('owner', 'leadKey.off', { sure: true }); expect(await doorKeyOk(key)).toBe(false); expect(await code(act('sales', 'leadKey.new', { sure: true }))).toBe('NOT_ALLOWED');
  });
  it('closes finished support, sends one summary each, asks about quotes only when turned on', async () => {
    await d.root("update crm.projects set support_ends=crm.today()-1 where stage='Support'"); const q = await one("select id::text from crm.quotes where status in ('Sent','Seen') and person_id in (select id from crm.people where email is not null and not do_not_contact) limit 1"); await d.root(`update crm.quotes set sent_at=now()-interval '3 days' where id='${q.id}'`);
    const run = async () => (await asNobody((x) => x('select crm.timers() as r')))[0] as any; const a = (await run()).r; expect(a.closed).toBeGreaterThan(0); expect(a.quote_mails).toBe(0); const s = await mails('day:%'); await run(); expect(await mails('day:%')).toBe(s);
    await act('owner', 'setting.save', { key: 'quote_followups_on', value: true }); expect((await run()).r.quote_mails).toBeGreaterThan(0); expect(await mails(`qf:${q.id}:%`)).toBe(1); await run(); expect(await mails(`qf:${q.id}:%`)).toBe(1); expect(await code(asTeam(T.owner, (x) => x('select crm.door_lead($1::text::jsonb)', ['{"phone":"9999999999"}'])))).toBe('NOT_ALLOWED');
  });
});
