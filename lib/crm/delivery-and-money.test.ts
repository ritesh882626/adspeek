import { describe, it, expect, beforeEach } from 'vitest';
import { __resetMockStoreForTests, mockCrmData } from './data/mock';
import type { CrmActor } from './data/types';

describe('CRM Money & Delivery Workflows (Prompt 07)', () => {
  const owner: CrmActor = { kind: 'team', email: 'owner@example.com', name: 'Ritesh Singh', role: 'Owner', sessionVersion: 1 };

  beforeEach(() => {
    __resetMockStoreForTests();
  });

  it('refuses overpayment above remaining balance', async () => {
    await expect(
      mockCrmData.recordPayment(
        { actor: owner },
        {
          parts: [{ paymentId: 'TESTQ-2026-0002-2', amount: 99999 }],
          date: '2026-12-29',
          method: 'UPI',
          reference: 'OVR-1',
        }
      )
    ).rejects.toThrow(/exceeds balance/);
  });

  it('enforces fixed stage order and allows checklist + change + cancel', async () => {
    // Cannot jump from Design directly to Approve
    await expect(
      mockCrmData.stepProject({ actor: owner }, 'TESTQ-2026-0002', 'Preview approved')
    ).rejects.toThrow(/Cannot run/);

    await mockCrmData.setChecklistItem({ actor: owner }, 'TESTQ-2026-0002', '2', 'Done');
    const proj = await mockCrmData.getProject({ actor: owner }, 'TESTQ-2026-0002');
    expect(proj?.checklist.find((c) => c.no === '2')?.status).toBe('Done');

    await mockCrmData.addChangeRequest(
      { actor: owner },
      'TESTQ-2026-0002',
      { whatWasAsked: 'Add gift note field', type: 'Paid extra', extraPrice: 2500 }
    );
    const afterChange = await mockCrmData.getProject({ actor: owner }, 'TESTQ-2026-0002');
    expect(afterChange?.changes[0].status).toBe('Quote needed');

    await mockCrmData.cancelProject({ actor: owner }, 'TESTQ-2026-0002', 'Client paused', 'client_cancel');
    const cancelled = await mockCrmData.getProject({ actor: owner }, 'TESTQ-2026-0002');
    expect(cancelled?.stage).toBe('Closed');
  });
});
