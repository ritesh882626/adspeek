// Opens every new CRM screen as every role, on computer and phone, and checks it. Use: node scripts/crm2-screens.mjs part1|part2|...|all
// It starts its own server with sample data only. Pictures are saved in .crm2-local/shots/.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { chromium } from 'playwright';

const PORT = 3477, U = `http://localhost:${PORT}`, want = process.argv[2] || 'all', SHOTS = '.crm2-local/shots';
const on = (p) => want === 'all' || want === p;
const PEOPLE = { super_admin: 'ritesh', sales: 'asha', researcher: 'riya', project_lead: 'vikram', maker: 'aman', accounts: 'neha' };
const ALL = Object.keys(PEOPLE);
let good = 0; const bad = [];
const check = (name, ok, more = '') => { if (ok) good++; else { bad.push(`${name} ${String(more).slice(0, 300)}`); console.log('  WRONG', name, String(more).slice(0, 300)); } };

if (!process.env.CRM2_KEEP) fs.rmSync('.crm2-local', { recursive: true, force: true });
fs.mkdirSync(SHOTS, { recursive: true });
const env = { ...process.env, CRM2_ENABLED: 'true', CRM2_DB_HOST: '', CRM2_GOOGLE_URL: '', APPS_SCRIPT_URL: '', APPS_SCRIPT_TOKEN: '', LEAD_SHEET_URL: '', META_CAPI_TOKEN: '', NEXT_PUBLIC_META_PIXEL_ID: '' };
const server = spawn('npx', ['next', 'dev', '-p', String(PORT)], { env, stdio: 'ignore', detached: true });
const stop = () => { try { process.kill(-server.pid); } catch {} };
process.on('exit', stop); process.on('SIGINT', () => process.exit(1));
for (let i = 0; i < 90; i++) { try { if ((await fetch(U + '/api/crm2/local/')).ok) break; } catch {} await new Promise((r) => setTimeout(r, 1000)); if (i === 89) { console.log('The server did not start'); process.exit(1); } }

