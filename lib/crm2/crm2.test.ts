import { randomUUID as uid } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { actions, type ActionInput, type ActionName, runAction } from './actions';
import { __setDbForTests, openLocal } from './db';
import { toCrmError } from './errors';
import { openQuote, portalDo, portalHome, quoteDo } from './portal';
import { reads, runRead } from './reads';
import { asClient, asNobody, asTeam, codeHash, makeToken, openClientSession, openTeamSession } from './session';

let d: Awaited<ReturnType<typeof openLocal>>;
const WHO = { owner: 'ritesh', sales: 'asha', research: 'riya', lead: 'vikram', maker: 'aman', accounts: 'neha' } as const;
type Who = keyof typeof WHO;
const T = {} as Record<Who, string>;
const act = <N extends ActionName>(w: Who, a: N, input: ActionInput<N>, id: string = uid()) => asTeam(T[w], (q, me) => runAction(q, me, a, id, input));
const get = (w: Who, r: keyof typeof reads, i: any = {}) => asTeam(T[w], (q, me) => runRead(q, me, r, i));
const code = async (p: Promise<any>) => { try { await p; return 'allowed'; } catch (e) { return toCrmError(e).code; } };
const idOf = async (sql: string) => ((await d.root(sql))[0] as any).id as string;

beforeAll(async () => {
  process.env.CRM2_ENABLED = 'true';
  d = await openLocal(); __setDbForTests(d);
  for (const w of Object.keys(WHO) as Who[]) T[w] = (await openTeamSession(`${WHO[w]}@adspeek.example`))!;
}, 60000);
afterAll(async () => { __setDbForTests(undefined); await d.end(); });

describe('login', () => {
  it('unknown email gets nothing', async () => expect(await openTeamSession('x@y.zz')).toBeNull());
  it('a wrong or old token is refused', async () => {
    expect(await code(asTeam('nope', async () => 1))).toBe('SIGN_IN');
    expect(await code(asTeam(await makeToken('team', 'asha@adspeek.example', 99), async () => 1))).toBe('SIGN_IN');
    expect(await code(asTeam(await makeToken('client', 'asha@adspeek.example', 1), async () => 1))).toBe('SIGN_IN');
  });
});

describe('every page opens for the right role and is closed for the others', () => {
  const open: Partial<Record<keyof typeof reads, Who[]>> = {
    'leads.summary': ['owner', 'sales', 'research'], 'leads.people': ['owner', 'sales', 'research'], 'leads.companies': ['owner', 'sales', 'research'], 'find.next': ['owner', 'sales', 'research'],
    'quotes.list': ['owner', 'sales', 'accounts'], 'quotes.form': ['owner', 'sales', 'accounts'], 'projects.list': ['owner', 'sales', 'lead', 'maker', 'accounts'], 'projects.monthly': ['owner', 'sales', 'lead', 'maker', 'accounts'],
    'tasks.list': ['owner', 'lead', 'maker'], 'payments.collect': ['owner', 'sales', 'accounts'], 'payments.received': ['owner', 'sales', 'accounts'], 'payments.form': ['owner', 'accounts'], 'expenses.list': ['owner', 'accounts'], 'reports.month': ['owner', 'accounts'],
    'settings.team': ['owner'], 'settings.access': ['owner'], 'settings.prices': ['owner'], 'settings.messages': ['owner'], 'settings.history': ['owner'], me: ['owner', 'sales', 'research', 'lead', 'maker', 'accounts'], overview: ['owner', 'sales', 'research', 'lead', 'maker', 'accounts'], 'clients.list': ['owner', 'sales', 'lead', 'maker', 'accounts'],
  };
  for (const [r, who] of Object.entries(open)) for (const w of Object.keys(WHO) as Who[])
    it(`${r} for ${w}`, async () => expect(await code(get(w, r as any))).toBe(who!.includes(w) ? 'allowed' : 'NOT_ALLOWED'));
  it('single pages', async () => {
    const p = await idOf("select id::text from crm.projects where stage='Build'"); const c = await idOf("select client_id::text as id from crm.projects where stage='Build'"); const q = await idOf("select id::text from crm.quotes where status='Accepted' limit 1");
    for (const w of ['owner', 'lead', 'maker', 'sales', 'accounts'] as Who[]) expect((await get(w, 'projects.one', { id: p })).project.id).toBe(p);
    expect((await get('lead', 'projects.one', { id: p })).money).toBeNull(); expect((await get('lead', 'projects.one', { id: p })).gates.length).toBe(3);
    expect(JSON.stringify(await get('lead', 'overview'))).not.toMatch(/"(amount|total|paid)"/); expect(JSON.stringify(await get('maker', 'projects.one', { id: p }))).not.toMatch(/@kairohome|"amount"/);
    expect((await get('owner', 'clients.one', { id: c })).dues.length).toBe(4); expect((await get('owner', 'quotes.one', { id: q })).items.length).toBeGreaterThan(0);
    expect((await get('sales', 'leads.person', { id: await idOf("select id::text from crm.people where name='Emily Carter'") })).person.company).toBe('Harbour & Pine');
    expect((await get('sales', 'leads.company', { id: await idOf("select id::text from crm.companies where name='Harbour & Pine'") })).people.length).toBe(3);
    expect((await get('maker', 'tasks.one', { id: await idOf("select id::text from crm.tasks where status='Doing'") })).task.business).toBe('Kairo Home');
    for (const r of ['team.names', 'leads.uploads', 'leads.email', 'settings.deleted', 'pulse'] as const) await get('owner', r);
    expect((await get('owner', 'download', { what: 'people' })).length).toBeGreaterThan(80); expect(await code(get('sales', 'download', { what: 'people' }))).toBe('NOT_ALLOWED');
  });
});

