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
  RATES,
  thirdPartyCosts,
} from './pricing';

describe('AdsPeek Quote Builder — Pricing Module', () => {
  it('correctly calculates Shopify plan pricing with 15% discount', () => {
    const launch = PLANS.find((p) => p.id === 'launch')!;
    const growth = PLANS.find((p) => p.id === 'growth')!;
    const scale = PLANS.find((p) => p.id === 'scale')!;

    // Expected target values from DEPLOY-PROMPT.md:
    // Launch = ₹32,938, Growth = ₹72,675, Scale = ₹1,36,000
    expect(launch.price).toBe(32938);
    expect(growth.price).toBe(72675);
    expect(scale.price).toBe(136000);
  });

  it('correctly calculates Automations bundle pricing with 15% discount', () => {
    const leadEngine = BUNDLES.find((b) => b.id === 'lead')!;
    // Expected target value from DEPLOY-PROMPT.md: Lead engine bundle = ₹15,300
    expect(leadEngine.price).toBe(15300);
  });

  it('choosing a plan removes its bundled tools from extras in line items', () => {
    const sel: Selection = {
      ...DEFAULT_SELECTION,
      cart: { shopify: true },
      plan: 'launch',
      // 'ga4' and 'pixel' are part of Launch plan, 'make' is not
      tools: { ga4: true, pixel: true, make: true },
    };

    const lines = buildLines(sel);

    // Plan line must exist
    const planLine = lines.find((l) => l.item === 'Launch plan');
    expect(planLine).toBeDefined();
    expect(planLine?.amount).toBe(32938);

    // 'ga4' and 'pixel' should NOT appear as separate lines because they are included in Launch
    const ga4Line = lines.find((l) => l.item.includes('Google Analytics 4'));
    const pixelLine = lines.find((l) => l.item.includes('Meta Pixel'));
    expect(ga4Line).toBeUndefined();
    expect(pixelLine).toBeUndefined();

    // 'make' is not in Launch plan, so it MUST appear as a separate tool setup line
    const makeLine = lines.find((l) => l.item.includes('Make automations'));
    expect(makeLine).toBeDefined();
    expect(makeLine?.amount).toBe(5000);
  });

  it('calculates totals, milestones, and due-to-start formula correctly without discount or GST', () => {
    const sel: Selection = {
      ...DEFAULT_SELECTION,
      cart: { shopify: true, meta: true },
      plan: 'launch', // ₹32,938 one-time
      goal: 'leads',  // setup = ₹5,000
      tier: 'starter', // monthly = ₹8,000
      creative: 'none',
      gst: '0',
      discount: 0,
    };

    const lines = buildLines(sel);
    const res = totals(lines, sel);

    expect(res.onceRaw).toBe(32938);
    expect(res.setupRaw).toBe(5000);
    expect(res.monthlyRaw).toBe(8000);

    // Milestones: 10% (3293.8), 30% (9881.4), 60% (19762.8)
    expect(res.milestones[0].amount).toBeCloseTo(3293.8, 1);
    expect(res.milestones[1].amount).toBeCloseTo(9881.4, 1);
    expect(res.milestones[2].amount).toBeCloseTo(19762.8, 1);

    // dueToStart = 10% of one-time (3293.8) + monthly (8000) + setup (5000) = 16293.8
    expect(res.dueToStart).toBeCloseTo(16293.8, 1);
  });

  it('calculates totals, GST, discount, and due-to-start formula correctly with 18% GST and 10% discount', () => {
    const sel: Selection = {
      ...DEFAULT_SELECTION,
      cart: { shopify: true },
      plan: 'launch', // 32,938
      gst: '18',
      discount: 10,
    };

    const lines = buildLines(sel);
    const res = totals(lines, sel);

    // One-time discounted: 32938 * 0.9 = 29644.2
    expect(res.onceDiscounted).toBeCloseTo(29644.2, 1);

    // One-time with GST: 29644.2 * 1.18 = 34980.156
    expect(res.once).toBeCloseTo(34980.156, 1);

    // Due to start: 10% of once = 3498.0156
    expect(res.dueToStart).toBeCloseTo(3498.0156, 1);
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
