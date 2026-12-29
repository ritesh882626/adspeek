import { describe, it, expect, beforeEach } from 'vitest';
import { __resetMockStoreForTests, mockCrmData } from './data/mock';
import { buildSafeClientPayload } from './client-portal';
import { createClientSessionToken, requireClientActor } from './auth';

describe('Client Portal Security & Allowlist (Prompt 08)', () => {
  beforeEach(() => {
    process.env.CRM_ENABLED = 'true';
    __resetMockStoreForTests();
  });

  it('blocks cross-client access across todos, designs, payments, and requests', async () => {
    await expect(mockCrmData.clientMarkTodoSent('C9999', 'TESTQ-2026-0002', '1')).rejects.toThrow(/Forbidden/);
    await expect(mockCrmData.clientDecideDesign('C9999', 'other@example.com', 'TESTQ-2026-0002', 'approve')).rejects.toThrow(/Forbidden/);
    await expect(mockCrmData.clientReportPaid('C9999', 'TESTQ-2026-0002-2', 'UTR-1')).rejects.toThrow(/Forbidden/);
    await expect(mockCrmData.clientAddRequest('C9999', 'TESTQ-2026-0002', 'Hack')).rejects.toThrow(/Forbidden/);
  });

  it('prevents non-approver colleagues from approving a design', async () => {
    await expect(
      mockCrmData.clientDecideDesign('C0001', 'ops@example.com', 'TESTQ-2026-0002', 'approve')
    ).rejects.toThrow(/main approver/);

    const raw = await mockCrmData.getClientPortalHome('C0001');
    expect(raw).not.toBeNull();
    const colleaguePayload = buildSafeClientPayload(raw!, 'ops@example.com');
    expect(colleaguePayload.canApprove).toBe(false);
  });

  it('strips internalNotes, discountNote, and costs from all client responses', async () => {
    const raw = await mockCrmData.getClientPortalHome('C0001');
    const safe = buildSafeClientPayload(raw!, 'rohan@example.com');
    const serialized = JSON.stringify(safe);
    expect(serialized).not.toContain('internalNotes');
    expect(serialized).not.toContain('discountNote');
    expect(serialized).not.toContain('Signed two-part plan');
  });

  it('enforces single-use OTP codes and rejects forged/invalid client cookies', async () => {
    await mockCrmData.requestClientCode('rohan@example.com', '127.0.0.1');
    const wrongEmail = await mockCrmData.verifyClientCode('other@example.com', '123456');
    expect(wrongEmail).toBeNull();

    const ok = await mockCrmData.verifyClientCode('rohan@example.com', '123456');
    expect(ok?.clientId).toBe('C0001');

    // Reused code fails
    const reused = await mockCrmData.verifyClientCode('rohan@example.com', '123456');
    expect(reused).toBeNull();

    // Forged cookie fails
    const badAuth = await requireClientActor('forged.jwt.token');
    expect(badAuth.ok).toBe(false);

    const validJwt = await createClientSessionToken({ clientId: 'C0001', email: 'rohan@example.com', name: 'Rohan' });
    const goodAuth = await requireClientActor(validJwt);
    expect(goodAuth.ok).toBe(true);
  });
});