describe('leads', () => {
  it('filters, search and pages', async () => {
    const a = await get('owner', 'leads.people'); expect(a.rows.length).toBe(25); expect(a.total).toBeGreaterThan(80);
    const b = await get('owner', 'leads.people', { page: 2 }); expect(b.rows[0].id).not.toBe(a.rows[0].id);
    expect((await get('owner', 'leads.people', { q: 'emily' })).total).toBe(1); expect((await get('owner', 'leads.people', { q: '100%' })).total).toBe(0);
    expect((await get('owner', 'leads.people', { stage: 'Lost' })).total).toBe(1); expect((await get('owner', 'leads.people', { source: 'Apollo,LinkedIn', country: 'United States' })).total).toBe(3);
  });
  it('one press saves once, the same email is refused', async () => {
    const id = uid(); const i = { name: 'New One', email: 'new@one.example', source: 'Website' as const };
    const [a, b] = await Promise.all([act('sales', 'person.add', i, id), act('sales', 'person.add', i, id)]); expect(a.id).toBe(b.id);
    expect(await code(act('sales', 'person.add', i))).toBe('ALREADY_THERE'); expect(await code(act('sales', 'person.add', { ...i, email: 'bad' }))).toBe('WRONG_INPUT');
  });
  it('two people edit: the second one is told', async () => {
    const id = await idOf("select id::text from crm.people where name='Tom Reyes'"); const v = (await get('sales', 'leads.person', { id })).person.version;
    await act('sales', 'person.edit', { id, version: v, set: { job: 'Head' } }); expect(await code(act('owner', 'person.edit', { id, version: v, set: { job: 'Boss' } }))).toBe('CHANGED');
    expect(await code(act('sales', 'person.edit', { id, set: { stage: 'Lost' } }))).toBe('REASON'); expect(await code(act('accounts', 'person.edit', { id, set: { job: 'x' } }))).toBe('GONE');
  });
  it('search finds words in any order and a phone with spaces', async () => {
    expect((await get('owner', 'leads.people', { q: 'pine emily' })).total).toBe(1); expect((await get('owner', 'leads.people', { q: '+91 90000 00012' })).rows[0].name).toBe('Dev Malik'); expect((await get('owner', 'leads.people', { q: '9000000012' })).total).toBe(1);
    const a = await get('owner', 'search', { q: 'kairo' }); expect(a.clients.length).toBe(1); expect(a.projects.length).toBeGreaterThan(0); expect(a.quotes.length).toBeGreaterThan(0);
    const m = await get('maker', 'search', { q: 'kairo' }); expect(m.quotes.length + m.invoices.length + m.people.length).toBe(0); expect(JSON.stringify(await get('lead', 'search', { q: 'kairo' }))).not.toMatch(/"amount"|"total"/);
  });
  it('one press after a call saves the call, the date and the stage', async () => {
    const id = await idOf("select id::text from crm.people where name='Kavya Nair'"); const log = (x: any) => act('sales', 'person.log', { person_id: id, how: 'Call', ...x });
    await log({ result: 'No answer', next_on: '2027-01-05', next_step: 'Call again' }); let p = await get('sales', 'leads.person', { id });
    expect([p.person.stage, p.person.next_on, p.person.since, p.person.touches, p.person.last_touch.kind]).toEqual(['Contacted', '2027-01-05', 0, 1, 'Call']);
    await log({ result: 'Meeting booked', next_on: '2027-01-06' }); expect((await get('sales', 'leads.person', { id })).person.stage).toBe('Meeting');
    expect(await code(log({ result: 'Not interested' }))).toBe('REASON'); await log({ result: 'Not interested', lost_reason: 'Price too high' }); p = await get('sales', 'leads.person', { id });
    expect([p.person.stage, p.person.lost_reason, p.person.next_on]).toEqual(['Lost', 'Price too high', null]); expect((await get('owner', 'leads.summary')).lost.some((x: any) => x.reason === 'Price too high')).toBe(true);
    await log({ result: 'Interested', next_on: '2027-01-07' }); p = await get('sales', 'leads.person', { id }); expect([p.person.stage, p.person.lost_reason]).toEqual(['Contacted', null]);
    expect(await code(act('maker', 'person.log', { person_id: id, how: 'Call', result: 'Talked' }))).toMatch(/NOT_ALLOWED|GONE/);
    const v = (await get('owner', 'leads.people')).facets.views; expect(Number(v.never)).toBeGreaterThan(0); expect((await get('owner', 'leads.people', { view: 'never' })).total).toBe(Number(v.never)); expect((await get('owner', 'leads.people', { view: 'today' })).total).toBe(Number(v.today));
  });
  it('upload and undo', async () => {
    const u = uid(); expect((await act('research', 'people.upload', { upload_id: u, file: 'a.csv', source: 'Apollo', rows: [{ name: 'Up One', email: 'up@one.example', company: 'Up Co' }, { name: '', company: '' }] })).added).toBe(1);
    expect((await act('research', 'people.undoUpload', { upload_id: u })).removed).toBe(1); expect((await get('research', 'settings.deleted')).some((x: any) => x.name === 'Up One')).toBe(true);
  });
  it('email to many needs a role and fills the names', async () => {
    const id = await idOf("select id::text from crm.people where name='Helen Marsh'"); expect((await act('sales', 'people.email', { ids: [id], subject: 'Hi [name]', body: 'x [company]' })).queued).toBe(1);
    expect(await code(act('research', 'people.email', { ids: [id], subject: 'a', body: 'b' }))).toBe('NOT_ALLOWED'); expect(((await d.root("select subject from crm.outbox where kind='Outreach'"))[0] as any).subject).toBe('Hi Helen');
  });
  it('company with people asks first', async () => {
    const id = await idOf("select id::text from crm.companies where name='Harbour & Pine'"); expect(await code(act('sales', 'row.remove', { table: 'companies', id }))).toBe('HAS_PEOPLE'); await act('sales', 'row.remove', { table: 'companies', id, people: 'keep' });
    expect((await get('sales', 'leads.people', { q: 'Emily' })).rows[0].company).toBeNull(); await act('sales', 'row.bringBack', { table: 'companies', id });
  });
  it('many at once', async () => { const ids = ((await d.root("select id::text from crm.people where name like 'Sample Person 1%'")) as any[]).map((x) => x.id); expect((await act('owner', 'people.edit', { ids, stage: 'Ready' })).changed).toBe(ids.length); expect((await act('sales', 'people.edit', { ids, stage: 'New' })).skipped).toBe(ids.length); });
});

