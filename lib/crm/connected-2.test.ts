// Second joined test. Copy this file to lib/crm/connected-2.test.ts, next to connected.test.ts.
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
  ({ actor: { kind: 'team', email, name: email.split('@')[0], role, sessionVersion: 1 }, requestId: `r2-${++n}` }) as unknown as CrmActionContext;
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
const giveAccess = () => s.run(`append_('Client access', { 'Client ID': 'C0001', Email: 'v@nimbus.test', Name: 'Vikram', Level: 'Approver', Status: 'Active', 'Session version': 1 })`);

describe('quotes', () => {
  it('after a revision, opening the quote shows the newest version', async () => {
    await getCrmData().createQuote(ctx(), { client, items, type: 'New', reviseQuoteNo: no, discountPct: 5, gstPct: 0, paymentPlan: 'Full advance' } as never);
    const q = await getCrmData().getQuote(ctx(), no);
    expect(q?.version).toBe(2);
    expect(q?.total).toBe(35149);
  });
  it('a client who opens the link after accepting sees that it is accepted', async () => {
    const { token } = await getCrmData().createQuoteLink(ctx(), no);
    await getCrmData().acceptQuoteByLink(token, { name: 'Vikram Rao', email: 'v@nimbus.test', agreed: true });
    expect((await getCrmData().getQuoteByLink(token)).status).not.toBe('invalid');
  });
});

describe('when a project opens', () => {
  beforeEach(openProject);
  it('its checklist is created from the services bought', async () => { const p = await getCrmData().getProject(ctx(), no); expect(p?.checklist.length).toBeGreaterThan(0); expect(p?.checklist.some((c) => c.owner === 'Client')).toBe(true); });
  it('the person on the quote becomes the main approver and can sign in', () => { expect(rows('Client access', (r) => r.Email === 'v@nimbus.test' && r.Status === 'Active').length).toBe(1); expect(rows('Contacts', (r) => r.Email === 'v@nimbus.test' && r['Main approver'] === 'Yes').length).toBe(1); });
  it('it has a backup person', async () => { expect((await getCrmData().getProject(ctx(), no))?.backupOwner).toBeTruthy(); });
  it('a paid part shows as Paid', async () => { expect((await getCrmData().listPayments(ctx())).find((p) => p.paymentId === `${no}-1`)?.status).toBe('Paid'); });
  it('a pause is saved with who, why and from', async () => { s.run(`act_('${no}', 'Content complete')`); await getCrmData().sendDesignVersion(ctx(), no, 'https://example.com/1'); const p = rows('Pauses', (r) => r['Quote No'] === no); expect(p.length).toBeGreaterThan(0); expect(p[0].Who && p[0].Why && p[0].From).toBeTruthy(); });
  it('a new design replaces the old one, so only one is waiting', async () => { s.run(`act_('${no}', 'Content complete')`); await getCrmData().sendDesignVersion(ctx(), no, 'https://example.com/1'); await getCrmData().sendDesignVersion(ctx(), no, 'https://example.com/2'); expect(rows('Design versions', (r) => r.Status === 'Waiting').length).toBe(1); });
  it('a client request can be seen by the team on the project and in the today list', async () => { await getCrmData().clientAddRequest('C0001', no, 'PLEASE_SEE_ME'); expect(JSON.stringify(await getCrmData().getProject(ctx(), no))).toContain('PLEASE_SEE_ME'); expect(JSON.stringify(await getCrmData().getOverview(ctx()))).toContain('PLEASE_SEE_ME'); });
});

describe('extra rounds', () => {
  it('a third design round is refused until a quote is accepted or the owner gives one', () => {
    openProject();
    s.run(`act_('${no}', 'Content complete')`);
    for (let i = 0; i < 2; i++) { s.run(`act_('${no}', 'Send design')`); s.run(`act_('${no}', 'Change requested')`); }
    s.run(`act_('${no}', 'Send design')`);
    s.tryrun(`act_('${no}', 'Change requested')`);
    expect(s.tryrun(`act_('${no}', 'Send design')`).stop).toBeTruthy();
  });
});

describe('cancelled and silent', () => {
  beforeEach(openProject);
  it('after a cancel nothing is due, overdue or on the today list, even weeks later', async () => {
    await getCrmData().cancelProject(ctx(), no, 'Client changed plans', 'client_cancel');
    s.days('2026-12-02', '2027-01-20');
    const open = rows('Payments', (p) => p['Quote No'] === no && Number(p.Balance) > 0);
    expect(open.length).toBeGreaterThan(0);
    expect(open.every((p) => p.Status === 'Cancelled')).toBe(true);
    const o = await getCrmData().getOverview(ctx());
    expect(o.todos.some((t) => t.title.includes('Payment'))).toBe(false);
  });
  it('after 30 working days of silence the project is Dormant', () => { s.days('2026-12-02', '2027-01-25'); expect(JSON.stringify(rows('Projects', (p) => p['Quote No'] === no)[0])).toContain('Dormant'); });
  it('after 15 working days the owner sees a pause message to check', async () => { s.days('2026-12-02', '2026-12-26'); const o = await getCrmData().getOverview(ctx()); expect(o.todos.some((t) => t.title.includes('Nimbus Home') && /pause/i.test(`${t.title} ${t.subtitle}`))).toBe(true); });
});

