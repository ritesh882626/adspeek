import { describe, it, expect, beforeEach } from 'vitest';
import { __resetMockStoreForTests, mockCrmData } from './data/mock';
import { computePaymentSchedule, createResetQuoteState } from '@/lib/quote/workspace';
import type { CrmActor, CrmQuoteItem } from './data/types';

describe('CRM Quote Migration — Faults 1, 2, 3 (QUOTE-MIGRATION.md)', () => {
  const owner: CrmActor = { kind: 'team', email: 'owner@example.com', name: 'Ritesh Singh', role: 'Owner', sessionVersion: 1 };

  beforeEach(() => {
    __resetMockStoreForTests();
  });

  it('Fault 1: revising a 17-item quote keeps all 17 lines and exact ₹30,000 total', async () => {
    const seventeenItems: CrmQuoteItem[] = Array.from({ length: 17 }, (_, idx) => ({
      itemId: idx < 2 ? 'sh-plan-growth' : `custom-item-${idx + 1}`,
      service: 'Shopify store',
      item: `Deliverable ${idx + 1}`,
      detail: 'Scope line',
      billing: 'One-time',
      quantity: 1,
      listPrice: idx === 16 ? 6000 : 1500,
      amount: idx === 16 ? 6000 : 1500,
    }));

    const created = await mockCrmData.createQuote(
      { actor: owner },
      {
        client: { name: 'Client 17', business: 'Studio 17', email: 'c17@example.com' },
        items: seventeenItems,
      }
    );
    expect(created.total).toBe(30000);

    const revised = await mockCrmData.createQuote(
      { actor: owner },
      {
        reviseQuoteNo: created.quoteNo,
        client: { name: 'Client 17', business: 'Studio 17', email: 'c17@example.com' },
        items: seventeenItems,
      }
    );
    const fetched = await mockCrmData.getQuote({ actor: owner }, revised.quoteNo);
    expect(fetched?.version).toBe(2);
    expect(fetched?.items.length).toBe(17);
    expect(fetched?.total).toBe(30000);
  });

  it('Fault 2: starting a new quote clears lead, revise, upgrade, kept items, and payment plan', () => {
    const reset = createResetQuoteState('Three parts');
    expect(reset.leadId).toBeNull();
    expect(reset.reviseQuote).toBeNull();
    expect(reset.upgradeParent).toBeNull();
    expect(reset.customStoredItems).toEqual([]);
    expect(reset.selectedPlan).toBe('Three parts');
    expect(reset.customPlanMode).toBe(false);
    expect(reset.lockedKeys).toEqual({});
  });

  it('Fault 3: payment plan uses one-time + setup only and never splits monthly fees', async () => {
    const res = await mockCrmData.createQuote(
      { actor: owner },
      {
        client: { name: 'Monthly Client', business: 'Monthly Co', email: 'm@example.com' },
        items: [
          { itemId: 'sh-plan-growth', service: 'Shopify store', item: 'Store', detail: '', billing: 'One-time', quantity: 1, listPrice: 30000, amount: 30000 },
          { itemId: 'meta-setup', service: 'Meta Ads', item: 'Setup', detail: '', billing: 'Setup', quantity: 1, listPrice: 6000, amount: 6000 },
          { itemId: 'meta-mgmt', service: 'Meta Ads', item: 'Monthly', detail: '', billing: 'Monthly', quantity: 1, listPrice: 18000, amount: 18000 },
        ],
      }
    );
    // Total for payment parts = 30,000 + 6,000 = 36,000 (18,000 monthly excluded)
    expect(res.total).toBe(36000);
    const sched = computePaymentSchedule(res.total, [
      { payment: 'To start', share: 50, amount: 0, when: 'On signing', waits: 'Yes' },
      { payment: 'Before transfer', share: 50, amount: 0, when: 'Before transfer', waits: 'Yes' },
    ]);
    expect(sched.computedAmounts).toEqual([18000, 18000]);
  });
});