describe('quote to client', () => {
  it('the whole way, with the private link', async () => {
    const f = await get('sales', 'quotes.form'); const person = await idOf("select id::text from crm.people where name='Dev Malik'"); const items = f.prices.slice(0, 3).map((x: any) => ({ price_item_id: x.id, qty: 1 }));
    expect(await code(act('sales', 'quote.save', { title: 'T', person_id: person, items, discount_pct: 12 }))).toBe('REASON'); expect(await code(act('accounts', 'quote.save', { title: 'T', person_id: person, items }))).toBe('NOT_ALLOWED');
    const q = await act('sales', 'quote.save', { title: 'Malik store', person_id: person, items, discount_pct: 10 }); expect(q.total).toBe(14400);
    expect(await code(act('sales', 'quote.send', { id: q.id, subject: 's', body: 'no link' }))).toBe('WRONG_INPUT'); expect(await code(act('sales', 'quote.send', { id: q.id, subject: 's', body: '[link]' }))).toBe('NO_EMAIL');
    const s = await act('sales', 'quote.send', { id: q.id, email: false, subject: 's', body: '[link]' }); expect((await get('sales', 'quotes.one', { id: q.id })).link).toBe(s.link);
    const token = s.link.split('/portal/quote/')[1].replace('/', ''); expect((await asNobody((x) => openQuote(x, token))).total).toBe(14400); expect(await asNobody((x) => openQuote(x, 'wrong'))).toBeNull();
    expect(await code(asNobody((x) => quoteDo(x, 'accept', token, { name: 'Dev Malik', agreed: false })))).toBe('WRONG_INPUT'); const a = await asNobody((x) => quoteDo(x, 'accept', token, { name: 'Dev Malik', agreed: true })); expect(a.project_id).toBeTruthy(); expect((await asNobody((x) => quoteDo(x, 'accept', token, { name: 'Dev Malik', agreed: true }))).again).toBe(true);
  });
});

