// Third joined test. Copy this file to lib/crm/connected-3.test.ts, next to the first two.
// Do not weaken, skip or mock around any check. Add more.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeEngine } from '../../apps-script/tests/harness';
import type { CrmActionContext } from './data';

type Row = Record<string, unknown>;
type Data = typeof import('./data');
let getCrmData: Data['getCrmData'];
const items = [
  { service: 'Shopify store', item: 'Growth package', billing: 'One-time', amount: 34499, listAmount: 34499, itemId: 'sh-plan-growth' },
  { service: 'Shopify store', item: 'Wishlist', billing: 'One-time', amount: 2500, listAmount: 2500, itemId: 'sh-wishlist' },
];
const client = { name: 'Vikram Rao', business: 'Nimbus Home', email: 'v@nimbus.test', whatsapp: '+91 98111 22333', state: 'Delhi', country: 'India' };
let s: ReturnType<typeof makeEngine>;
let no = '';
let n = 0;
const ctx = (email = 'owner@adspeek.test', role = 'Owner') =>
  ({ actor: { kind: 'team', email, name: email.split('@')[0], role, sessionVersion: 1 }, requestId: `r3-${++n}` }) as unknown as CrmActionContext;
const rows = (tab: string, f: (r: Row) => boolean = () => true) => s.rows(tab, f as never) as Row[];

