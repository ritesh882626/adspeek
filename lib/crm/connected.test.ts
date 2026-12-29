// Joins the website side (sheetsCrmData) to the real script code (fake sheets in memory).
// Copy this file to lib/crm/connected.test.ts. Do not weaken, skip or mock around any check. Add more.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeEngine } from '../../apps-script/tests/harness';
import type { CrmActionContext } from './data';

type Data = typeof import('./data');
let getCrmData: Data['getCrmData'];

type Row = Record<string, unknown>;
const items = [{ service: 'Shopify store', item: 'Growth package', billing: 'One-time', amount: 34499, listAmount: 34499, itemId: 'sh-plan-growth' }];
const client = { name: 'Vikram Rao', business: 'Nimbus Home', email: 'v@nimbus.test', whatsapp: '+91 98111 22333', state: 'Delhi', country: 'India' };

let s: ReturnType<typeof makeEngine>;
let no = '';
let n = 0;
const ctx = (email = 'owner@adspeek.test', role = 'Owner') =>
  ({ actor: { kind: 'team', email, name: email.split('@')[0], role, sessionVersion: 1 }, requestId: `r-${++n}` }) as unknown as CrmActionContext;
const rows = (tab: string, f: (r: Row) => boolean = () => true) => s.rows(tab, f as never) as Row[];