describe('money and projects', () => {
  it('payment: twice, wrong role, too much, send invoice', async () => {
    const c = await idOf("select id::text from crm.clients where business='Das Ceramics'"); const f = await get('accounts', 'payments.form', { client: c }); const due = f.dues[0]; const today = ((await d.root('select crm.today() as t'))[0] as any).t;
    const i = { client_id: c, amount: due.left, received_on: today, method: 'UPI' as const, invoice: 'now' as const, send: true, reference: 'Z1', parts: [{ due_id: due.id, amount: due.left }] };
    expect(await code(act('sales', 'payment.record', i))).toBe('NOT_ALLOWED'); expect(await code(act('accounts', 'payment.record', { ...i, parts: [{ due_id: due.id, amount: due.left + 1 }] }))).toBe('TOO_MUCH');
    const id = uid(); const [a, b] = await Promise.all([act('accounts', 'payment.record', i, id), act('accounts', 'payment.record', i, id)]); expect(a.id).toBe(b.id); expect(((await d.root("select count(*) as n from crm.outbox where kind='Invoice'"))[0] as any).n).toBe(1);
    expect(await code(act('accounts', 'payment.record', { ...i, parts: [] }))).toBe('MAYBE_TWICE'); expect(await code(act('accounts', 'payment.cancel', { id: a.id, reason: 'x' }))).toBe('NOT_ALLOWED');
  });
  it('stage gates and tasks', async () => {
    const id = await idOf("select id::text from crm.projects where stage='Content' and quote_id is not null order by created_at limit 1"); expect(await code(act('lead', 'project.move', { id, to: 'Design' }))).toBe('WAIT'); expect(await code(act('owner', 'project.move', { id, to: 'Design', reason: 'Agreed on call' }))).toBe('allowed');
    const t = await idOf("select id::text from crm.tasks where status='Doing'"); expect(await code(act('maker', 'task.edit', { id: t, set: { status: 'Stuck' } }))).toBe('REASON'); expect(await code(act('maker', 'task.edit', { id: t, set: { status: 'Done' } }))).toBe('NOT_ALLOWED'); await act('maker', 'task.edit', { id: t, set: { status: 'Ready to check' } }); await act('lead', 'task.edit', { id: t, set: { status: 'Done' } });
  });
  it('all tasks', async () => { expect((await get('lead', 'tasks.list', { mine: 'no' })).length).toBeGreaterThan((await get('lead', 'tasks.list')).length); });
  it('monthly work waits for its payment', async () => { const m = (await get('lead', 'projects.monthly'))[0].month; expect(await code(act('lead', 'month.edit', { id: m.id, set: { running: true } }))).toBe('WAIT'); await act('lead', 'month.edit', { id: m.id, set: { planned: true } }); });
});

