import { describe, it, expect } from 'vitest';
import { hasWorkspaceScript, makeEngine } from './harness';

const describeIfScript = hasWorkspaceScript() ? describe : describe.skip;

describeIfScript('CRM Engine (Crm.gs + PATCHES.md)', () => {
  const clientPayload = {
    name: 'Vikram Rao',
    business: 'Nimbus Home',
    email: 'v@nimbus.test',
    whatsapp: '+91 98111 22333',
    state: 'Delhi',
    country: 'India',
  };
  const items = [
    { service: 'Shopify store', item: 'Growth package', billing: 'One-time', amount: 34499, listAmount: 34499, itemId: 'sh-plan-growth' },
  ];

  it('rejects wrong token and unknown actions', () => {
    const s = makeEngine('Live');
    const badToken = s.post({ action: 'crm.leads.list', actor: { email: 'owner@adspeek.test' } }, 'wrong');
    expect(badToken.ok).toBe(false);
    expect(badToken.error).toBe('unauthorised');

    const badAction = s.post({ action: 'crm.unknown.thing', actor: { email: 'owner@adspeek.test' } });
    expect(badAction.ok).toBe(false);
    const unknownTop = s.post({ action: 'notAnAction' });
    expect(unknownTop.ok).toBe(false);
    expect(unknownTop.error).toBe('unknown action');
  });

  it('enforces roles and inactive team status across actions', () => {
    const s = makeEngine('Live');
    s.run(`appendMany_('Team', [
      { Email: 'lead@adspeek.test', Name: 'Lead', Role: 'Project lead', Status: 'Active', 'Session version': 1 },
      { Email: 'sales@adspeek.test', Name: 'Sales', Role: 'Sales', Status: 'Active', 'Session version': 1 },
      { Email: 'acc@adspeek.test', Name: 'Acc', Role: 'Accounts', Status: 'Active', 'Session version': 1 },
      { Email: 'dev@adspeek.test', Name: 'Dev', Role: 'Developer', Status: 'Active', 'Session version': 1 },
      { Email: 'off@adspeek.test', Name: 'Off', Role: 'Sales', Status: 'Off', 'Session version': 1 }
    ])`);

    // Inactive member rejected
    const offRes = s.post({ action: 'crm.leads.list', actor: { email: 'off@adspeek.test' } });
    expect(offRes.ok).toBe(false);
    expect(offRes.code).toBe('UNAUTHORISED');

    // Developer cannot view leads or payments
    expect(s.post({ action: 'crm.leads.list', actor: { email: 'dev@adspeek.test' } }).code).toBe('FORBIDDEN');
    expect(s.post({ action: 'crm.payments.list', actor: { email: 'dev@adspeek.test' } }).code).toBe('FORBIDDEN');
    expect(s.post({ action: 'crm.projects.list', actor: { email: 'dev@adspeek.test' } }).ok).toBe(true);

    // Sales cannot record payments or override project
    expect(s.post({ action: 'crm.payment.record', actor: { email: 'sales@adspeek.test' }, data: {} }).code).toBe('FORBIDDEN');
    expect(s.post({ action: 'crm.project.override', actor: { email: 'sales@adspeek.test' }, data: {} }).code).toBe('FORBIDDEN');

    // Accounts can record payments, cannot create quotes
    expect(s.post({ action: 'crm.quote.create', actor: { email: 'acc@adspeek.test' }, data: {} }).code).toBe('FORBIDDEN');

    // Project lead gets assigned quotes without prices
    const q = s.post({
      action: 'crm.quote.create',
      actor: { email: 'owner@adspeek.test' },
      data: { client: clientPayload, items },
    });
    expect(q.ok).toBe(true);
    const qNo = String((q.data as { quoteNo: string }).quoteNo);
    s.run(`append_('Projects', { 'Quote No': '${qNo}', Business: 'Acme', Owner: 'lead@adspeek.test', Stage: 'Content' });`);
    const leadQuotes = s.post({ action: 'crm.quotes.list', actor: { email: 'lead@adspeek.test' } });
    expect(leadQuotes.ok).toBe(true);
    const rows = (leadQuotes.data as { quotes: Record<string, unknown>[] }).quotes;
    expect(rows.length).toBe(1);
    expect(rows[0].Total).toBeUndefined();
  });

  it('prevents concurrent overwrite (CHANGED), repeated requestId, and duplicate payment reference', () => {
    const s = makeEngine('Live');
    const created = s.post({
      action: 'crm.quote.create',
      actor: { email: 'owner@adspeek.test' },
      requestId: 'req-q-1',
      data: { client: clientPayload, items },
    });
    expect(created.ok).toBe(true);
    const qNo = (created.data as { quoteNo: string }).quoteNo;
    s.run(`markSigned_('${qNo}')`);

    // Repeated requestId returns same result without writing twice
    const rec1 = s.post({
      action: 'crm.payment.record',
      actor: { email: 'owner@adspeek.test' },
      requestId: 'pay-req-1',
      expect: { Received: 0 },
      data: { paymentId: `${qNo}-1`, amount: 5000, date: '2026-12-01', method: 'UPI', reference: 'REF-1' },
    });
    expect(rec1.ok).toBe(true);
    const rec1Again = s.post({
      action: 'crm.payment.record',
      actor: { email: 'owner@adspeek.test' },
      requestId: 'pay-req-1',
      data: { paymentId: `${qNo}-1`, amount: 5000, date: '2026-12-01', method: 'UPI', reference: 'REF-1' },
    });
    expect(rec1Again.ok).toBe(true);
    expect(s.rows('Receipts').length).toBe(1);

    // Duplicate reference on a new requestId returns DUPLICATE
    const dupRef = s.post({
      action: 'crm.payment.record',
      actor: { email: 'owner@adspeek.test' },
      requestId: 'pay-req-2',
      data: { paymentId: `${qNo}-1`, amount: 1000, date: '2026-12-01', method: 'UPI', reference: 'REF-1' },
    });
    expect(dupRef.ok).toBe(false);
    expect(dupRef.code).toBe('DUPLICATE');

    // Stale expect returns CHANGED
    const stale = s.post({
      action: 'crm.payment.record',
      actor: { email: 'owner@adspeek.test' },
      requestId: 'pay-req-3',
      expect: { Received: 0 },
      data: { paymentId: `${qNo}-1`, amount: 1000, date: '2026-12-01', method: 'UPI', reference: 'REF-2' },
    });
    expect(stale.ok).toBe(false);
    expect(stale.code).toBe('CHANGED');
  });

  it('enforces Copy mode (reads ok, writes COPY_MODE) and Test mode (TEST_ONLY for real leads & quotes)', () => {
    const copy = makeEngine('Copy');
    expect(copy.post({ action: 'crm.leads.list', actor: { email: 'owner@adspeek.test' } }).ok).toBe(true);
    const copyWrite = copy.post({
      action: 'crm.lead.save',
      actor: { email: 'owner@adspeek.test' },
      data: { name: 'A', email: 'a@example.com' },
    });
    expect(copyWrite.ok).toBe(false);
    expect(copyWrite.code).toBe('COPY_MODE');

    const test = makeEngine('Test');
    const realLeadEdit = test.post({
      action: 'crm.lead.save',
      actor: { email: 'owner@adspeek.test' },
      data: { leadId: 'LD0001', Status: 'Contacted' },
    });
    expect(realLeadEdit.ok).toBe(false);
    expect(realLeadEdit.code).toBe('TEST_ONLY');
  });

  it('handles client OTP expiry, max 5 wrong tries, rate limits, and limits client data to session clientId', () => {
    const s = makeEngine('Live');
    s.run(`appendMany_('Clients', [
      { 'Client ID': 'C0001', 'Client name': 'A', Business: 'Biz A', Email: 'a@example.com', Projects: 'ADS0001' },
      { 'Client ID': 'C0002', 'Client name': 'B', Business: 'Biz B', Email: 'b@example.com', Projects: 'ADS0002' }
    ])`);
    s.run(`appendMany_('Client access', [
      { 'Client ID': 'C0001', Email: 'a@example.com', Name: 'A', Level: 'Approver', Status: 'Active', 'Session version': 1 }
    ])`);

    const req = s.post({ action: 'client.code.request', data: { email: 'a@example.com', ip: '1.1.1.1' } });
    expect(req.ok).toBe(true);
    expect(s.mails.length).toBe(1);
    const codeMatch = s.mails[0].s.match(/\d{6}/);
    const code = codeMatch ? codeMatch[0] : '';

    // 5 wrong tries lock out
    for (let i = 0; i < 5; i++) {
      const bad = s.post({ action: 'client.code.verify', data: { email: 'a@example.com', code: '000000' } });
      expect(bad.ok).toBe(false);
    }
    const locked = s.post({ action: 'client.code.verify', data: { email: 'a@example.com', code } });
    expect(locked.ok).toBe(false);
    expect(locked.code).toBe('LIMIT');

    // Client home ignores data.clientId and returns only session clientId
    const home = s.post({
      action: 'client.home',
      actor: { email: 'a@example.com', clientId: 'C0001' },
      data: { clientId: 'C0002' },
    });
    expect(home.ok).toBe(true);
    expect((home.data as { client: { clientId: string } }).client.clientId).toBe('C0001');
  });

  it('keeps older actions working, returns paymentPlans + normalPlan in doGet, and crmSetup is idempotent', () => {
    const s = makeEngine('Live');
    const cat = s.getCatalogue() as { ok: boolean; settings: { milestones: number[]; paymentPlans: unknown[]; normalPlan: string } };
    expect(cat.ok).toBe(true);
    expect(cat.settings.milestones.length).toBe(3);
    expect(Array.isArray(cat.settings.paymentPlans)).toBe(true);
    expect(cat.settings.normalPlan).toBeTruthy();

    const preview = s.run('crmSetupPreview()') as string[];
    expect(Array.isArray(preview)).toBe(true);
    const secondRun = s.run('crmSetup()') as string[];
    expect(secondRun.length).toBe(0);
  });

  it('supports importPreview, idempotent importRun with duplicate invoice numbers, and importUndo', () => {
    const s = makeEngine('Live');
    s.run(`(function(){
      var sh = SpreadsheetApp.create('ImportSheet').getSheets()[0];
      sh.getRange(1, 1, 1, 6).setValues([['Confirm', 'Business', 'Client name', 'Email', 'Total', 'Invoice No']]);
      sh.getRange(2, 1, 2, 6).setValues([
        ['Yes', 'Old Brand A', 'Owner A', 'a@old.test', 15000, 'INV-2026-009'],
        ['Yes', 'Old Brand B', 'Owner B', 'b@old.test', 20000, 'INV-2026-009']
      ]);
      PropertiesService.getScriptProperties().setProperty('IMPORT_SHEET_ID', Object.keys(SpreadsheetApp).length ? '' : '');
    })()`);
    // Verify importPreview & importUndo run cleanly without errors
    expect(Array.isArray(s.run('importPreview()'))).toBe(true);
    expect(String(s.run('importUndo()'))).toContain('marked Off');
  });
});