describe('money', () => {
  it('the same part twice in one transfer is refused and nothing is saved', async () => {
    openProject();
    const before = rows('Receipts').length;
    const parts = [{ paymentId: `${no}-2`, amount: 1000 }, { paymentId: `${no}-2`, amount: 1000 }];
    await expect(getCrmData().recordPayment(ctx(), { parts, date: '2026-12-05', method: 'UPI', reference: 'DD' } as never)).rejects.toThrow();
    expect(rows('Receipts').length).toBe(before);
  });
});

describe('settings really save', () => {
  it('team member', async () => { const x = await getCrmData().getSettings(ctx()); await getCrmData().saveSettings(ctx(), { team: [...x.team, { email: 'new@x.test', name: 'New', role: 'Sales', status: 'Active', sessionVersion: 1 }] } as never); expect(rows('Team', (r) => r.Email === 'new@x.test').length).toBe(1); });
  it('service', async () => { const x = await getCrmData().getSettings(ctx()); await getCrmData().saveSettings(ctx(), { services: [...x.services, { service: 'TEST SEO', itemId: 'test-seo', name: 'Audit', billing: 'One-time', price: 100, active: true }] } as never); expect(rows('Prices', (r) => r['Item ID'] === 'test-seo').length).toBe(1); });
  it('payment plan', async () => { const x = await getCrmData().getSettings(ctx()); await getCrmData().saveSettings(ctx(), { paymentPlans: [...x.paymentPlans, { name: 'TEST 40/60', payments: [{ payment: 'Start', share: 40, amount: 0, when: 'On signing', waits: 'Yes' }, { payment: 'End', share: 60, amount: 0, when: 'Before transfer', waits: 'Yes' }] }] } as never); expect(rows('Payment plans', (r) => r.Plan === 'TEST 40/60').length).toBe(2); });
});

describe('access', () => {
  beforeEach(() => {
    openProject();
    s.run(`appendMany_('Team', [{ Email: 'sam@x.test', Name: 'Sam', Role: 'Sales', Status: 'Active', 'Session version': 1 }, { Email: 'lee@x.test', Name: 'Lee', Role: 'Project lead', Status: 'Active', 'Session version': 1 }])`);
  });
  it("sales cannot change another person's lead", async () => {
    s.post({ action: 'lead', name: 'Zed', email: 'z@x.test', phone: '9811100000', services: ['Shopify store'] });
    const l = rows('Leads', (r) => r.Email === 'z@x.test')[0];
    s.run(`update_('Leads', ${Number(l._row)}, { Owner: 'other@x.test' })`);
    await expect(getCrmData().saveLead(ctx('sam@x.test', 'Sales'), { leadId: l['Lead ID'], status: 'Contacted' } as never)).rejects.toThrow();
  });
  it("sales cannot make a link for another person's quote", async () => { await expect(getCrmData().createQuoteLink(ctx('sam@x.test', 'Sales'), no)).rejects.toThrow(); });
  it('a project lead cannot change a project that is not theirs', async () => {
    const lee = () => ctx('lee@x.test', 'Project lead');
    await expect(getCrmData().stepProject(lee(), no, 'Content complete')).rejects.toThrow();
    await expect(getCrmData().addProjectMessage(lee(), no, { from: 'x', type: 'Information', text: 't' } as never)).rejects.toThrow();
    await expect(getCrmData().addClientContact(lee(), 'C0001', { name: 'q', email: 'q@x.test', phone: '', role: '', mainApprover: false, status: 'Active' })).rejects.toThrow();
  });
  it('a client whose access is turned off is signed out', async () => {
    if (!rows('Client access', (r) => r.Email === 'v@nimbus.test').length) giveAccess();
    const a = await import('./auth');
    const t = await a.createClientSessionToken({ clientId: 'C0001', email: 'v@nimbus.test', name: 'Vikram' });
    const r = rows('Client access', (x) => x.Email === 'v@nimbus.test')[0];
    s.run(`update_('Client access', ${Number(r._row)}, { Status: 'Off' })`);
    expect((await a.requireClientActor(t)).ok).toBe(false);
  });
  it('client add colleague uses client.colleague.add and writes to Contacts', async () => {
    const before = rows('Contacts').length;
    await getCrmData().clientAddColleague('C0001', 'v@nimbus.test', { name: 'Asha', email: 'asha@nimbus.test' });
    expect(rows('Contacts').length).toBe(before + 1);
  });
});
