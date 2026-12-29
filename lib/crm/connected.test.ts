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

  it('every website callScript action has a real handler in Crm.gs', () => {
    const fs = require('node:fs');
    const path = require('node:path');
    const sheetsSrc = fs.readFileSync(path.join(process.cwd(), 'lib/crm/data/sheets.ts'), 'utf8');
    const crmSrc = fs.readFileSync(path.join(process.cwd(), 'apps-script/Crm.gs'), 'utf8');
    const actions = Array.from(sheetsSrc.matchAll(/callScript\('([^']+)'/g)).map((m) => (m as RegExpMatchArray)[1]);
    expect(actions.length).toBeGreaterThan(15);
    for (const act of actions) {
      expect(crmSrc.includes(`'${act}'`), `Missing handler in Crm.gs for ${act}`).toBe(true);
    }
  });

  it('private quote link never exposes internalNotes or discountNote', async () => {
    const r = await getCrmData().createQuote(ctx(), {
      client,
      items,
      discountPct: 12,
      discountNote: 'SECRET_DISCOUNT_REASON',
      internalNotes: 'SECRET_INTERNAL_NOTE',
    } as never);
    const { token } = await getCrmData().createQuoteLink(ctx(), r.quoteNo);
    const pub = await getCrmData().getQuoteByLink(token);
    expect(pub.status).toBe('active');
    expect(pub.quote.quoteNo).toBe(r.quoteNo);
    expect(JSON.stringify(pub)).not.toContain('SECRET_DISCOUNT_REASON');
    expect(JSON.stringify(pub)).not.toContain('SECRET_INTERNAL_NOTE');
  });
});

describe('multi-part payment, setup, import, and full connected lifecycle', () => {
  it('1 multi-part transfer creates 2 receipts and 1 combined invoice', async () => {
    const invBefore = rows('Invoices').length;
    const recBefore = rows('Receipts').length;
    const res = await getCrmData().recordPayment(ctx(), {
      parts: [
        { paymentId: `${no}-2`, amount: 17250 },
        { paymentId: `${no}-3`, amount: 8624 },
      ],
      date: '2026-12-05',
      method: 'NEFT',
      reference: 'UTR-MULTI-1',
    });
    expect(res.receiptNo).toBeTruthy();
    expect(rows('Receipts').length).toBe(recBefore + 2);
    expect(rows('Invoices').length).toBe(invBefore + 1);
  });

  it('crmSetup seeds Roles, Systems, and Service steps when empty', () => {
    const fresh = makeEngine('Live');
    fresh.run(`
      ['Systems', 'Service steps'].forEach(function (t) {
        var sh = book_(t).getSheetByName(t);
        if (sh && sh.d && sh.d.length > 1) sh.d.splice(1);
      });
    `);
    const report = fresh.run('crmSetup()') as string[];
    expect(Array.isArray(report)).toBe(true);
    expect(fresh.rows('Systems').length).toBeGreaterThan(0);
    expect(fresh.rows('Service steps').length).toBeGreaterThan(0);
  });

  it('importRun creates Client, Project, Payments, Receipts, and part-paid Invoices (even duplicate invoice no), and importUndo marks all Off', () => {
    const fresh = makeEngine('Live');
    fresh.run(`
      PropertiesService.getScriptProperties().setProperty('IMPORT_SHEET_ID', 'import_book_1');
      var ib = SpreadsheetApp.openById('import_book_1');
      var sh = ib.insertSheet('Sheet1');
      sh.getRange(1, 1, 3, 9).setValues([
        ['Confirm', 'Business', 'Client name', 'Email', 'Phone', 'Total', 'Received', 'Invoice No', 'Date'],
        ['Yes', 'Zest Coffee', 'Asha', 'asha@zest.test', '9811100001', 50000, 20000, 'INV-2025-99', '2025-11-10'],
        ['Yes', 'Loom Studio', 'Dev', 'dev@loom.test', '9811100002', 30000, 30000, 'INV-2025-99', '2025-11-12']
      ]);
    `);
    const added = fresh.run('importRun()') as string[];
    expect(added).toEqual(['OLD-0001', 'OLD-0002']);
    expect(fresh.rows('Clients', (c) => c.Business === 'Zest Coffee').length).toBe(1);
    expect(fresh.rows('Projects', (p) => p['Quote No'] === 'OLD-0001').length).toBe(1);
    expect(fresh.rows('Payments', (p) => p['Quote No'] === 'OLD-0001').length).toBe(1);
    expect(fresh.rows('Receipts', (r) => r['Quote No'] === 'OLD-0001').length).toBe(1);
    const invs = fresh.rows('Invoices', (i) => i['Invoice No'] === 'INV-2025-99');
    expect(invs.length).toBe(2);
    expect(invs[0].Status).toBe('Part paid');

    fresh.run('importUndo()');
    expect(fresh.rows('Quotes', (q) => q['Quote No'] === 'OLD-0001')[0].Status).toBe('Off');
    expect(fresh.rows('Clients', (c) => c.Business === 'Zest Coffee')[0].Status).toBe('Off');
    expect(fresh.rows('Payments', (p) => p['Quote No'] === 'OLD-0001')[0].Status).toBe('Off');
  });

  it('connected lifecycle: refuses extra work until quote accepted, and detects silent client by name', async () => {
    // Test 3: paid extra change does not start work until an upgrade quote is signed
    await getCrmData().addChangeRequest(ctx(), no, { whatWasAsked: 'Custom ERP sync', type: 'Paid extra', extraPrice: 12000 });
    const projBefore = await getCrmData().getProject(ctx(), no);
    expect(projBefore?.changes.some((c) => c.whatWasAsked === 'Custom ERP sync' && c.status === 'Quote pending')).toBe(true);
    await expect(getCrmData().stepProject(ctx(), no, 'Start build')).rejects.toThrow();

    // Test 6: silent client (10+ working days in Content without content complete)
    s.run(`update_('Projects', project_('${no}')._row, { 'Stage since': '2026-11-01', 'Content complete': 'No' });`);
    const ov = await getCrmData().getOverview(ctx());
    expect(ov.todos.some((t) => t.title.includes('Silent client') && t.title.includes('Nimbus Home'))).toBe(true);
  });
});
