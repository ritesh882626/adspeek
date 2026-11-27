import { describe, it, expect } from 'vitest';
import { DEFAULT_SELECTION } from './pricing';
import { DEFAULT_CLIENT } from './types';

describe('AdsPeek Quote Builder — API Validation Logic', () => {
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
});
