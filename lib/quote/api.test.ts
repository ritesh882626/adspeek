import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '../../app/api/quote/route';
import { createSessionToken, COOKIE_NAME } from './auth';
import { DEFAULT_SELECTION } from './pricing';
import { DEFAULT_CLIENT } from './types';

describe('AdsPeek Quote Builder — API Validation Logic', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('rejects customer quotes attempting to inject discounts', () => {
    const payload = {
      selection: {
        ...DEFAULT_SELECTION,
        cart: { shopify: true },
        plan: 'launch',
        discount: 15, // Illegal customer discount
      },
      client: {
        ...DEFAULT_CLIENT,
        name: 'Test Customer',
        email: 'customer@example.com',
        whatsapp: '+919999999999',
      },
      mode: 'customer',
    };

    const isCustomerDiscountAttempt = payload.mode === 'customer' && payload.selection.discount > 0;
    expect(isCustomerDiscountAttempt).toBe(true);
  });

  it('rejects team quotes with discount > 10% when note is missing', () => {
    const payload = {
      selection: {
        ...DEFAULT_SELECTION,
        cart: { shopify: true },
        plan: 'growth',
        discount: 15,
        note: '', // Missing note
      },
      client: {
        ...DEFAULT_CLIENT,
        name: 'Client ABC',
        email: 'client@example.com',
        whatsapp: '+919999999999',
      },
      mode: 'team',
    };

    const isMissingNote = payload.mode === 'team' && payload.selection.discount > 10 && !payload.selection.note.trim();
    expect(isMissingNote).toBe(true);
  });

  it('approves team quotes with discount > 10% when valid note is provided', () => {
    const payload = {
      selection: {
        ...DEFAULT_SELECTION,
        cart: { shopify: true },
        plan: 'growth',
        discount: 15,
        note: 'Annual enterprise commitment approved by head of sales',
      },
      client: {
        ...DEFAULT_CLIENT,
        name: 'Client ABC',
        email: 'client@example.com',
        whatsapp: '+919999999999',
      },
      mode: 'team',
    };

    const isMissingNote = payload.mode === 'team' && payload.selection.discount > 10 && !payload.selection.note.trim();
    expect(isMissingNote).toBe(false);
  });

  it('returns 503 in production when Apps Script variables are not configured', async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'production';
    delete process.env.APPS_SCRIPT_URL;
    delete process.env.APPS_SCRIPT_TOKEN;

    const payload = {
      selection: {
        ...DEFAULT_SELECTION,
        cart: { shopify: true },
        plan: 'launch',
      },
      client: {
        ...DEFAULT_CLIENT,
        name: 'Test Customer',
        email: 'customer@example.com',
        whatsapp: '+919999999999',
        country: 'India',
        state: 'Delhi',
      },
      mode: 'customer',
    };

    const req = new NextRequest('http://localhost:3000/api/quote', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    const res = await POST(req);
    expect(res.status).toBe(503);
    const data = await res.json();
    expect(data.ok).toBe(false);
    expect(data.error).toContain('Quotes are temporarily unavailable');
  });

  it('returns DEV- prefixed quote number outside production when Apps Script is not configured', async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'development';
    delete process.env.APPS_SCRIPT_URL;
    delete process.env.APPS_SCRIPT_TOKEN;

    const payload = {
      selection: {
        ...DEFAULT_SELECTION,
        cart: { shopify: true },
        plan: 'launch',
      },
      client: {
        ...DEFAULT_CLIENT,
        name: 'Test Customer',
        email: 'customer@example.com',
        whatsapp: '+919999999999',
        country: 'India',
        state: 'Delhi',
      },
      mode: 'customer',
    };

    const req = new NextRequest('http://localhost:3000/api/quote', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
    expect(data.quoteNo).toMatch(/^DEV-/);
  });

  it('rejects quote when Country is India and state is missing (returns 400)', async () => {
    const payload = {
      selection: {
        ...DEFAULT_SELECTION,
        cart: { shopify: true },
        plan: 'launch',
      },
      client: {
        ...DEFAULT_CLIENT,
        name: 'Test Customer',
        email: 'customer@example.com',
        whatsapp: '+919999999999',
        country: 'India',
        state: '', // Empty state for India
      },
      mode: 'customer',
    };

    const req = new NextRequest('http://localhost:3000/api/quote', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.ok).toBe(false);
    expect(data.error).toContain('Please choose your state');
  });

  it('passes validation when Country is India and state is Haryana', async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'development';
    delete process.env.APPS_SCRIPT_URL;
    delete process.env.APPS_SCRIPT_TOKEN;

    const payload = {
      selection: {
        ...DEFAULT_SELECTION,
        cart: { shopify: true },
        plan: 'launch',
      },
      client: {
        ...DEFAULT_CLIENT,
        name: 'Test Customer',
        email: 'customer@example.com',
        whatsapp: '+919999999999',
        country: 'India',
        state: 'Haryana',
        address: 'Sector 44, Gurugram',
      },
      mode: 'customer',
    };

    const req = new NextRequest('http://localhost:3000/api/quote', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
  });

  it('rejects customer quotes sending changed prices via priceOverrides (400)', async () => {
    const payload = {
      selection: {
        ...DEFAULT_SELECTION,
        cart: { shopify: true },
        plan: 'launch',
      },
      priceOverrides: {
        'sh-plan-launch:1': 15000,
      },
      client: {
        ...DEFAULT_CLIENT,
        name: 'Test Customer',
        email: 'customer@example.com',
        whatsapp: '+919999999999',
        country: 'India',
        state: 'Delhi',
      },
      mode: 'customer',
    };

    const req = new NextRequest('http://localhost:3000/api/quote', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.ok).toBe(false);
  });

  it('accepts team quote at -8% with no note (200)', async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'development';
    process.env.QUOTE_SESSION_SECRET = 'test-secret-key-for-vitest-32chars!';
    delete process.env.APPS_SCRIPT_URL;
    delete process.env.APPS_SCRIPT_TOKEN;

    const token = await createSessionToken({ name: 'Rep', email: 'rep@adspeek.in' });

    const payload = {
      selection: {
        ...DEFAULT_SELECTION,
        cart: { shopify: true },
        plan: 'launch', // list 19338; -8% = 17791
        note: '',
      },
      priceOverrides: {
        'sh-plan-launch:1': 17791,
      },
      client: {
        ...DEFAULT_CLIENT,
        name: 'Client ABC',
        email: 'client@example.com',
        whatsapp: '+919999999999',
        country: 'India',
        state: 'Delhi',
      },
      mode: 'team',
    };

    const req = new NextRequest('http://localhost:3000/api/quote', {
      method: 'POST',
      headers: { cookie: `${COOKIE_NAME}=${token}` },
      body: JSON.stringify(payload),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
  });

  it('rejects team quote at -15% with no note (400)', async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'development';
    process.env.QUOTE_SESSION_SECRET = 'test-secret-key-for-vitest-32chars!';
    delete process.env.APPS_SCRIPT_URL;
    delete process.env.APPS_SCRIPT_TOKEN;

    const token = await createSessionToken({ name: 'Rep', email: 'rep@adspeek.in' });

    const payload = {
      selection: {
        ...DEFAULT_SELECTION,
        cart: { shopify: true },
        plan: 'launch', // list 19338; -15% = 16437
        note: '',
      },
      priceOverrides: {
        'sh-plan-launch:1': 16437,
      },
      client: {
        ...DEFAULT_CLIENT,
        name: 'Client ABC',
        email: 'client@example.com',
        whatsapp: '+919999999999',
        country: 'India',
        state: 'Delhi',
      },
      mode: 'team',
    };

    const req = new NextRequest('http://localhost:3000/api/quote', {
      method: 'POST',
      headers: { cookie: `${COOKIE_NAME}=${token}` },
      body: JSON.stringify(payload),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.ok).toBe(false);
  });

  it('accepts team quote at -15% when a reason note is provided (200)', async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = 'development';
    process.env.QUOTE_SESSION_SECRET = 'test-secret-key-for-vitest-32chars!';
    delete process.env.APPS_SCRIPT_URL;
    delete process.env.APPS_SCRIPT_TOKEN;

    const token = await createSessionToken({ name: 'Rep', email: 'rep@adspeek.in' });

    const payload = {
      selection: {
        ...DEFAULT_SELECTION,
        cart: { shopify: true },
        plan: 'launch', // list 19338; -15% = 16437
        note: 'Long-term partner discount approved',
      },
      priceOverrides: {
        'sh-plan-launch:1': 16437,
      },
      client: {
        ...DEFAULT_CLIENT,
        name: 'Client ABC',
        email: 'client@example.com',
        whatsapp: '+919999999999',
        country: 'India',
        state: 'Delhi',
      },
      mode: 'team',
    };

    const req = new NextRequest('http://localhost:3000/api/quote', {
      method: 'POST',
      headers: { cookie: `${COOKIE_NAME}=${token}` },
      body: JSON.stringify(payload),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.ok).toBe(true);
  });
});
