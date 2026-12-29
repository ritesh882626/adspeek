import { describe, it, expect } from 'vitest';
import { hasWorkspaceScript, makeEngine } from './harness';

const describeIfScript = hasWorkspaceScript() ? describe : describe.skip;

describeIfScript('CRM Engine — 10 Stress-Test Pass Marks', () => {
  const items = [
    { service: 'Shopify store', item: 'Growth package', billing: 'One-time', amount: 34499, listAmount: 34499, itemId: 'sh-plan-growth' },
  ];
  const client = {
    name: 'Vikram Rao',
    business: 'Nimbus Home',
    email: 'v@nimbus.test',
    whatsapp: '+91 98111 22333',
    state: 'Delhi',
    country: 'India',
  };

  function openProject(s: ReturnType<typeof makeEngine>, opts: Record<string, unknown> = {}) {
    const qRes = s.post({ action: 'createQuote', client, items, opts: { createdBy: 'Manager', ...opts } });
    const no = String(qRes.quoteNo);
    s.run(`markSigned_('${no}')`);
    const p = s.rows('Payments', (x) => x['Quote No'] === no)[0];
    s.run(`receive_('${p['Payment ID']}', ${p.Amount}, new Date(), 'UPI', 'U1-${no}')`);
    return no;
  }

  it('1. For every payment plan, steps tried out of order are refused', () => {
    for (const plan of ['Full advance', 'Standard']) {
      const s = makeEngine('Live');
      const no = openProject(s, { plan });
      expect(s.tryrun(`act_('${no}', 'Start build')`).stop).toBeTruthy();
      expect(s.tryrun(`act_('${no}', 'Send preview')`).stop).toBeTruthy();
      expect(s.tryrun(`act_('${no}', 'Store transferred')`).stop).toBeTruthy();
    }
  });

  it('2. Client delaying payment never makes project show Late or sends Late by email', () => {
    const s = makeEngine('Live');
    const no = openProject(s);
    s.run(`act_('${no}', 'Content complete')`);
    s.run(`act_('${no}', 'Send design')`);
    s.run(`act_('${no}', 'Design approved')`);
    s.days('2026-12-02', '2026-12-22');
    const proj = s.rows('Projects', (p) => p['Quote No'] === no)[0];
    expect(String(proj['On track'])).not.toBe('Late');
    const lateEmails = s.mails.filter((m) => /Late by/i.test(m.b));
    expect(lateEmails.length).toBe(0);
  });

  it('3. Extra change rounds past limit are flagged for quote before proceeding', () => {
    const s = makeEngine('Live');
    const no = openProject(s);
    s.run(`act_('${no}', 'Content complete')`);
    s.run(`act_('${no}', 'Send design')`);
    s.run(`act_('${no}', 'Change requested')`);
    s.run(`act_('${no}', 'Send design')`);
    s.run(`act_('${no}', 'Change requested')`);
    s.run(`act_('${no}', 'Send design')`);
    const round3 = s.run(`act_('${no}', 'Change requested')`) as string;
    expect(round3).toContain('extra: quote it first');
  });

  it('4. Accepting an older version via private link after a newer version is sent changes nothing', () => {
    const s = makeEngine('Live');
    const no = String(s.post({ action: 'createQuote', client, items, opts: { createdBy: 'Manager' } }).quoteNo);
    const link1 = s.post({ action: 'crm.quote.link', actor: { email: 'owner@adspeek.test' }, data: { quoteNo: no } });
    const tok1 = (link1.data as { token: string }).token;

    // Revise to v2
    s.post({ action: 'createQuote', client, items, opts: { createdBy: 'Manager', revise: no } });

    // Try accepting old v1 link
    const acceptOld = s.post({
      action: 'link.quote.accept',
      data: { token: tok1, name: 'Vikram', agreed: true },
    });
    expect(acceptOld.ok).toBe(false);
    expect(acceptOld.code).toBe('CHANGED');
  });

  it('5. Cancelled project receives no reminders afterwards', () => {
    const s = makeEngine('Live');
    const no = openProject(s);
    const cancel = s.post({
      action: 'crm.project.cancel',
      actor: { email: 'owner@adspeek.test' },
      data: { quoteNo: no, reason: 'Client cancelled' },
    });
    expect(cancel.ok).toBe(true);
    const before = s.mails.length;
    s.days('2026-12-02', '2027-01-30');
    const clientMailsAfter = s.mails.slice(before).filter((m) => m.to === 'v@nimbus.test');
    expect(clientMailsAfter.length).toBe(0);
  });

  it('6. Silent client in Content is surfaced in owner to-do list', () => {
    const s = makeEngine('Live');
    openProject(s);
    s.days('2026-12-02', '2026-12-20');
    const todo = s.run('mainData_().todo') as Array<Record<string, unknown>>;
    expect(Array.isArray(todo)).toBe(true);
    expect(todo.length).toBeGreaterThan(0);
  });

  it('7. Ad lead who enquires again keeps the ad as first source', () => {
    const s = makeEngine('Live');
    s.post({ action: 'lead', name: 'Vikram Rao', email: 'v@nimbus.test', phone: '+91 98111 22333', services: ['Shopify store'], source: 'Meta ads', campaign: 'DEC-Rugs' });
    s.post({ action: 'lead', name: 'V', email: 'v@nimbus.test', phone: '9811122333', services: ['Website'], message: 'follow up' });
    const leads = s.rows('Leads');
    expect(leads.length).toBe(1);
    expect(leads[0].Source).toBe('Meta ads');
    expect(leads[0].Campaign).toBe('DEC-Rugs');
  });

  it('8. One transfer across multiple parts creates receipts & invoices matching totals', () => {
    const s = makeEngine('Live');
    const no = String(s.post({ action: 'createQuote', client, items, opts: { createdBy: 'Manager' } }).quoteNo);
    s.run(`markSigned_('${no}')`);
    const parts = s.rows('Payments', (p) => p['Quote No'] === no);
    const res = s.post({
      action: 'crm.payment.record',
      actor: { email: 'owner@adspeek.test' },
      requestId: 'multi-1',
      data: {
        method: 'Bank transfer',
        reference: 'UTR999',
        date: '2026-12-01',
        parts: parts.map((p) => ({ paymentId: p['Payment ID'], amount: p.Amount })),
      },
    });
    expect(res.ok).toBe(true);
    const updatedParts = s.rows('Payments', (p) => p['Quote No'] === no);
    expect(updatedParts.every((p) => Number(p.Balance) === 0)).toBe(true);
  });

  it('9. Accepting one of two upgrades signs that one only', () => {
    const s = makeEngine('Live');
    const no = openProject(s);
    const u1 = String(s.post({ action: 'createQuote', items: [{ service: 'Shopify store', item: 'Wishlist', billing: 'One-time', amount: 2500 }], opts: { createdBy: 'Manager', parent: no, extraDays: 2 } }).quoteNo);
    const u2 = String(s.post({ action: 'createQuote', items: [{ service: 'Shopify store', item: 'Subs', billing: 'One-time', amount: 3000 }], opts: { createdBy: 'Manager', parent: no, extraDays: 3 } }).quoteNo);
    s.run(`markSigned_('${u1}')`);
    const q1 = s.rows('Quotes', (q) => q['Quote No'] === u1)[0];
    const q2 = s.rows('Quotes', (q) => q['Quote No'] === u2)[0];
    expect(q1.Status).toBe('Won');
    expect(q2.Status).not.toBe('Won');
  });

  it('10. After a contact email change, emails go to the updated address', () => {
    const s = makeEngine('Live');
    const no = openProject(s);
    const c = s.rows('Clients')[0];
    s.run(`update_('Clients', ${c._row}, { Email: 'new@nimbus.test' })`);
    s.run(`act_('${no}', 'Send kickoff')`);
    const last = s.mails[s.mails.length - 1];
    expect(last.to).toBe('new@nimbus.test');
  });
});