const browser = await chromium.launch();
async function person(role, phone = false) {
  const c = await browser.newContext({ viewport: phone ? { width: 365, height: 760 } : { width: 1440, height: 900 }, reducedMotion: 'reduce', timezoneId: 'Asia/Kolkata' });
  const r = await c.request.post(U + '/api/crm2/local/', { headers: { Origin: U }, data: { email: PEOPLE[role] + '@adspeek.example' } });
  if (!r.ok()) throw new Error('sample sign in failed for ' + role);
  const p = await c.newPage(); p.errors = [];
  p.on('pageerror', (e) => p.errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/favicon|Download the React/.test(m.text()) && p.errors.push(m.text()));
  p.read = async (name, q = {}) => (await (await c.request.get(`${U}/api/crm2/get/?` + new URLSearchParams({ name, ...q }))).json());
  p.act = async (action, input, id = crypto.randomUUID()) => (await (await c.request.post(U + '/api/crm2/do/', { headers: { Origin: U }, data: { action, input, id } })).json());
  return p;
}
async function look(p, name, url, { closed = false } = {}) {
  p.errors.length = 0;
  const r = await p.goto(U + url, { waitUntil: 'networkidle' }).catch((e) => ({ status: () => 0, e }));
  const text = await p.locator('body').innerText().catch(() => '');
  if (closed) { check(`${name} is closed`, /cannot open this page/i.test(text) || r.status() >= 400 || !p.url().includes(url.split('?')[0]), text.slice(0, 120)); return text; }
  check(`${name} opens`, r.status() === 200, r.status());
  check(`${name} has one h1`, (await p.locator('h1:visible').count()) === 1, await p.locator('h1:visible').count());
  check(`${name} has no error`, p.errors.length === 0, p.errors.join(' | '));
  check(`${name} shows no broken words`, !/undefined|\bNaN\b|\[object|\bnull\b|super_admin|project_lead|[0-9a-f]{8}-[0-9a-f]{4}-/.test(text), (text.match(/.{0,30}(undefined|NaN|\[object|\bnull\b|super_admin|project_lead|[0-9a-f]{8}-[0-9a-f]{4}-).{0,20}/) || [''])[0]);
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); check(`${name} does not scroll sideways`, wide <= 0, wide + 'px');
  const mute = await p.evaluate(() => [...document.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea')].filter((e) => e.offsetParent && !(e.innerText || e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.title || e.placeholder || (e.labels && e.labels.length))).slice(0, 3).map((e) => e.outerHTML.slice(0, 90))); check(`${name}: every button and box has a name`, mute.length === 0, mute.join(' '));
  await p.screenshot({ path: `${SHOTS}/${name.replace(/[^a-z0-9]+/gi, '-')}.png`, fullPage: true });
  return text;
}
async function both(role, list) { for (const phone of [false, true]) { const p = await person(role, phone); for (const [n, u, o] of list) await look(p, `${n} ${role}${phone ? ' phone' : ''}`, u, o); await p.context().close(); } }
const press = (p, name) => p.getByRole('button', { name }).first().click({ timeout: 8000 });
async function flow(name, fn) { try { await fn(); } catch (e) { check(name, false, e.message.split('\n')[0]); } }

if (on('part1')) {
  const c = await browser.newContext(); const p = await c.newPage(); await p.goto(U + '/portal/leads/people/'); check('without a login you land on sign in', p.url().includes('/portal/login')); check('sign in has the Google button', await p.getByRole('link', { name: /sign in with google/i }).count() > 0); await c.close();
  for (const r of ALL) await both(r, [['overview', '/portal/']]);
  const l = await person('project_lead'); check('lead overview has no amount', !(await look(l, 'overview lead again', '/portal/')).includes('₹'));
  const m = await person('maker'); const nav = await (async () => { await m.goto(U + '/portal/'); return m.locator('nav').first().innerText(); })().catch(() => ''); check('designer sees no Payments in the menu', !/Payments|Leads|Expenses|Settings/.test(nav), nav);
}
if (on('part2')) {
  const s = await person('sales'); const first = (await s.read('leads.people', { q: 'Harbour' })).data.rows[0]; const co = first.company_id;
  await both('sales', [['leads summary', '/portal/leads/'], ['people', '/portal/leads/people/'], ['one person', `/portal/leads/people/?person=${first.id}`], ['companies', '/portal/leads/companies/'], ['one company', `/portal/leads/companies/${co}/`], ['bulk', '/portal/leads/people/?bulk=1'], ['add lead', '/portal/leads/people/?add=1']]);
  await both('researcher', [['find people', '/portal/find/']]); for (const r of ['maker', 'accounts', 'project_lead']) await look(await person(r), 'people ' + r, '/portal/leads/people/', { closed: true });
  await flow('search works', async () => { const t = await look(s, 'people search', '/portal/leads/people/?q=Emily'); check('search shows Emily only', t.includes('Emily Carter') && !t.includes('Arjun Rao')); });
  await flow('add with a double press', async () => { await s.goto(U + '/portal/leads/people/?add=1', { waitUntil: 'networkidle' }); await s.getByLabel(/^name/i).first().fill('Double Press'); await s.getByLabel(/^email/i).first().fill('double@press.example'); const b = s.getByRole('button', { name: /^(add lead|save|add)$/i }).last(); await b.dblclick(); await s.waitForTimeout(1500); check('double press adds one person', (await s.read('leads.people', { q: 'double@press.example' })).data.total === 1); });
  await flow('bulk file', async () => { const r = await person('researcher'); await r.goto(U + '/portal/leads/people/?bulk=1', { waitUntil: 'networkidle' }); await r.locator('input[type=file]').setInputFiles('scripts/crm2-sample.csv'); for (let i = 0; i < 6 && !/Undo this upload/.test(await r.locator('body').innerText()); i++) { const n = r.getByRole('button', { name: /^(next|add \d|add people|start)/i }).last(); if (await n.count()) await n.click(); await r.waitForTimeout(1200); } check('file adds the 4 good rows', (await r.read('leads.people', { q: 'csvtest' })).data.total === 4, (await r.read('leads.people', { q: 'csvtest' })).data.total); await press(r, /undo this upload/i); await r.waitForTimeout(1200); check('undo takes them away', (await r.read('leads.people', { q: 'csvtest' })).data.total === 0); });
}
if (on('part3')) {
  const s = await person('sales'); const qs = (await s.read('quotes.list')).data.rows; const sent = qs.find((q) => q.status === 'Sent'); const cl = (await s.read('clients.list')).data.rows[0]; const who = (await s.read('leads.people', { q: 'Helen' })).data.rows[0];
  await both('sales', [['quotes', '/portal/quotes/'], ['new quote', `/portal/quotes/new/?person=${who.id}`], ['one quote', `/portal/quotes/${sent.id}/`], ['clients', '/portal/clients/'], ['one client', `/portal/clients/${cl.id}/`]]);
  await both('super_admin', [['older client', '/portal/clients/?older=1']]); await look(await person('researcher'), 'quotes researcher', '/portal/quotes/', { closed: true });
  const l = await person('project_lead'); check('client page of a lead has no amount', !(await look(l, 'one client lead', `/portal/clients/${cl.id}/`)).includes('₹'));
  await flow('client accepts', async () => { const f = (await s.read('quotes.form')).data.prices.slice(0, 2).map((x) => ({ price_item_id: x.id, qty: 1 })); const q = (await s.act('quote.save', { title: 'Check store', person_id: who.id, items: f })).data; const link = (await s.act('quote.send', { id: q.id, email: false, subject: 'x', body: '[link]' })).data.link; const path = '/portal/quote/' + link.split('/portal/quote/')[1];
    for (const phone of [true, false]) { const c = await browser.newContext({ viewport: phone ? { width: 365, height: 760 } : { width: 1440, height: 900 } }); const p = await c.newPage(); p.errors = []; p.on('pageerror', (e) => p.errors.push(e.message)); const t = await look(p, 'quote page' + (phone ? ' phone' : ''), path); check('quote page shows the total', t.includes('₹')); if (!phone) { await p.getByLabel(/name/i).first().fill('Helen Marsh'); await p.getByRole('checkbox').first().check(); await p.getByRole('button', { name: /^accept/i }).dblclick(); await p.waitForTimeout(2000); check('accepted once', (await s.read('clients.list', { q: 'Northfold' })).data.total === 1); check('page says accepted', /accepted/i.test(await p.locator('body').innerText())); } await c.close(); }
    const c = await browser.newContext(); const p = await c.newPage(); await p.goto(U + '/portal/quote/wrong/'); check('wrong link says so', /does not work/i.test(await p.locator('body').innerText())); await c.close(); });
}
if (on('part4')) {
  const l = await person('project_lead'); const ps = (await l.read('projects.list')).data.rows; const b = ps.find((x) => x.stage === 'Build') || ps[0]; const d = ps.find((x) => x.stage === 'Design'); const mk = await person('maker'); const t = (await mk.read('tasks.list')).data[0];
  await both('project_lead', [['projects', '/portal/projects/'], ['board', '/portal/projects/?as=board'], ['monthly', '/portal/projects/monthly/'], ['one project', `/portal/projects/${b.id}/`]]); await both('maker', [['my tasks', '/portal/projects/tasks/'], ['one task', `/portal/projects/tasks/?task=${t.id}`]]); await both('super_admin', [['one project owner', `/portal/projects/${b.id}/`]]);
  for (const u of ['/portal/projects/', '/portal/projects/monthly/', `/portal/projects/${b.id}/`]) { await l.goto(U + u, { waitUntil: 'networkidle' }); check('no amount for the lead on ' + u.slice(0, 24), !(await l.locator('body').innerText()).includes('₹')); }
  await flow('stage waits for money', async () => { await l.goto(U + `/portal/projects/${d.id}/`, { waitUntil: 'networkidle' }); await press(l, /move/i); await l.getByRole('menuitem', { name: /build/i }).or(l.getByRole('button', { name: /^build/i })).first().click(); await l.waitForTimeout(1200); check('the reason is shown', /not in yet|not approved|No design/i.test(await l.locator('body').innerText())); check('stage did not move', (await l.read('projects.one', { id: d.id })).data.project.stage === 'Design'); });
}
if (on('part5')) {
  const a = await person('accounts'); await both('accounts', [['to collect', '/portal/payments/'], ['received', '/portal/payments/received/'], ['record payment', '/portal/payments/?record=1'], ['expenses', '/portal/expenses/'], ['add expense', '/portal/expenses/?add=1'], ['reports accounts', '/portal/reports/']]); await both('super_admin', [['reports', '/portal/reports/']]);
  for (const [r, u] of [['project_lead', '/portal/payments/'], ['maker', '/portal/expenses/'], ['sales', '/portal/reports/'], ['sales', '/portal/expenses/']]) await look(await person(r), u.split('/')[2] + ' ' + r, u, { closed: true });
  const s = await person('sales'); await s.goto(U + '/portal/payments/', { waitUntil: 'networkidle' }); check('sales has no Record button', (await s.getByRole('button', { name: /record/i }).count()) + (await s.getByRole('link', { name: /record/i }).count()) === 0);
  await flow('one payment for a double press', async () => { const due = (await a.read('payments.collect')).data.rows.find((x) => x.status === 'Late') || (await a.read('payments.collect')).data.rows[0]; const n = (await a.read('payments.received')).data.total; await a.goto(U + `/portal/payments/?record=1&client=${due.client_id}&due=${due.id}`, { waitUntil: 'networkidle' }); await a.getByRole('button', { name: /save payment/i }).dblclick(); await a.waitForTimeout(2500); check('saved once', (await a.read('payments.received')).data.total === n + 1, `${n} to ${(await a.read('payments.received')).data.total}`); });
}
if (on('part6')) {
  await both('super_admin', ['team', 'access', 'prices', 'emails', 'history', 'deleted'].map((x) => ['settings ' + x, `/portal/settings/${x}/`])); for (const r of ['sales', 'accounts', 'project_lead']) await look(await person(r), 'settings ' + r, '/portal/settings/team/', { closed: true });
  await flow('client page', async () => { for (const phone of [false, true]) { const c = await browser.newContext({ viewport: phone ? { width: 365, height: 760 } : { width: 1440, height: 900 } }); const p = await c.newPage(); p.errors = []; p.on('pageerror', (e) => p.errors.push(e.message)); await look(p, 'client login' + (phone ? ' phone' : ''), '/portal/client/login/'); const mail = phone ? 'priya@lumenteas.example' : 'nikhil@kairohome.example'; await p.getByLabel(/email/i).first().fill(mail); await p.getByRole('button').filter({ hasText: /code|next|continue/i }).first().click(); await p.waitForTimeout(1200); const box = (await (await fetch(U + '/api/crm2/local/')).json()).data.find((m) => m.kind === 'Login code' && m.to_email === mail); const code = box.body.match(/\d{6}/)[0]; await p.locator('input[autocomplete="one-time-code"]').fill(code); await p.waitForURL((u) => !u.pathname.includes('login'), { timeout: 15000 }).catch(async () => { await p.getByRole('button', { name: /sign in|open/i }).first().click(); await p.waitForTimeout(2000); }); for (const u of ['/portal/client/', '/portal/client/payments/', '/portal/client/files/']) { const t = await look(p, `client ${u}${phone ? ' phone' : ''}`, u); check('no word CRM for the client', !/\bCRM\b/.test(t)); } await p.goto(U + '/portal/'); check('client cannot enter the CRM', p.url().includes('/portal/login')); await c.close(); } });
}
if (on('part7')) {
  const pick = async (p, box, option) => { await box.click(); await p.getByRole('option', { name: option, exact: true }).click(); };
  const s = await person('sales');
  await flow('row: stage, date and lost reason', async () => {
    await s.goto(U + '/portal/leads/people/?q=Emily', { waitUntil: 'networkidle' }); const row = s.locator('tbody tr').first();
    await pick(s, row.getByRole('combobox', { name: /Change stage/ }), 'Meeting'); await s.waitForTimeout(2500); check('stage changes in the row', /Meeting/.test(await row.innerText()), await row.innerText());
    await row.getByRole('button', { name: /Next follow-up/ }).click(); await s.getByRole('button', { name: /Tomorrow/ }).click(); await s.waitForTimeout(900); check('date changes in the row', /Tomorrow/.test(await row.innerText()), await row.innerText());
    await row.getByRole('button', { name: /Log a contact/ }).click(); await s.getByRole('button', { name: 'Interested', exact: true }).click(); await s.getByLabel('Note').fill('Wants a mock-up'); await s.screenshot({ path: `${SHOTS}/log-contact.png` }); await s.getByRole('button', { name: 'Save', exact: true }).click(); await s.waitForTimeout(1000);
    check('last contact shows today', /Today\s*Call/.test(await row.innerText()), await row.innerText());
    await pick(s, row.getByRole('combobox', { name: /Change stage/ }), 'Lost'); await s.getByRole('button', { name: 'Price too high' }).click(); await s.screenshot({ path: `${SHOTS}/why-lost.png` }); await s.getByRole('button', { name: 'Mark as lost' }).click(); await s.waitForTimeout(900); check('reason shows in the row', /Price too high/.test(await row.innerText()), await row.innerText());
    await row.getByText('Emily Carter', { exact: true }).click(); await s.waitForTimeout(900); const t = await s.locator('.drw').innerText(); check('panel shows call and history in words', /Interested\. Wants a mock-up/.test(t) && /Stage changed from Meeting to Lost/.test(t), t.slice(0, 900));
    await s.keyboard.press('Escape');
  });
  await flow('search opens a lead', async () => { await s.goto(U + '/portal/', { waitUntil: 'networkidle' }); await s.keyboard.press('/'); await s.getByRole('combobox', { name: 'Search' }).fill('90000 00012'); await s.waitForTimeout(900); await s.screenshot({ path: `${SHOTS}/search.png` }); await s.keyboard.press('Enter'); await s.waitForURL(/person=/); await s.waitForTimeout(900); check('search opened Dev Malik', /Dev Malik/.test(await s.locator('.drw').innerText())); });
  await flow('dropdown by keyboard', async () => { await s.goto(U + '/portal/leads/people/', { waitUntil: 'networkidle' }); const b = s.getByRole('combobox', { name: 'Sort people' }); await b.focus(); await s.keyboard.press('Enter'); await s.keyboard.press('ArrowDown'); await s.keyboard.press('ArrowDown'); await s.keyboard.press('Enter'); check('keyboard picks Newest', /Newest/.test(await b.innerText()), await b.innerText()); const last = s.locator('tbody tr').last().getByRole('combobox'); await last.click(); await s.screenshot({ path: `${SHOTS}/dropdown-last-row.png` }); check('last row dropdown is on the screen', await s.getByRole('option', { name: 'Lost' }).isVisible()); });
  const o = await person('super_admin');
  await flow('edits really save', async () => {
    const pr = (await o.read('projects.list')).data.rows.find((x) => x.stage === 'Build'); await o.goto(U + `/portal/projects/${pr.id}/`, { waitUntil: 'networkidle' });
    await o.getByLabel(/friday/i).fill('Saved by the check'); await o.getByRole('button', { name: /save settings|save project/i }).click(); await o.waitForTimeout(900); check('project settings save', (await o.read('projects.one', { id: pr.id })).data.project.friday_note === 'Saved by the check');
    const task = o.getByRole('combobox', { name: /Status for/ }).first(); await pick(o, task, 'Doing'); await o.waitForTimeout(900); check('task status saves', /Doing/.test(await task.innerText()), await task.innerText());
    await o.getByRole('button', { name: /^pause/i }).click(); await o.getByLabel('Write the reason').fill('Client is away'); await o.getByRole('button', { name: 'Pause project' }).click(); await o.waitForTimeout(900); check('pause saves', (await o.read('projects.one', { id: pr.id })).data.project.paused === true);
    const cl = (await o.read('clients.list')).data.rows[0]; await o.goto(U + `/portal/clients/${cl.id}/`, { waitUntil: 'networkidle' }); await o.getByRole('button', { name: /edit client/i }).click(); await o.getByLabel(/city/i).first().fill('Surat'); await o.getByRole('button', { name: /^save/i }).last().click(); await o.waitForTimeout(900); check('client saves', (await o.read('clients.one', { id: cl.id })).data.client.city === 'Surat');
    await o.goto(U + '/portal/settings/prices/', { waitUntil: 'networkidle' }); await o.locator('.lp-list .li').first().getByRole('button', { name: /₹/ }).click(); await o.getByLabel('Price in rupees').fill('12345'); await o.getByRole('button', { name: 'Save', exact: true }).last().click(); await o.waitForTimeout(900); check('price saves', /12,345/.test(await o.locator('.lp-list').innerText()));
  });
  await both('sales', [['people new', '/portal/leads/people/'], ['one person new', `/portal/leads/people/?person=${(await s.read('leads.people', { q: 'Emily' })).data.rows[0].id}`]]);
  const ph = await person('sales', true); await flow('phone dropdown', async () => { await ph.goto(U + '/portal/leads/people/', { waitUntil: 'networkidle' }); await ph.locator('tbody tr').first().getByRole('combobox').click(); await ph.waitForTimeout(250); await ph.screenshot({ path: `${SHOTS}/dropdown-phone.png` }); check('phone options show', await ph.getByRole('option', { name: 'Won' }).isVisible()); await ph.keyboard.press('Escape'); await ph.getByRole('button', { name: 'Search', exact: true }).click(); await ph.getByRole('combobox', { name: 'Search' }).fill('kairo'); await ph.waitForTimeout(900); await ph.screenshot({ path: `${SHOTS}/search-phone.png` }); });
}
if (on('part8')) {
  const s = await person('sales'); const who = (await s.read('leads.people', { q: 'Emily' })).data.rows[0]; const f = (await s.read('quotes.form')).data.prices.filter((x) => x.billing !== 'Monthly').slice(0, 7).map((x) => ({ price_item_id: x.id, qty: 1 }));
  const make = async (kind, agreement, items = f) => { const q = (await s.act('quote.save', { title: 'Shopify store', person_id: who.id, items })).data; await s.act('quote.doc', { id: q.id, kind, agreement, asked: 'A new Shopify store for our furniture brand. Customers must find the right size fast and pay in under a minute.', days: 30 }); const l = await s.act('quote.send', { id: q.id, email: false, subject: 'x', body: '[link]' }); return { ...q, path: '/portal/quote/' + l.data.link.split('/portal/quote/')[1] }; };
  const pdf = async (p, name) => { await p.pdf({ path: `${SHOTS}/${name}.pdf`, preferCSSPageSize: true, printBackground: true }); };
  await flow('send step', async () => { const q = await s.act('quote.save', { title: 'Send me', person_id: who.id, items: f }); await s.goto(U + `/portal/quotes/new/?id=${q.data.id}`, { waitUntil: 'networkidle' }); await s.getByRole('button', { name: 'Next: send quote' }).first().click(); await s.getByRole('button', { name: 'Proposal', exact: true }).click(); check('proposal turns the agreement on', await s.getByRole('checkbox').isChecked()); check('message changes', /proposal/i.test(await s.getByLabel('Subject').inputValue())); await s.getByLabel(/What they asked for/).fill('A new store'); await s.getByLabel('Working days to finish').fill('30'); await s.screenshot({ path: `${SHOTS}/send-step.png`, fullPage: true });
    const [tab] = await Promise.all([s.context().waitForEvent('page'), s.getByRole('button', { name: 'See what the client gets' }).click()]); await tab.waitForURL(/paper/); await tab.waitForSelector('.paper'); check('preview opens', /A new store/.test(await tab.locator('.paper').innerText())); await tab.close(); await s.getByRole('button', { name: 'Email only' }).click(); await s.waitForURL(/quotes\/[0-9a-f-]{36}\/$/); await s.waitForTimeout(700); check('quote shows steps', /Signed\s*Not yet/.test(await s.locator('main').innerText())); });
  for (const phone of [false, true]) { const c = await browser.newContext({ viewport: phone ? { width: 365, height: 760 } : { width: 1100, height: 900 }, timezoneId: 'Asia/Kolkata' }); const p = await c.newPage(); p.errors = []; p.on('pageerror', (e) => p.errors.push(e.message)); const t = phone ? ' phone' : '';
    const a = await make('Quotation', false); await look(p, 'paper quotation' + t, a.path); if (!phone) await pdf(p, 'quotation');
    const long = await make('Quotation', false, (await s.read('quotes.form')).data.prices.filter((x) => x.billing !== 'Monthly').slice(0, 26).map((x) => ({ price_item_id: x.id, qty: 1 }))); if (!phone) { await p.goto(U + long.path, { waitUntil: 'networkidle' }); await pdf(p, 'quotation-long'); }
    const b = await make('Proposal', true); await look(p, 'paper proposal' + t, b.path); if (!phone) await pdf(p, 'proposal');
    await flow('accept and sign' + t, async () => { await p.getByLabel('Your full name').fill('Emily Carter'); await p.getByRole('button', { name: 'Accept and read the agreement' }).click(); await p.getByRole('button', { name: 'Sign the agreement' }).waitFor(); check('sign needs the tick', await p.getByRole('button', { name: 'Sign the agreement' }).isDisabled()); await p.screenshot({ path: `${SHOTS}/sign${phone ? '-phone' : ''}.png`, fullPage: true }); await p.getByRole('checkbox').check(); await p.getByRole('button', { name: 'Sign the agreement' }).click(); await p.getByText('Signed. Thank you!').waitFor(); const x = await p.locator('.paper').innerText(); check('signature shows', /Signed online on/.test(x) && /Record [0-9a-f]{64}/.test(x)); await p.screenshot({ path: `${SHOTS}/signed${phone ? '-phone' : ''}.png`, fullPage: true }); if (!phone) await pdf(p, 'agreement'); await p.reload({ waitUntil: 'networkidle' }); check('still signed after reload', /Signed. Thank you/.test(await p.locator('body').innerText())); });
    if (!phone) await flow('team sees signed', async () => { await s.goto(U + `/portal/quotes/${b.id}/`, { waitUntil: 'networkidle' }); check('signed by shows', /Signed by Emily Carter/.test(await s.locator('main').innerText())); await s.screenshot({ path: `${SHOTS}/quote-signed.png` }); });
    await c.close(); }
  await both('super_admin', [['paper invoice', '/portal/payments/invoice/INV-2026-0001/'], ['settings papers', '/portal/settings/papers/']]); const o = await person('super_admin'); await o.goto(U + '/portal/payments/invoice/INV-2026-0001/', { waitUntil: 'networkidle' }); await pdf(o, 'invoice');
  await flow('settings save', async () => { await o.goto(U + '/portal/settings/papers/', { waitUntil: 'networkidle' }); await o.getByLabel('UPI ID').fill('bad'); await o.getByRole('button', { name: 'Save' }).click(); await o.waitForTimeout(600); check('bad UPI is refused in words', /UPI ID looks wrong/.test(await o.locator('body').innerText())); await o.getByLabel('UPI ID').fill('shop@okbank'); await o.getByRole('button', { name: 'Save' }).click(); await o.getByText('Saved', { exact: true }).waitFor(); });
}
await browser.close(); stop();
console.log(`\n${good} right, ${bad.length} wrong. Pictures: ${SHOTS}`); fs.writeFileSync('.crm2-local/last-check.txt', bad.join('\n')); process.exit(bad.length ? 1 : 0);
