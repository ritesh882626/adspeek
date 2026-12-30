// "crm.bundle" brings everything a person may see in one trip.
import { beforeEach, describe, expect, it } from 'vitest';
import { makeEngine } from '../../apps-script/tests/harness';

type Row = Record<string, unknown>;
type Part = { ok: boolean; data?: unknown; error?: string };
let s: ReturnType<typeof makeEngine>;
const add = (tab: string, rows: Row[]) => { (s.ctx as Row).__r = rows; s.run(`appendMany_('${tab}', __r)`); };
const ask = (action: string, email: string) => s.post({ action, actor: { email }, data: {}, requestId: '' }) as { ok: boolean; data: Row; error?: string };
const PARTS = ['crm.me', 'crm.overview', 'crm.leads.list', 'crm.quotes.list', 'crm.clients.list', 'crm.projects.list', 'crm.payments.list', 'crm.expenses.list'];

beforeEach(() => {
  s = makeEngine('Live');
  add('Team', ['Sales', 'Accounts', 'Developer', 'Project lead'].map((Role) => ({ Email: `${Role.split(' ')[0].toLowerCase()}@x.test`, Name: Role, Role, Status: 'Active', 'Session version': 1 })));
  add('Quotes', [{ 'Quote No': 'ADS0112260099', Status: 'Won', Business: 'Fern', Email: 'i@fern.test', Total: 20000, 'Created by': 'Sales' }]);
  add('Clients', [{ 'Client ID': 'C0041', Business: 'Fern', Email: 'i@fern.test', Status: 'Active', Projects: 'ADS0112260099' }]);
  add('Projects', [{ 'Quote No': 'ADS0112260099', Business: 'Fern', Stage: 'Build', Owner: 'Developer' }]);
  add('Payments', [{ 'Payment ID': 'ADS0112260099-1', 'Quote No': 'ADS0112260099', Amount: 5000, Status: 'Due now', Agreed: 'Yes' }]);
  add('Leads', [{ 'Lead ID': 'LD1', Business: 'Fern', Status: 'New', Owner: 'Sales' }]);
});

describe('one trip', () => {
  it.each(['owner@adspeek.test', 'sales@x.test', 'accounts@x.test', 'developer@x.test', 'project@x.test'])('%s gets exactly what the separate questions give', (email) => {
    const parts = ask('crm.bundle', email).data.parts as Record<string, Part>;
    expect(Object.keys(parts).sort()).toEqual([...PARTS].sort());
    for (const p of PARTS) {
      const alone = ask(p, email);
      expect([p, parts[p].ok]).toEqual([p, alone.ok]);
      if (alone.ok) expect(parts[p].data).toEqual(alone.data);
      else expect(parts[p].data).toBeUndefined();
    }
  });
  it('a developer gets no money or leads', () => {
    const parts = ask('crm.bundle', 'developer@x.test').data.parts as Record<string, Part>;
    for (const p of ['crm.payments.list', 'crm.expenses.list', 'crm.leads.list', 'crm.quotes.list', 'crm.overview']) expect([p, parts[p].ok]).toEqual([p, false]);
  });
  it('a stranger gets nothing', () => {
    const r = ask('crm.bundle', 'who@x.test');
    expect(r.ok).toBe(false);
    expect(r.data).toBeUndefined();
  });
  it('reads each tab once, and reads fresh again next time', () => {
    s.run(`var __n = {}; var __t = table_; table_ = function (t) { __n[t] = (__n[t] || 0) + 1; return __t(t); };`);
    s.run(`crmReadOnce_(function () { return crmBundle_({ email: 'owner@adspeek.test', name: 'O', role: 'Owner', sessionVersion: 1 }); })`);
    const counts = s.run('__n') as Record<string, number>;
    expect(Math.max(...Object.values(counts))).toBe(1);
    s.run('table_ = __t');
    add('Leads', [{ 'Lead ID': 'LD2', Business: 'New one', Status: 'New' }]);
    const leads = ((ask('crm.bundle', 'owner@adspeek.test').data.parts as Record<string, Part>)['crm.leads.list'].data as { leads: Row[] }).leads;
    expect(leads.some((l) => l['Lead ID'] === 'LD2')).toBe(true);
  });
  it('works in Copy mode and changes nothing', () => {
    s.run(`setRule_('Mode','Copy')`);
    const before = JSON.stringify(['Leads', 'Quotes', 'Clients', 'Projects', 'Payments', 'Checklist', 'Log'].map((t) => s.rows(t)));
    expect(ask('crm.bundle', 'owner@adspeek.test').ok).toBe(true);
    expect(JSON.stringify(['Leads', 'Quotes', 'Clients', 'Projects', 'Payments', 'Checklist', 'Log'].map((t) => s.rows(t)))).toBe(before);
  });
});
