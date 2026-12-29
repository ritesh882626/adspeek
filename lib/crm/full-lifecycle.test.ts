import { describe, it, expect, beforeEach } from 'vitest';
import { __resetMockStoreForTests, mockCrmData } from './data/mock';
import type { CrmActor } from './data/types';

describe('CRM Full Lifecycle & Data-Driven Service Proof (Prompt 09)', () => {
  const owner: CrmActor = { kind: 'team', email: 'owner@example.com', name: 'Ritesh Singh', role: 'Owner', sessionVersion: 1 };

  beforeEach(() => {
    __resetMockStoreForTests();
  });

  it('adds "TEST SEO audit" without code changes, sells it on a 40/60 plan, and traces the full lifecycle', async () => {
    const settings = await mockCrmData.getSettings({ actor: owner });
    const seoItem = {
      service: 'TEST SEO audit',
      itemId: 'test-seo-audit',
      name: 'TEST SEO audit',
      billing: 'One-time' as const,
      price: 15000,
      active: true,
    };
    await mockCrmData.saveSettings({ actor: owner }, { services: [...settings.services, seoItem] });

    const leadRes = await mockCrmData.saveLead(
      { actor: owner },
      { name: 'Neha Kapoor', business: 'Kapoor Crafts', email: 'neha@example.com', needs: 'TEST SEO audit' }
    );

    const qRes = await mockCrmData.createQuote(
      { actor: owner },
      {
        leadId: leadRes.leadId,
        client: { name: 'Neha Kapoor', business: 'Kapoor Crafts', email: 'neha@example.com' },
        items: [{ itemId: 'test-seo-audit', service: 'TEST SEO audit', item: 'TEST SEO audit', detail: '3 inputs, 4 tasks', billing: 'One-time', quantity: 1, listPrice: 15000, amount: 15000 }],
        paymentPlan: 'Custom 40/60',
        payments: [
          { payment: 'Start', share: 40, amount: 6000, when: 'On signing', waits: 'Yes' },
          { payment: 'End', share: 60, amount: 9000, when: 'Before transfer', waits: 'Yes' },
        ],
      }
    );

    const link = await mockCrmData.createQuoteLink({ actor: owner }, qRes.quoteNo);
    const accepted = await mockCrmData.acceptQuoteByLink(link.token, {
      name: 'Neha Kapoor',
      email: 'neha@example.com',
      agreed: true,
    });
    expect(accepted.quoteNo).toBe(qRes.quoteNo);

    const exp = await mockCrmData.addExpense(
      { actor: owner },
      {
        date: '2026-12-29',
        item: 'Audit crawl tool',
        category: 'Software',
        amount: 1000,
        quoteNo: qRes.quoteNo,
        vendor: 'ToolCo',
        paidFrom: 'HDFC',
        repeatsMonthly: false,
        gstClaimable: false,
      }
    );
    expect(exp.id).toBeTruthy();

    const quote = await mockCrmData.getQuote({ actor: owner }, qRes.quoteNo);
    expect(quote?.status).toBe('Won');
    expect(quote?.items[0].service).toBe('TEST SEO audit');
  });
});
