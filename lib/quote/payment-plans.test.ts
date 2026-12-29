import { describe, it, expect } from 'vitest';
import { computePaymentSchedule, WorkspacePaymentRow } from './workspace';
import { hasWorkspaceScript, makeEngine } from '@/apps-script/tests/harness';

describe('Flexible N-part payment plans (DATA-AND-API section 7)', () => {
  const mk = (shares: number[], fixedAmounts?: number[]): WorkspacePaymentRow[] =>
    shares.map((share, idx) => ({
      payment: `Part ${idx + 1}`,
      share: fixedAmounts?.[idx] ? 0 : share,
      amount: fixedAmounts?.[idx] || 0,
      when: idx === 0 ? 'On signing' : 'Before transfer',
      waits: 'Yes',
    }));

  it('computes 100, 50/50, 40/60, 25/50/25, and 33.33/33.33/33.34 cleanly', () => {
    expect(computePaymentSchedule(34499, mk([100])).computedAmounts).toEqual([34499]);
    expect(computePaymentSchedule(34499, mk([50, 50])).computedAmounts).toEqual([17250, 17249]);
    expect(computePaymentSchedule(34499, mk([40, 60])).computedAmounts).toEqual([13800, 20699]);
    expect(computePaymentSchedule(34499, mk([25, 50, 25])).computedAmounts).toEqual([8625, 17250, 8624]);
    expect(computePaymentSchedule(14999, mk([33.33, 33.33, 33.34])).computedAmounts).toEqual([4999, 4999, 5001]);
  });

  it('supports one fixed amount plus percentages and uneven totals like 14,999 and 34,499', () => {
    const res1 = computePaymentSchedule(14999, mk([0, 50, 50], [5000, 0, 0]));
    expect(res1.isValid).toBe(true);
    expect(res1.computedAmounts).toEqual([5000, 5000, 4999]);

    const res2 = computePaymentSchedule(34499, mk([0, 40, 60], [4499, 0, 0]));
    expect(res2.isValid).toBe(true);
    expect(res2.computedAmounts).toEqual([4499, 12000, 18000]);
  });

  it('refuses shares adding up to 99%', () => {
    const bad = computePaymentSchedule(20000, mk([40, 59]));
    expect(bad.isValid).toBe(false);
    expect(bad.error).toContain('100%');
  });

  const itIfScript = hasWorkspaceScript() ? it : it.skip;

  itIfScript('matches Apps Script buildPayments_ rupee amounts across all plans and preserves paid part 1 on edit', () => {
    const cases: Array<{ total: number; rows: WorkspacePaymentRow[] }> = [
      { total: 14999, rows: mk([100]) },
      { total: 34499, rows: mk([50, 50]) },
      { total: 34499, rows: mk([40, 60]) },
      { total: 34499, rows: mk([25, 50, 25]) },
      { total: 14999, rows: mk([33.33, 33.33, 33.34]) },
      { total: 34499, rows: mk([0, 50, 50], [4499, 0, 0]) },
    ];

    for (const c of cases) {
      const s = makeEngine('Live');
      const res = s.post({
        action: 'createQuote',
        client: { name: 'Vikram', business: 'Nimbus', email: 'v@nimbus.test', whatsapp: '+91 98111 22333', state: 'Delhi', country: 'India' },
        items: [{ service: 'Shopify store', item: 'Growth package', billing: 'One-time', amount: c.total, listAmount: c.total }],
        opts: { createdBy: 'Manager', payments: c.rows },
      });
      const no = String(res.quoteNo);
      const scriptAmts = s.rows('Payments', (p) => p['Quote No'] === no).map((p) => Number(p.Amount));
      const webAmts = computePaymentSchedule(c.total, c.rows).computedAmounts;
      expect(scriptAmts).toEqual(webAmts);
    }

    // Edit after part 1 is paid -> part 1 is locked and untouched
    const s = makeEngine('Live');
    const qRes = s.post({
      action: 'createQuote',
      client: { name: 'Vikram', business: 'Nimbus', email: 'v@nimbus.test', whatsapp: '+91 98111 22333', state: 'Delhi', country: 'India' },
      items: [{ service: 'Shopify store', item: 'Growth package', billing: 'One-time', amount: 34499, listAmount: 34499 }],
      opts: { createdBy: 'Manager', payments: mk([25, 50, 25]) },
    });
    const no = String(qRes.quoteNo);
    s.run(`markSigned_('${no}')`);
    s.run(`receive_('${no}-1', 8625, new Date(), 'UPI', 'U1')`);
    s.ctx.__newPlan = mk([25, 75]);
    s.run(`buildPayments_('${no}', __newPlan)`);
    const afterPays = s.rows('Payments', (p) => p['Quote No'] === no);
    expect(Number(afterPays[0].Received)).toBe(8625);
    expect(Number(afterPays[1].Amount)).toBe(34499 - 8625);
  });
});