describe('client page', () => {
  it('code login, design, ask, paid', async () => {
    const e = 'nikhil@kairohome.example'; await asNobody((q) => q('select crm.client_code($1::text,$2::text,$3::text)', [e, '123456', codeHash(e, '123456')])); expect(await openClientSession(e, '000000')).toBeNull(); const t = (await openClientSession(e, '123456'))!;
    const h = await asClient(t, portalHome); const p = h.projects[0]; const g = p.designs.find((x: any) => x.status === 'Waiting'); const go = (a: string, i: any) => asClient(t, (q) => portalDo(q, a, uid(), i));
    expect(await code(go('design', { id: g.id, ok: false }))).toBe('REASON'); await go('design', { id: g.id, ok: true }); await go('sent', { id: p.needed[0].id }); const ask = await go('ask', { project_id: p.id, body: 'Add a blog' });
    expect(await code(act('lead', 'ask.price', { id: ask.id, price: 4000 }))).toBe('NOT_ALLOWED'); await act('owner', 'ask.price', { id: ask.id, price: 4000 }); expect((await go('answer', { id: ask.id, ok: true })).status).toBe('Agreed'); const due = (await asClient(t, portalHome)).payments.find((x: any) => x.name.startsWith('Extra')); await go('paid', { id: due.id, reference: 'UTR1' });
    expect((await get('accounts', 'overview')).says.length).toBe(1); expect(await code(asTeam(t, async () => 1))).toBe('SIGN_IN');
  });
});

describe('settings', () => {
  it('only the super admin', async () => {
    expect(await code(act('sales', 'setting.save', { key: 'sales_goal_month', value: 1 }))).toBe('NOT_ALLOWED'); await act('owner', 'setting.save', { key: 'gst_pct', value: 18 }); expect(await code(act('owner', 'setting.save', { key: 'gst_number', value: 'ABC' }))).toBe('WRONG_INPUT'); await act('owner', 'template.save', { key: 'first', subject: 'a', body: 'b' });
    expect(await code(act('sales', 'template.save', { key: 'first', subject: 'a', body: 'b' }))).toBe('NOT_ALLOWED'); expect(await code(act('owner', 'constructor' as any, {} as any))).toBe('GONE');
  });
  it('role change works on the next click', async () => {
    const id = await idOf("select id::text from crm.members where name='Riya Das'"); await act('owner', 'team.save', { id, name: 'Riya Das', email: 'riya@adspeek.example', roles: ['researcher', 'sales'] }); expect(await code(get('research', 'leads.people'))).toBe('SIGN_IN'); T.research = (await openTeamSession('riya@adspeek.example'))!; expect(await code(get('research', 'quotes.list'))).toBe('allowed');
    await act('owner', 'team.remove', { id, give_to: await idOf("select id::text from crm.members where name='Asha Mehta'") }); expect(await openTeamSession('riya@adspeek.example')).toBeNull();
  });
  it('every action checks its input', () => { for (const a of Object.values(actions)) expect(a.input.safeParse({}).success).toBe(false); });
});