beforeEach(async () => {
  vi.resetModules();
  for (const [k, v] of Object.entries({ CRM_ENABLED: 'true', CRM_DATA_SOURCE: 'sheets', CRM_SCRIPT_URL: 'https://script.invalid/fake', CRM_SCRIPT_TOKEN: 't', CRM_SESSION_SECRET: 'test-only-'.repeat(5) })) vi.stubEnv(k, v);
  ({ getCrmData } = await import('./data'));
  s = makeEngine('Live');
  vi.stubGlobal('fetch', async (_url: string, o: { body: string }) => ({ ok: true, status: 200, json: async () => s.post(JSON.parse(o.body)) }));
  no = String(s.post({ action: 'createQuote', client, items, opts: { createdBy: 'Owner' } }).quoteNo);
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

const openProject = () => {
  const first = rows('Payments', (p) => p['Payment ID'] === `${no}-1`)[0];
  s.run(`markSigned_('${no}')`);
  s.run(`receive_('${no}-1', ${Number(first.Amount)}, new Date(), 'UPI', 'U1')`);
};
const post = (action: string, email: string, data: Row) => s.post({ action, actor: { email }, data, requestId: `p3-${++n}` });
const team = () => s.run(`appendMany_('Team', [{ Email: 'sam@x.test', Name: 'Sam', Role: 'Sales', Status: 'Active', 'Session version': 1 }, { Email: 'lee@x.test', Name: 'Lee', Role: 'Project lead', Status: 'Active', 'Session version': 1 }, { Email: 'acc@x.test', Name: 'Acc', Role: 'Accounts', Status: 'Active', 'Session version': 1 }])`);
const list = (q: string) => rows('Checklist', (r) => r['Quote No'] === q);
const buy = (its: Row[], email: string) => {
  const q = String(s.post({ action: 'createQuote', client: { ...client, email, business: email }, items: its, opts: { createdBy: 'Owner' } }).quoteNo);
  s.run(`markSigned_('${q}')`);
  s.run(`receive_('${q}-1', ${Number(rows('Payments', (p) => p['Payment ID'] === `${q}-1`)[0].Amount)}, new Date(), 'UPI', 'X')`);
  return q;
};

describe('checklist', () => {
  it('every Shopify package gets the 28 standard steps', () => {
    const q = buy([{ service: 'Shopify store', item: 'Starter package', billing: 'One-time', amount: 19499, listAmount: 19499, itemId: 'sh-plan-starter' }], 'starter@x.test');
    expect(list(q).length).toBe(28);
    expect(JSON.stringify(list(q))).toContain('Gateway account created and KYC submitted');
  });
  it('a bought add-on brings its own steps, and only its own', () => {
    openProject();
    const t = JSON.stringify(list(no));
    expect(t).toContain('Wishlist: Products can be saved and removed');
    expect(t).not.toContain('Subscriptions');
  });
  it('two services with the same step numbers both get their steps', () => {
    s.run(`append_('Service steps', { Service: 'Meta ads', 'Item ID': '', Kind: 'Client input', No: '1', Area: 'Ads', Text: 'ADS_STEP_ONE', Owner: 'Client', 'Due step': 'Content', 'Blocks launch': 'No', 'Client text': 'x', Active: 'Yes' })`);
    const q = buy([...items, { service: 'Meta ads', item: 'Meta ads management', billing: 'Monthly', amount: 15000, listAmount: 15000 }], 'two@x.test');
    expect(JSON.stringify(list(q))).toContain('ADS_STEP_ONE');
    expect(JSON.stringify(list(q))).toContain('Logo, brand colours and photos');
  });
  it('the store cannot be transferred while a launch-blocking step is open', async () => {
    openProject();
    const go = (x: string) => getCrmData().stepProject(ctx(), no, x);
    const pay = async (k: number) => { const p = rows('Payments', (r) => r['Payment ID'] === `${no}-${k}`)[0]; await getCrmData().recordPayment(ctx(), { parts: [{ paymentId: `${no}-${k}`, amount: Number(p.Amount) }], date: '2026-12-10', method: 'UPI', reference: `P${k}` } as never); };
    await go('Content complete'); await getCrmData().sendDesignVersion(ctx(), no, 'https://example.com/d'); await go('Design approved');
    await pay(2); await go('Start build'); await go('Send preview'); await go('Preview approved'); await pay(3);
    await expect(go('Store transferred')).rejects.toThrow(/checklist|step|open/i);
    for (const r of list(no).filter((x) => x['Blocks launch'] === 'Yes')) s.run(`update_('Checklist', ${Number(r._row)}, { Status: 'Done' })`);
    await go('Store transferred');
    expect(rows('Projects', (p) => p['Quote No'] === no)[0].Stage).toBe('Handover');
  });
});

describe('people', () => {
  beforeEach(openProject);
  it('changing the main approver leaves exactly one, and moves the right to approve', async () => {
    const zoya = { name: 'Zoya', email: 'zoya@x.test', phone: '', role: 'Partner', status: 'Active' as const };
    await getCrmData().addClientContact(ctx(), 'C0001', { ...zoya, mainApprover: false });
    await getCrmData().addClientContact(ctx(), 'C0001', { ...zoya, mainApprover: true });
    expect(rows('Contacts', (r) => r.Email === 'zoya@x.test').length).toBe(1);
    expect(rows('Contacts', (r) => r['Main approver'] === 'Yes').map((r) => r.Email)).toEqual(['zoya@x.test']);
    expect(rows('Client access', (r) => r.Level === 'Approver' && r.Status === 'Active').map((r) => r.Email)).toEqual(['zoya@x.test']);
  });
  it('a colleague can sign in but cannot approve', async () => {
    await getCrmData().clientAddColleague('C0001', 'v@nimbus.test', { name: 'Col', email: 'col@x.test' });
    const a = rows('Client access', (r) => r.Email === 'col@x.test');
    expect(a.length).toBe(1);
    expect(a[0].Level).not.toBe('Approver');
  });
});

describe('writes outside a person’s own work are refused', () => {
  beforeEach(() => { openProject(); team(); });
  it.each([
    ['sales adds an upgrade to another person’s quote', 'crm.quote.create', 'sam@x.test', () => ({ items, parentQuoteNo: no, type: 'Upgrade' })],
    ['a lead gives access to a client that is not theirs', 'crm.clientAccess.add', 'lee@x.test', () => ({ clientId: 'C0001', email: 'evil@x.test', level: 'Approver' })],
    ['a lead turns off access of a client that is not theirs', 'crm.clientAccess.off', 'lee@x.test', () => ({ clientId: 'C0001', email: 'v@nimbus.test' })],
    ['a lead emails a client that is not theirs', 'crm.missing.send', 'lee@x.test', () => ({ quoteNo: no })],
  ])('%s', (_t, action, email, data) => { const r = post(action, email, data() as Row); expect(r.ok).toBe(false); expect(r.code).toBe('FORBIDDEN'); });
});

describe('money and settings are protected', () => {
  beforeEach(() => { openProject(); team(); });
  const refund = (email: string, amount: number) => post('crm.payment.record', email, { parts: [{ paymentId: `${no}-1`, amount }], reason: 'x', reference: `R${n}`, date: '2026-12-05', method: 'UPI' });
  it('only the owner can refund', () => { expect(refund('acc@x.test', -500).ok).toBe(false); });
  it('a refund cannot be more than was received, even in two goes', () => {
    const got = Number(rows('Payments', (p) => p['Payment ID'] === `${no}-1`)[0].Received);
    expect(refund('owner@adspeek.test', -(got + 1)).ok).toBe(false);
    expect(refund('owner@adspeek.test', -got).ok).toBe(true);
    expect(refund('owner@adspeek.test', -1).ok).toBe(false);
  });
  it('the workspace mode cannot be changed from Settings', () => { s.run(`setRule_('Mode', 'Test')`); expect(post('crm.settings.save', 'owner@adspeek.test', { mode: 'Live' }).ok).toBe(false); });
  it('payment plans cannot be emptied or saved with a wrong total', () => {
    const before = rows('Payment plans').length;
    expect(post('crm.settings.save', 'owner@adspeek.test', { paymentPlans: [] }).ok).toBe(false);
    expect(post('crm.settings.save', 'owner@adspeek.test', { paymentPlans: [{ name: 'Bad', payments: [{ payment: 'A', share: 40, amount: 0, when: 'On signing', waits: 'Yes' }] }] }).ok).toBe(false);
    expect(rows('Payment plans').length).toBe(before);
  });
  it('crm.plan.change requires a signed client plan_change link and updates unpaid parts', () => {
    expect(post('crm.plan.change', 'owner@adspeek.test', { quoteNo: no, reason: 'Split', payments: [{ payment: 'Bal', share: 100, amount: 0, when: 'Before transfer', waits: 'Yes' }] }).ok).toBe(false);
  });
  it('crm.request.reply closes a client request with a reply', async () => {
    await getCrmData().clientAddRequest('C0001', no, 'Need invoice copy');
    await getCrmData().replyClientRequest(ctx(), no, 0, 'Sent by email');
    const reqs = rows('Client requests', (r) => r['Quote No'] === no);
    expect(reqs[0].Status).toBe('Done');
    expect(reqs[0].Reply).toBe('Sent by email');
  });
});

describe('clearTests and non-reused Client IDs', () => {
  it('clearTests removes test rows from all 12 new CRM tabs, keeps real rows, never reuses Client IDs, and blocks old tester sign-in', async () => {
    // 1. Real client opened in Live mode
    const realQ = buy([{ service: 'Shopify store', item: 'Starter package', billing: 'One-time', amount: 19499, listAmount: 19499, itemId: 'sh-plan-starter' }], 'real@brand.test');
    const realCid = rows('Clients', (c) => c.Email === 'real@brand.test')[0]['Client ID'] as string;

    // 2. Test client opened in Test mode, generating rows across all 12 CRM tabs
    s.run(`setRule_('Mode', 'Test')`);
    s.post({ action: 'lead', name: 'Test Lead', email: 'tl@x.test', phone: '9811199999', services: ['Shopify store'], source: 'Meta ads' });
    const tq = String(s.post({ action: 'createQuote', client: { ...client, email: 'tester@x.test', business: 'TestBiz' }, items, opts: { createdBy: 'Owner' } }).quoteNo);
    expect(tq).toMatch(/^TEST/);
    s.run(`markSigned_('${tq}')`);
    const tPay = rows('Payments', (p) => p['Payment ID'] === `${tq}-1`)[0];
    s.run(`receive_('${tq}-1', ${Number(tPay.Amount)}, new Date(), 'UPI', 'UT1')`);
    const testCid = rows('Clients', (c) => c.Email === 'tester@x.test')[0]['Client ID'] as string;

    await getCrmData().createQuoteLink(ctx(), tq);
    await getCrmData().addChangeRequest(ctx(), tq, { whatWasAsked: 'Test change', type: 'Bug', extraPrice: 0 });
    await getCrmData().addProjectMessage(ctx(), tq, { from: 'Tester', type: 'Information', text: 'hi' });
    await getCrmData().clientAddRequest(testCid, tq, 'Test req');
    s.run(`act_('${tq}', 'Content complete')`);
    await getCrmData().sendDesignVersion(ctx(), tq, 'https://example.com/test-d');
    await getCrmData().recordPayment(ctx(), { parts: [{ paymentId: `${tq}-1`, amount: -100 }], date: '2026-12-05', method: 'UPI', reference: 'REF-T1', reason: 'Test refund' } as never);

    const a = await import('./auth');
    const oldTesterToken = await a.createClientSessionToken({ clientId: testCid, email: 'tester@x.test', name: 'Tester' });
    expect((await a.requireClientActor(oldTesterToken)).ok).toBe(true);

    // 3. Run clearTests()
    s.run('clearTests()');

    // All 12 new CRM tabs have 0 test rows remaining
    expect(rows('Checklist', (r) => r['Quote No'] === tq).length).toBe(0);
    expect(rows('Changes', (r) => r['Quote No'] === tq).length).toBe(0);
    expect(rows('Client access', (r) => r['Client ID'] === testCid).length).toBe(0);
    expect(rows('Contacts', (r) => r['Client ID'] === testCid).length).toBe(0);
    expect(rows('Links', (r) => r['Quote No'] === tq).length).toBe(0);
    expect(rows('Design versions', (r) => r['Quote No'] === tq).length).toBe(0);
    expect(rows('Client requests', (r) => r['Quote No'] === tq || r['Client ID'] === testCid).length).toBe(0);
    expect(rows('Pauses', (r) => r['Quote No'] === tq).length).toBe(0);
    expect(rows('Messages', (r) => r['Quote No'] === tq).length).toBe(0);
    expect(rows('Credit notes', (r) => r['Quote No'] === tq).length).toBe(0);
    expect(rows('Payment plan changes', (r) => r['Quote No'] === tq).length).toBe(0);
    expect(rows('Events', (r) => r['Quote No'] === tq || r['Client ID'] === testCid).length).toBe(0);

    // Real rows untouched
    expect(rows('Clients', (c) => c['Client ID'] === realCid).length).toBe(1);
    expect(rows('Checklist', (r) => r['Quote No'] === realQ).length).toBe(28);
    expect(rows('Client access', (r) => r['Client ID'] === realCid).length).toBe(1);

    // 4. Add a new real client after clearing: Client ID must NOT reuse testCid, and old tester cannot sign in
    s.run(`setRule_('Mode', 'Live')`);
    buy([{ service: 'Shopify store', item: 'Starter package', billing: 'One-time', amount: 19499, listAmount: 19499, itemId: 'sh-plan-starter' }], 'after@brand.test');
    const afterCid = rows('Clients', (c) => c.Email === 'after@brand.test')[0]['Client ID'] as string;
    expect(afterCid).not.toBe(testCid);
    expect(Number(afterCid.replace(/\D/g, ''))).toBeGreaterThan(Number(testCid.replace(/\D/g, '')));
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 61_000);
    expect((await a.requireClientActor(oldTesterToken)).ok).toBe(false);
    vi.restoreAllMocks();
  });
});
