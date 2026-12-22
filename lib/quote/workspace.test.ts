import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST as quotePost } from '../../app/api/quote/route';
import { POST as workspacePost } from '../../app/api/quote/workspace/route';
import { createSessionToken, COOKIE_NAME } from './auth';
import { DEFAULT_SELECTION } from './pricing';
import { DEFAULT_CLIENT } from './types';
import { computePaymentSchedule } from './workspace';

describe('AdsPeek Workspace Integration & Validation', () => {
  const originalEnv = { ...process.env };
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env = { ...originalEnv };
    process.env.SESSION_SECRET = 'test-secret-for-vitest-at-least-32-chars!!';
    process.env.APPS_SCRIPT_URL = 'https://script.google.com/macros/s/fake-test-id/exec';
    process.env.APPS_SCRIPT_TOKEN = 'secret-workspace-token-do-not-leak';
  });

  afterEach(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('reuses the exact same requestId on a timeout retry and never exposes token', async () => {
    const seenRequestIds: string[] = [];
    let callCount = 0;

    global.fetch = vi.fn(async (_url, init) => {
      const body = typeof init?.body === 'string' ? JSON.parse(init.body) : {};
      if (body.action === 'options') {
        return new Response(JSON.stringify({ ok: true, reasonAbove: 10, largestDiscount: 50 }), { status: 200 });
      }
      if (body.action === 'createQuote') {
        callCount++;
        seenRequestIds.push(body.requestId);
        if (callCount === 1) {
          const err = new Error('The operation was aborted due to timeout');
          err.name = 'TimeoutError';
          throw err;
        }
        return new Response(JSON.stringify({ ok: true, quoteNo: 'TESTQ-2026-0001' }), { status: 200 });
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }) as typeof fetch;

    const req = new NextRequest('http://localhost/api/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requestId: '11111111-2222-3333-4444-555555555555',
        selection: { ...DEFAULT_SELECTION, cart: { shopify: true }, plan: 'launch' },
        client: {
          ...DEFAULT_CLIENT,
          name: 'Retry Client',
          email: 'retry@example.com',
          whatsapp: '+919876543210',
          state: 'Haryana',
        },
        mode: 'customer',
      }),
    });

    const res = await quotePost(req);
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(json.quoteNo).toBe('TESTQ-2026-0001');
    expect(seenRequestIds).toEqual([
      '11111111-2222-3333-4444-555555555555',
      '11111111-2222-3333-4444-555555555555',
    ]);
    expect(JSON.stringify(json)).not.toContain('secret-workspace-token-do-not-leak');
  });

  it('rejects customer mode requests containing team-only fields', async () => {
    const teamFields = [
      { plan: '50 / 50' },
      { payments: [{ payment: 'Adv', share: 100, amount: 0, when: 'Now', waits: 'Yes' }] },
      { workingDays: 12 },
      { revise: 'TESTQ-001' },
      { parent: 'TESTQ-001' },
      { leadId: 'L123' },
    ];

    for (const extra of teamFields) {
      const req = new NextRequest('http://localhost/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selection: { ...DEFAULT_SELECTION, cart: { shopify: true }, plan: 'launch' },
          client: {
            ...DEFAULT_CLIENT,
            name: 'Test Customer',
            email: 'cust@example.com',
            whatsapp: '+919876543210',
            state: 'Haryana',
          },
          mode: 'customer',
          ...extra,
        }),
      });
      const res = await quotePost(req);
      expect(res.status).toBe(400);
    }
  });

  it('blocks custom payment plans that do not add up to the quote total', () => {
    const badShares = computePaymentSchedule(100000, [
      { payment: 'A', share: 40, amount: 0, when: 'Start', waits: 'Yes' },
      { payment: 'B', share: 40, amount: 0, when: 'End', waits: 'Yes' },
    ]);
    expect(badShares.isValid).toBe(false);

    const exceedFixed = computePaymentSchedule(50000, [
      { payment: 'A', share: 0, amount: 60000, when: 'Start', waits: 'Yes' },
    ]);
    expect(exceedFixed.isValid).toBe(false);

    const validMixed = computePaymentSchedule(100000, [
      { payment: 'Fixed booking', share: 0, amount: 20000, when: 'Start', waits: 'Yes' },
      { payment: 'Mid', share: 50, amount: 0, when: 'Design', waits: 'Yes' },
      { payment: 'Final', share: 50, amount: 0, when: 'Launch', waits: 'Yes' },
    ]);
    expect(validMixed.isValid).toBe(true);
    expect(validMixed.computedAmounts).toEqual([20000, 40000, 40000]);
  });

  it('sends parent and extraDays and omits client for team upgrades', async () => {
    let sentPayload: Record<string, unknown> = {};

    global.fetch = vi.fn(async (_url, init) => {
      const body = typeof init?.body === 'string' ? JSON.parse(init.body) : {};
      if (body.action === 'options') {
        return new Response(JSON.stringify({ ok: true, reasonAbove: 10, largestDiscount: 50 }), { status: 200 });
      }
      if (body.action === 'createQuote') {
        sentPayload = body;
        return new Response(JSON.stringify({ ok: true, quoteNo: 'TESTQ-2026-0001-U1' }), { status: 200 });
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }) as typeof fetch;

    const sessionToken = await createSessionToken({ email: 'rep@adspeek.in', name: 'Rep' });
    const req = new NextRequest('http://localhost/api/quote', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `${COOKIE_NAME}=${sessionToken}`,
      },
      body: JSON.stringify({
        selection: { ...DEFAULT_SELECTION, cart: { shopify: true }, plan: 'launch' },
        mode: 'team',
        parent: 'TESTQ-2026-0001',
        type: 'Upgrade',
        extraDays: 7,
      }),
    });

    const res = await quotePost(req);
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.quoteNo).toBe('TESTQ-2026-0001-U1');
    expect((sentPayload.opts as Record<string, unknown>).parent).toBe('TESTQ-2026-0001');
    expect((sentPayload.opts as Record<string, unknown>).extraDays).toBe(7);
    expect(sentPayload.client).toBeUndefined();
  });

  it('/api/quote/workspace returns 401 without session and refuses invalid actions', async () => {
    const unauthReq = new NextRequest('http://localhost/api/quote/workspace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'options' }),
    });
    const unauthRes = await workspacePost(unauthReq);
    expect(unauthRes.status).toBe(401);

    const sessionToken = await createSessionToken({ email: 'rep@adspeek.in', name: 'Rep' });
    const badActionReq = new NextRequest('http://localhost/api/quote/workspace', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `${COOKIE_NAME}=${sessionToken}`,
      },
      body: JSON.stringify({ action: 'deleteAll' }),
    });
    const badActionRes = await workspacePost(badActionReq);
    expect(badActionRes.status).toBe(400);
  });
});
