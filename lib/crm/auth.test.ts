import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import { SignJWT } from 'jose';
import {
  __clearMeCheckCacheForTests,
  createCrmSessionToken,
  createOAuthStateToken,
  requireActor,
  verifyOAuthStateToken,
  verifySameOrigin,
} from './auth';
import { getCrmData } from './data';
import { __mutateMockMemberForTests, __resetMockStoreForTests } from './data/mock';
import { isLocalMockAuthAllowed } from './env';
import { isCrmOrPortalPath } from './paths';
import { middleware } from '@/middleware';
import robots from '@/app/robots';

describe('CRM Frame, Auth, Access, & Tracker Isolation', () => {
  const prevEnabled = process.env.CRM_ENABLED;
  const prevSource = process.env.CRM_DATA_SOURCE;
  const prevVercel = process.env.VERCEL;

  beforeEach(() => {
    process.env.CRM_ENABLED = 'true';
    process.env.CRM_DATA_SOURCE = 'mock';
    delete process.env.VERCEL;
    __resetMockStoreForTests();
    __clearMeCheckCacheForTests();
  });

  afterEach(() => {
    process.env.CRM_ENABLED = prevEnabled;
    process.env.CRM_DATA_SOURCE = prevSource;
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
  });

  it('returns 404 everywhere when CRM_ENABLED is off', async () => {
    process.env.CRM_ENABLED = 'false';
    const res = await requireActor('Overview', 'see', 'anything');
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(404);

    for (const p of ['/crm', '/client', '/q/abc']) {
      const req = new NextRequest(`http://localhost:3000${p}`);
      const mwRes = middleware(req);
      expect(mwRes.status).toBe(404);
    }
  });

  it('rejects signed out, tampered cookie, wrong account, and Off account', async () => {
    const noCookie = await requireActor('Overview', 'see', '');
    expect(noCookie.ok).toBe(false);
    if (!noCookie.ok) expect(noCookie.status).toBe(401);

    const tampered = await requireActor('Overview', 'see', 'bad.jwt.token');
    expect(tampered.ok).toBe(false);
    if (!tampered.ok) expect(tampered.status).toBe(401);

    const strangerToken = await createCrmSessionToken({
      email: 'stranger@example.com',
      name: 'Stranger',
      role: 'Owner',
      sessionVersion: 1,
    });
    const stranger = await requireActor('Overview', 'see', strangerToken);
    expect(stranger.ok).toBe(false);
    if (!stranger.ok) expect(stranger.status).toBe(401);

    __mutateMockMemberForTests('sales@example.com', { status: 'Off' });
    const offToken = await createCrmSessionToken({
      email: 'sales@example.com',
      name: 'Kabir Sharma',
      role: 'Sales',
      sessionVersion: 1,
    });
    const offRes = await requireActor('Leads', 'see', offToken);
    expect(offRes.ok).toBe(false);
    if (!offRes.ok) expect(offRes.status).toBe(401);
  });

  it('builds role-specific menus and ends session immediately when role changes', async () => {
    const data = getCrmData();
    const owner = await data.getMe('owner@example.com');
    const dev = await data.getMe('dev@example.com');
    const sales = await data.getMe('sales@example.com');
    const accounts = await data.getMe('accounts@example.com');
    expect(owner?.systems.some((s) => s.key === 'settings')).toBe(true);
    expect(dev?.systems.map((s) => s.key)).toEqual(['clients', 'projects']);
    expect(sales?.systems.some((s) => s.key === 'expenses')).toBe(false);
    expect(accounts?.systems.some((s) => s.key === 'leads')).toBe(false);

    const salesToken = await createCrmSessionToken({
      email: 'sales@example.com',
      name: 'Kabir Sharma',
      role: 'Sales',
      sessionVersion: 1,
    });
    const okBefore = await requireActor('Leads', 'see', salesToken);
    expect(okBefore.ok).toBe(true);

    // Role changes in Team tab -> existing session ends
    __mutateMockMemberForTests('sales@example.com', { role: 'Developer' });
    __clearMeCheckCacheForTests();
    const ended = await requireActor('Leads', 'see', salesToken);
    expect(ended.ok).toBe(false);
    if (!ended.ok) expect(ended.status).toBe(401);
  });

  it('rejects expired OAuth sign-in state and enforces Origin header on writes', async () => {
    const valid = await createOAuthStateToken({ state: 's1', nonce: 'n1', verifier: 'v1', next: '/crm' });
    expect((await verifyOAuthStateToken(valid))?.state).toBe('s1');

    const expiredJwt = await new SignJWT({ kind: 'oauth', state: 's1', nonce: 'n1', verifier: 'v1' })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime(Math.floor(Date.now() / 1000) - 60)
      .sign(new TextEncoder().encode('adspeek-crm-dev-secret-key-at-least-32-chars!'));
    expect(await verifyOAuthStateToken(expiredJwt)).toBeNull();

    const goodReq = new Request('http://localhost:3000/api/crm/auth/logout', {
      method: 'POST',
      headers: { origin: 'http://localhost:3000', host: 'localhost:3000' },
    });
    expect(verifySameOrigin(goodReq)).toBe(true);

    const badReq = new Request('http://localhost:3000/api/crm/auth/logout', {
      method: 'POST',
      headers: { origin: 'https://evil.example.com', host: 'localhost:3000' },
    });
    expect(verifySameOrigin(badReq)).toBe(false);
  });

  it('refuses sample mock logins in Vercel builds, with sheets data source, or on non-local hosts', () => {
    expect(isLocalMockAuthAllowed('localhost:3000')).toBe(true);

    process.env.VERCEL = '1';
    expect(isLocalMockAuthAllowed('localhost:3000')).toBe(false);
    delete process.env.VERCEL;

    process.env.CRM_DATA_SOURCE = 'sheets';
    expect(isLocalMockAuthAllowed('localhost:3000')).toBe(false);
    process.env.CRM_DATA_SOURCE = 'mock';

    expect(isLocalMockAuthAllowed('www.adspeek.in')).toBe(false);
  });

  it('keeps /quote and /questions allowed in robots.ts and excluded from CRM path matching', () => {
    expect(isCrmOrPortalPath('/crm')).toBe(true);
    expect(isCrmOrPortalPath('/crm/leads')).toBe(true);
    expect(isCrmOrPortalPath('/client')).toBe(true);
    expect(isCrmOrPortalPath('/q/abc')).toBe(true);
    expect(isCrmOrPortalPath('/quote')).toBe(false);
    expect(isCrmOrPortalPath('/quote/team')).toBe(false);
    expect(isCrmOrPortalPath('/questions')).toBe(false);
    expect(isCrmOrPortalPath('/questions/shopify-store-cost-india')).toBe(false);

    const rob = robots();
    const rule = Array.isArray(rob.rules) ? rob.rules[0] : rob.rules;
    const disallow = Array.isArray(rule.disallow) ? rule.disallow : [];
    expect(disallow).toContain('/crm');
    expect(disallow).toContain('/client');
    expect(disallow).toContain('/q/');
    expect(disallow).not.toContain('/q');
  });
});
