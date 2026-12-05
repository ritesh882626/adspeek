import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { FALLBACK_CATALOGUE, CatalogueData } from './catalogue-types';
import {
  getShopifyTools,
  getMetaGoals,
  buildLines,
  DEFAULT_SELECTION,
} from './pricing';

vi.mock('server-only', () => ({}));

describe('Quote Catalogue — Dynamic Items & Fallback', () => {
  const originalEnv = { ...process.env };
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('hides an option when its row is missing or inactive from catalogue', () => {
    const filtered: CatalogueData = {
      ...FALLBACK_CATALOGUE,
      items: FALLBACK_CATALOGUE.items.filter((it) => it.id !== 'sh-tool-giftcards'),
    };
    const tools = getShopifyTools(filtered);
    expect(tools.find((t) => t.itemId === 'sh-tool-giftcards')).toBeUndefined();

    // Also if selected in state, buildLines does not emit a ₹0 line
    const lines = buildLines(
      {
        ...DEFAULT_SELECTION,
        cart: { shopify: true },
        tools: { 'sh-tool-giftcards': true },
      },
      filtered
    );
    expect(lines.find((l) => l.itemId === 'sh-tool-giftcards')).toBeUndefined();
  });

  it('automatically surfaces a new sh-tool-* row in Shopify tools', () => {
    const withNewTool: CatalogueData = {
      ...FALLBACK_CATALOGUE,
      items: [
        ...FALLBACK_CATALOGUE.items,
        {
          service: 'Shopify store',
          id: 'sh-tool-test',
          name: 'Test tool',
          description: 'Test description',
          price: 999,
          billing: 'One-time',
          unit: '',
          includes: [],
          sort: 999,
        },
      ],
    };
    const tools = getShopifyTools(withNewTool);
    const found = tools.find((t) => t.itemId === 'sh-tool-test');
    expect(found).toBeDefined();
    expect(found?.fee).toBe(999);
    expect(found?.name).toBe('Test tool');
  });

  it('dynamically creates a new Meta Ads goal from m-{goal}-* rows', () => {
    const withNewGoal: CatalogueData = {
      ...FALLBACK_CATALOGUE,
      items: [
        ...FALLBACK_CATALOGUE.items,
        { service: 'Meta Ads', id: 'm-podcast-setup', name: 'Meta Ads setup · Podcast', description: 'Setup', price: 3500, billing: 'Setup', unit: '', includes: [], sort: 200 },
        { service: 'Meta Ads', id: 'm-podcast-starter', name: 'Meta Ads Starter · Podcast', description: 'Starter', price: 6000, billing: 'Monthly', unit: '', includes: [], sort: 201 },
        { service: 'Meta Ads', id: 'm-podcast-growth', name: 'Meta Ads Growth · Podcast', description: 'Growth', price: 11000, billing: 'Monthly', unit: '', includes: [], sort: 202 },
        { service: 'Meta Ads', id: 'm-podcast-scale', name: 'Meta Ads Scale · Podcast', description: 'Scale', price: 16000, billing: 'Monthly', unit: '', includes: [], sort: 203 },
      ],
    };
    const goals = getMetaGoals(withNewGoal);
    const podcast = goals.find((g) => g.id === 'podcast');
    expect(podcast).toBeDefined();
    expect(podcast?.name).toBe('Podcast');
    expect(podcast?.setup).toBe(3500);
    expect(podcast?.tiers).toHaveLength(3);
  });

  it('uses fallback snapshot when fetch fails', async () => {
    process.env.APPS_SCRIPT_URL = 'https://script.google.com/macros/s/fake/exec';
    process.env.APPS_SCRIPT_TOKEN = 'fake-token';
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network down'));

    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { getCatalogue } = await import('./catalogue');
    const cat = await getCatalogue();

    expect(cat.ok).toBe(true);
    expect(cat.items.length).toBe(FALLBACK_CATALOGUE.items.length);
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('[catalogue] using fallback'));
  });
});
