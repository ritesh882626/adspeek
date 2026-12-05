import { describe, it, expect } from 'vitest';
import {
  PLANS,
  BUNDLES,
  DEFAULT_SELECTION,
  Selection,
  buildLines,
  totals,
  formatCurrency,
  isDiscountNoteRequired,
  validateQuoteDiscount,
  thirdPartyCosts,
} from './pricing';

describe('AdsPeek Quote Builder — Pricing Module', () => {
  it('correctly reads Shopify plan pricing from catalogue', () => {
    const launch = PLANS.find((p) => p.id === 'launch')!;
    const growth = PLANS.find((p) => p.id === 'growth')!;
    const scale = PLANS.find((p) => p.id === 'scale')!;

    expect(launch.price).toBe(19338);
    expect(growth.price).toBe(42075);
    expect(scale.price).toBe(79050);
  });

  it('correctly reads Automations bundle pricing from catalogue', () => {
    const leadEngine = BUNDLES.find((b) => b.id === 'lead')!;
    expect(leadEngine.price).toBe(15300);
  });

  it('choosing a plan removes its bundled tools from extras in line items', () => {
    const sel: Selection = {
      ...DEFAULT_SELECTION,
      cart: { shopify: true },
      plan: 'launch',
      // 'pixel' is part of Launch plan, 'make' is not
      tools: { pixel: true, make: true },
    };

    const lines = buildLines(sel);

    // Plan line must exist
    const planLine = lines.find((l) => l.item === 'Launch plan');
    expect(planLine).toBeDefined();
    expect(planLine?.amount).toBe(19338);
    expect(planLine?.itemId).toBe('sh-plan-launch');

    // 'pixel' should NOT appear as separate line because it is included in Launch
    const pixelLine = lines.find((l) => l.itemId === 'sh-tool-pixel');
    expect(pixelLine).toBeUndefined();

    // 'make' is not in Launch plan, so it MUST appear as a separate tool setup line
    const makeLine = lines.find((l) => l.itemId === 'sh-tool-make');
    expect(makeLine).toBeDefined();
    expect(makeLine?.amount).toBe(5000);
  });

  it('calculates totals, milestones, and due-to-start formula correctly without discount or GST', () => {
    const sel: Selection = {
      ...DEFAULT_SELECTION,
      cart: { shopify: true, meta: true },
      plan: 'launch', // ₹19,338 one-time
      goal: 'leads',  // setup = ₹5,000
      tier: 'starter', // monthly = ₹8,000
      creative: 'none',
      gst: '0',
      discount: 0,
    };

    const lines = buildLines(sel);
    const res = totals(lines, sel);

    expect(res.onceRaw).toBe(19338);
    expect(res.setupRaw).toBe(5000);
    expect(res.monthlyRaw).toBe(8000);

    // Milestones: 10% (1933.8), 30% (5801.4), 60% (11602.8)
    expect(res.milestones[0].amount).toBeCloseTo(1933.8, 1);
    expect(res.milestones[1].amount).toBeCloseTo(5801.4, 1);
    expect(res.milestones[2].amount).toBeCloseTo(11602.8, 1);

    // dueToStart = 10% of one-time (1933.8) + monthly (8000) + setup (5000) = 14933.8
    expect(res.dueToStart).toBeCloseTo(14933.8, 1);
  });

  it('calculates totals, GST, discount, and due-to-start formula correctly with 18% GST and 10% discount', () => {
    const sel: Selection = {
      ...DEFAULT_SELECTION,
      cart: { shopify: true },
      plan: 'launch', // 19,338
      gst: '18',
      discount: 10,
    };

    const lines = buildLines(sel);
    const res = totals(lines, sel);

    // One-time discounted: 19338 * 0.9 = 17404.2
    expect(res.onceDiscounted).toBeCloseTo(17404.2, 1);

    // One-time with GST: 17404.2 * 1.18 = 20536.956
    expect(res.once).toBeCloseTo(20536.956, 1);

    // Due to start: 10% of once = 2053.6956
    expect(res.dueToStart).toBeCloseTo(2053.6956, 1);
  });

  it('enforces discount rules: > 10% requires note, customer cannot discount', () => {
    // Customer mode
    expect(isDiscountNoteRequired(5, 'customer')).toBe(false);
    expect(isDiscountNoteRequired(15, 'customer')).toBe(false);
    expect(validateQuoteDiscount(5, '', 'customer').ok).toBe(false);
    expect(validateQuoteDiscount(0, '', 'customer').ok).toBe(true);

    // Team mode
    expect(isDiscountNoteRequired(10, 'team')).toBe(false);
    expect(isDiscountNoteRequired(10.5, 'team')).toBe(true);
    expect(isDiscountNoteRequired(15, 'team')).toBe(true);

    // Team validation
    expect(validateQuoteDiscount(10, '', 'team').ok).toBe(true);
    expect(validateQuoteDiscount(15, '', 'team').ok).toBe(false); // missing note
    expect(validateQuoteDiscount(15, 'Approved by head of sales', 'team').ok).toBe(true);
  });

  it('converts currencies correctly using fixed exchange rates', () => {
    const amountINR = 94850;
    expect(formatCurrency(amountINR, 'INR')).toBe('₹94,850');
    // USD rate 94.85 -> 94850 / 94.85 = 1000
    expect(formatCurrency(amountINR, 'USD')).toBe('$1,000');
    // EUR rate 108.68 -> 108680 / 108.68 = 1000
    expect(formatCurrency(108680, 'EUR')).toBe('€1,000');
  });

  it('compiles third party costs for Shopify, Meta Ads, and Automations', () => {
    const sel: Selection = {
      ...DEFAULT_SELECTION,
      cart: { shopify: true, meta: true, auto: true },
      plan: 'launch',
      goal: 'leads',
      tier: 'growth',
      bundles: { lead: true },
    };

    const costs = thirdPartyCosts(sel);
    expect(costs.some((c) => c.name.includes('Shopify'))).toBe(true);
    expect(costs.some((c) => c.name.includes('Meta'))).toBe(true);
    expect(costs.some((c) => c.name.includes('Automation'))).toBe(true);
  });
});
