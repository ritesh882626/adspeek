// The words the live Google Sheets really use. Names and amounts here are invented.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeEngine } from '../../apps-script/tests/harness';
import { mapChange, mapChecklistItem } from './data/mappers';
import { buildSafeClientPayload } from './client-portal';
import type { CrmActionContext } from './data';

type Row = Record<string, unknown>;
type Data = typeof import('./data');
let getCrmData: Data['getCrmData'];
let s: ReturnType<typeof makeEngine>;
let n = 0;
const no = 'ADS0112260099';
const ctx = (email = 'owner@adspeek.test', role = 'Owner') =>
  ({ actor: { kind: 'team', email, name: 'x', role, sessionVersion: 1 }, requestId: `rs-${++n}` }) as unknown as CrmActionContext;
const add = (tab: string, rows: Row[]) => { (s.ctx as Row).__r = rows; s.run(`appendMany_('${tab}', __r)`); };
const step = (No: string, Status: string, Owner = 'Client', extra: Row = {}) =>
  ({ 'Quote No': no, Business: 'Fern Studio', No, Area: 'Design and build', Item: `Step ${No}`, Owner, 'Blocks launch': 'Yes', Status, 'Asked on': '', 'Days waiting': '', ...extra });

beforeEach(async () => {
  vi.resetModules();
  for (const [k, v] of Object.entries({ CRM_ENABLED: 'true', CRM_DATA_SOURCE: 'sheets', CRM_SCRIPT_URL: 'https://script.invalid/fake', CRM_SCRIPT_TOKEN: 't', CRM_SESSION_SECRET: 'test-only-'.repeat(5) })) vi.stubEnv(k, v);
  ({ getCrmData } = await import('./data'));
  s = makeEngine('Live');
  vi.stubGlobal('fetch', async (_u: string, o: { body: string }) => ({ ok: true, status: 200, json: async () => s.post(JSON.parse(o.body)) }));
  add('Clients', [{ 'Client ID': 'C0041', 'Client name': 'Ila', Business: 'Fern Studio', Email: 'ila@fern.test', Status: 'Active', Projects: no }]);
  add('Quotes', [{ 'Quote No': no, Status: 'Won', Business: 'Fern Studio', Email: 'ila@fern.test', Total: 20000 }]);
  add('Projects', [{ 'Quote No': no, Business: 'Fern Studio', Client: 'Ila', Stage: 'Content', Owner: 'Dev', Email: 'ila@fern.test' }]);
  add('Checklist', [
    step('1', 'Not checked'), step('2', 'Not started'), step('3', 'Waiting', 'Client', { 'Asked on': '2026-11-27' }),
    step('4', 'Done'), step('5', 'Not needed'), step('6', 'Not started', 'Antigravity'), step('7', 'Not started', 'Claude'),
  ]);
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
const status = (k: string) => s.rows('Checklist', (r) => r['Quote No'] === no && String(r.No) === k)[0].Status;

describe('words in the live sheets', () => {
  it('checklist words come through, and days waiting is worked out from the asked date', async () => {
    const p = await getCrmData().getProject(ctx(), no);
    expect(p!.checklist.map((c) => c.status)).toEqual(['Not checked', 'Not started', 'Waiting', 'Done', 'Not needed', 'Not started', 'Not started']);
    expect(p!.checklist[2].daysWaiting).toBe(4);
  });
  it('old words are understood, unknown words never count as done', () => {
    expect(mapChecklistItem({ Status: 'Pending' }).status).toBe('Not started');
    expect(mapChecklistItem({ Status: 'N/A' }).status).toBe('Not needed');
    expect(mapChecklistItem({ Status: 'maybe' }).status).toBe('Not checked');
  });
  it('change types match the sheet', () => {
    expect(['Bug', 'Revision', 'Small change', 'New work'].map((Type) => mapChange({ Type }, 0).type)).toEqual(['Bug', 'Included round', 'Small fix', 'Paid extra']);
  });
  it('"Not needed" does not hold back a launch, "Not checked" does', () => {
    expect((s.run(`crmOpenLaunchSteps_('${no}')`) as Row[]).length).toBe(5);
  });
  it('the client is not asked for steps nobody has checked', async () => {
    await getCrmData().setupClient(ctx(), 'C0041');
    const raw = await getCrmData().getClientPortalHome('C0041', 'ila@fern.test');
    const out = buildSafeClientPayload(raw!, 'ila@fern.test');
    expect(out.projects[0].todo.map((t) => t.no)).toEqual(['2', '3']);
  });
});

describe('payments of unsigned quotes', () => {
  it('are not counted as money still to come', async () => {
    add('Payments', [{ 'Payment ID': 'ADS0112260098-1', 'Quote No': 'ADS0112260098', Payment: 'To start', Amount: 9000, Status: 'Not agreed', Agreed: 'No' }]);
    const p = (await getCrmData().listPayments(ctx())).find((x) => x.paymentId === 'ADS0112260098-1');
    expect(p!.status).toBe('Not agreed');
  });
});

describe('updating steps', () => {
  it('a developer can update Antigravity steps, not client or Claude ones', async () => {
    add('Team', [{ Email: 'dev@x.test', Name: 'Dev', Role: 'Developer', Status: 'Active', 'Session version': 1 }]);
    const set = (k: string) => s.post({ action: 'crm.checklist.set', actor: { email: 'dev@x.test' }, data: { quoteNo: no, no: k, status: 'Done' }, requestId: `d-${++n}` });
    expect(set('6')).toMatchObject({ ok: true });
    expect(set('1').ok).toBe(false);
    expect(set('7').ok).toBe(false);
  });
  it('"Waiting" stamps the date we asked', async () => {
    await getCrmData().setChecklistItem(ctx(), no, '1', 'Waiting');
    expect(status('1')).toBe('Waiting');
    expect(s.rows('Checklist', (r) => r['Quote No'] === no && String(r.No) === '1')[0]['Asked on']).toBeTruthy();
  });
});

describe('older clients without contacts', () => {
  it('one click adds contact and access, sends nothing, leaves the checklist alone, and is safe twice', async () => {
    const before = JSON.stringify(s.rows('Checklist'));
    const mails = s.mails.length;
    await getCrmData().setupClient(ctx(), 'C0041');
    await getCrmData().setupClient(ctx(), 'C0041');
    expect(s.rows('Contacts', (r) => r['Client ID'] === 'C0041').length).toBe(1);
    expect(s.rows('Client access', (r) => r['Client ID'] === 'C0041').length).toBe(1);
    expect(JSON.stringify(s.rows('Checklist'))).toBe(before);
    expect(s.mails.length).toBe(mails);
  });
  it('is refused in Copy mode', async () => {
    s.run(`setRule_('Mode','Copy')`);
    await expect(getCrmData().setupClient(ctx(), 'C0041')).rejects.toThrow();
    expect(s.rows('Contacts').length).toBe(0);
  });
  it('is only for the owner', () => {
    add('Team', [{ Email: 'lee@x.test', Name: 'Lee', Role: 'Project lead', Status: 'Active', 'Session version': 1 }]);
    expect(s.post({ action: 'crm.client.setup', actor: { email: 'lee@x.test' }, data: { clientId: 'C0041' }, requestId: 'l1' }).ok).toBe(false);
  });
});

describe('quotes made in the CRM', () => {
  it('a quantity is charged in full, and shown the way older quotes show it', async () => {
    s.run(`setRule_('Mode','Test')`);
    const made = await getCrmData().createQuote(ctx(), {
      client: { name: 'Asha', business: 'Pretend', email: 'p@example.com', whatsapp: '' },
      items: [
        { itemId: 'sh-base', service: 'Shopify store', item: 'Store', detail: '', billing: 'One-time', quantity: 1, listPrice: 12000, amount: 12000 },
        { itemId: 'sh-products', service: 'Shopify store', item: 'Products (batch of 25)', detail: '', billing: 'One-time', quantity: 2, listPrice: 2500, amount: 2500 },
      ],
      discountPct: 0, discountNote: '', gstPct: 0, paymentPlan: 'Standard',
    } as never);
    expect(made.total).toBe(17000);
    const line = s.rows('Quote Items', (r) => r['Quote No'] === made.quoteNo && r['Item ID'] === 'sh-products')[0];
    expect([line.Amount, line['List price'], line.Detail]).toEqual([5000, 5000, '2 × Products (batch of 25)']);
  });
  it('a lead typed in by the team keeps every detail and emails nobody outside', () => {
    s.run(`setRule_('Mode','Live')`);
    const mails = s.mails.length;
    const r = s.post({ action: 'crm.lead.save', actor: { email: 'owner@adspeek.test' }, data: { name: 'Asha', business: 'Pretend', whatsapp: '+91 90000 00001', email: 'p@example.com', needs: 'Shopify store', notes: 'Met at an event', source: 'Manual' }, requestId: 'n1' }) as { ok: boolean; data: { leadId: string } };
    expect(r.ok).toBe(true);
    const row = s.rows('Leads', (x) => x['Lead ID'] === r.data.leadId)[0];
    expect([row.Name, row.Business, row.Email, row.Needs, row.Notes, row.Source]).toEqual(['Asha', 'Pretend', 'p@example.com', 'Shopify store', 'Met at an event', 'Manual']);
    expect((s.mails.slice(mails) as Array<{ to?: string }>).every((m) => m.to !== 'p@example.com')).toBe(true);
  });
  it('an empty lead is refused', () => {
    expect(s.post({ action: 'crm.lead.save', actor: { email: 'owner@adspeek.test' }, data: {}, requestId: 'n2' }).ok).toBe(false);
  });
});