beforeEach(async () => {
  vi.resetModules();
  vi.stubEnv('CRM_ENABLED', 'true');
  vi.stubEnv('CRM_DATA_SOURCE', 'sheets');
  vi.stubEnv('CRM_SCRIPT_URL', 'https://script.invalid/fake');
  vi.stubEnv('CRM_SCRIPT_TOKEN', 't');
  ({ getCrmData } = await import('./data')); // fresh copy, so nothing cached leaks between tests
  s = makeEngine('Live');
  vi.stubGlobal('fetch', async (_url: string, o: { body: string }) => ({ ok: true, status: 200, json: async () => s.post(JSON.parse(o.body)) }));
  s.post({ action: 'lead', name: 'Dev', email: 'dev@x.test', phone: '9811122334', services: ['Shopify store'], source: 'Meta ads' });
  no = String(s.post({ action: 'createQuote', client, items, opts: { createdBy: 'Owner' } }).quoteNo);
  s.run(`markSigned_('${no}')`);
  s.run(`receive_('${no}-1', 8625, new Date(), 'UPI', 'U1')`);
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe('reads arrive in the shape the screens use', () => {
  it('change number works without a person', async () => { expect((await getCrmData().getPulse()).rev).toBeGreaterThan(0); });
  it('lead', async () => { const l = (await getCrmData().listLeads(ctx()))[0]; expect(l.leadId).toBeTruthy(); expect(await getCrmData().getLead(ctx(), l.leadId)).toBeTruthy(); });
  it('quote', async () => { const q = await getCrmData().getQuote(ctx(), no); expect(q?.quoteNo).toBe(no); expect(JSON.stringify(q)).toContain('34499'); });
  it('client with people', async () => { const c = (await getCrmData().listClients(ctx()))[0]; expect(c.business).toBe('Nimbus Home'); expect(Array.isArray(c.contacts)).toBe(true); });
  it('payments as numbers', async () => { const p = (await getCrmData().listPayments(ctx())).filter((x) => x.quoteNo === no); expect(p.map((x) => x.amount)).toEqual([8625, 17250, 8624]); expect(p[0].received).toBe(8625); });
  it('project with its checklist', async () => { const p = await getCrmData().getProject(ctx(), no); expect(p?.stage).toBe('Content'); expect(Array.isArray(p?.checklist)).toBe(true); });
  it('settings hold real limits', async () => { const x = await getCrmData().getSettings(ctx()); expect(typeof x.freeDiscount).toBe('number'); expect(typeof x.largestDiscount).toBe('number'); });
  it('today list is not empty when a payment is waiting', async () => { const o = await getCrmData().getOverview(ctx()); expect(o.metrics.length).toBeGreaterThan(0); });
});

describe('a save that says OK has written a row', () => {
  const grows = async (tab: string, f: () => Promise<unknown>) => { const a = rows(tab).length; await f(); expect(rows(tab).length, `${tab} did not get a new row`).toBeGreaterThan(a); };
  it('lead note', () => grows('Activity', () => getCrmData().logLeadNote(ctx(), String(rows('Leads')[0]['Lead ID']), 'Called', 'Call')));
  it('contact', () => grows('Contacts', () => getCrmData().addClientContact(ctx(), 'C0001', { name: 'Z', email: 'z@x.test', phone: '', role: 'Colleague', mainApprover: false, status: 'Active' })));
  it('change request', () => grows('Changes', () => getCrmData().addChangeRequest(ctx(), no, { whatWasAsked: 'x', type: 'Bug', extraPrice: 0 } as never)));
  it('design version', () => grows('Design versions', async () => { s.run(`act_('${no}', 'Content complete')`); await getCrmData().sendDesignVersion(ctx(), no, 'https://example.com/d'); }));
  it('WhatsApp message', () => grows('Messages', () => getCrmData().addProjectMessage(ctx(), no, { from: 'Vikram', type: 'Information', text: 'hi' } as never)));
  it('expense', () => grows('Expenses', () => getCrmData().addExpense(ctx(), { date: '2026-12-01', item: 'App', category: 'Software', amount: 500, quoteNo: '', vendor: '', paidFrom: 'Bank', repeatsMonthly: false, gstClaimable: false } as never)));
  it('client says paid, and nothing is marked paid', async () => { await grows('Client requests', () => getCrmData().clientReportPaid('C0001', `${no}-2`, 'UTR1')); expect(Number(rows('Payments', (p) => p['Payment ID'] === `${no}-2`)[0].Received || 0)).toBe(0); });
  it('client request', () => grows('Client requests', () => getCrmData().clientAddRequest('C0001', no, 'Please help')));
});

describe('money', () => {
  it('the CRM quote form keeps its discount and payment plan', async () => {
    // Same field names as components/crm/CrmQuoteBuilder.tsx sends.
    const r = await getCrmData().createQuote(ctx(), { client, items, type: 'New', discountPct: 10, discountNote: 'Paid upfront', gstPct: 0, currency: 'INR', paymentPlan: 'Custom', payments: [
      { payment: 'Start', share: 40, amount: 0, when: 'On signing', waits: 'Yes' }, { payment: 'End', share: 60, amount: 0, when: 'Before transfer', waits: 'Yes' }] } as never);
    const p = rows('Payments', (x) => x['Quote No'] === r.quoteNo).map((x) => Number(x.Amount));
    expect(p.length).toBe(2);
    expect(p.reduce((a, b) => a + b, 0)).toBe(31049);
  });
  it('we fail to deliver: 100% credit note', async () => {
    await getCrmData().cancelProject(ctx(), no, 'We could not deliver', 'adspeek_fail');
    expect(rows('Credit notes', (x) => x['Quote No'] === no).reduce((a, x) => a + Number(x.Amount), 0)).toBe(8625);
  });
  it('client cancels: no credit note', async () => {
    await getCrmData().cancelProject(ctx(), no, 'Client changed plans', 'client_cancel');
    expect(rows('Credit notes', (x) => x['Quote No'] === no).length).toBe(0);
  });
});

describe('safety', () => {
  it('an action the script does not know is refused', () => { for (const action of ['crm.nonsense.save', 'client.nonsense', 'link.nonsense']) expect(s.post({ action, actor: { email: 'owner@adspeek.test', clientId: 'C0001' }, data: { token: 'x' } }).ok).toBe(false); });
  it('sales sees only their own clients, payments and projects', () => {
    s.run(`appendMany_('Team', [{ Email: 'sales@x.test', Name: 'Sales', Role: 'Sales', Status: 'Active', 'Session version': 1 }])`);
    for (const [action, key] of [['crm.payments.list', 'payments'], ['crm.clients.list', 'clients'], ['crm.projects.list', 'projects']]) {
      const r = s.post({ action, actor: { email: 'sales@x.test' } }) as { data?: Record<string, unknown[]> };
      expect(r.data?.[key]?.length ?? 0, action).toBe(0);
    }
  });
  it('no real email leaves in Copy mode', () => {
    const c = makeEngine('Copy');
    c.run(`appendMany_('Client access', [{ 'Client ID': 'C0001', Email: 'real@client.test', Name: 'R', Level: 'Approver', Status: 'Active', 'Session version': 1 }])`);
    c.post({ action: 'client.code.request', data: { email: 'real@client.test', ip: '1' } });
    expect(c.mails.filter((m) => m.to === 'real@client.test').length).toBe(0);
  });
});
