import { describe, it, expect } from 'vitest';
import {
  AdjustItem,
  groupSum,
  setGroupTotal,
  validatePriceAdjustments,
} from './adjust';

function makeItems(): AdjustItem[] {
  return [
    {
      key: 'sh-plan-growth:1',
      itemId: 'sh-plan-growth',
      quantity: 1,
      service: 'Shopify store',
      name: 'Growth plan',
      detail: '',
      billing: 'One-time',
      list: 42075,
      price: 42075,
      locked: false,
    },
    {
      key: 'a-b-lead:1',
      itemId: 'a-b-lead',
      quantity: 1,
      service: 'Automations',
      name: 'Lead engine bundle',
      detail: '',
      billing: 'One-time',
      list: 15300,
      price: 15300,
      locked: false,
    },
    {
      key: 'm-leads-setup:1',
      itemId: 'm-leads-setup',
      quantity: 1,
      service: 'Meta Ads',
      name: 'Meta Ads setup',
      detail: '',
      billing: 'Setup',
      list: 5000,
      price: 5000,
      locked: false,
    },
    {
      key: 'm-leads-growth:1',
      itemId: 'm-leads-growth',
      quantity: 1,
      service: 'Meta Ads',
      name: 'Meta Ads Growth',
      detail: '',
      billing: 'Monthly',
      list: 14000,
      price: 14000,
      locked: false,
    },
  ];
}

describe('Fine-tune Price — Two-way Math (adjust.ts)', () => {
  it('setGroupTotal makes the group sum exactly equal to the target', () => {
    const items = makeItems();
    const res = setGroupTotal(items, 'once', 55000);
    expect(res.ok).toBe(true);
    expect(groupSum(res.items, 'once', 'price')).toBe(55000);
    // Monthly untouched
    expect(groupSum(res.items, 'monthly', 'price')).toBe(14000);
  });

  it('keeps locked lines completely untouched', () => {
    const items = makeItems().map((it) =>
      it.itemId === 'a-b-lead' ? { ...it, locked: true } : it
    );
    const res = setGroupTotal(items, 'once', 60000);
    expect(res.ok).toBe(true);
    expect(groupSum(res.items, 'once', 'price')).toBe(60000);

    const lockedItem = res.items.find((i) => i.itemId === 'a-b-lead')!;
    expect(lockedItem.price).toBe(15300);
  });

  it('splits changes proportionally across unlocked lines', () => {
    const items: AdjustItem[] = [
      {
        key: 'a:1',
        itemId: 'a',
        quantity: 1,
        service: 'S',
        name: 'Item A',
        detail: '',
        billing: 'One-time',
        list: 10000,
        price: 10000,
        locked: false,
      },
      {
        key: 'b:1',
        itemId: 'b',
        quantity: 1,
        service: 'S',
        name: 'Item B',
        detail: '',
        billing: 'One-time',
        list: 30000,
        price: 30000,
        locked: false,
      },
    ];

    const res = setGroupTotal(items, 'once', 20000); // 50% of 40000
    expect(res.ok).toBe(true);
    expect(res.items[0].price).toBe(5000);
    expect(res.items[1].price).toBe(15000);
  });

  it('adds rounding remainder to the largest unlocked line', () => {
    const items: AdjustItem[] = [
      {
        key: 'a:1',
        itemId: 'a',
        quantity: 1,
        service: 'S',
        name: 'Small',
        detail: '',
        billing: 'One-time',
        list: 100,
        price: 100,
        locked: false,
      },
      {
        key: 'b:1',
        itemId: 'b',
        quantity: 1,
        service: 'S',
        name: 'Medium',
        detail: '',
        billing: 'One-time',
        list: 100,
        price: 100,
        locked: false,
      },
      {
        key: 'c:1',
        itemId: 'c',
        quantity: 1,
        service: 'S',
        name: 'Large',
        detail: '',
        billing: 'One-time',
        list: 200,
        price: 200,
        locked: false,
      },
    ];

    // 101 across 100/100/200 -> 25, 25, 51 (remainder +1 goes to Large)
    const res = setGroupTotal(items, 'once', 101);
    expect(res.ok).toBe(true);
    expect(groupSum(res.items, 'once', 'price')).toBe(101);
    expect(res.items[2].price).toBe(51);
  });

  it('disables total editing (returns ok: false) when every item in the group is locked', () => {
    const items = makeItems().map((it) => ({ ...it, locked: true }));
    const res = setGroupTotal(items, 'once', 50000);
    expect(res.ok).toBe(false);
    expect(groupSum(res.items, 'once', 'price')).toBe(42075 + 15300 + 5000);
  });

  it('enforces approval rules against freeDiscount', () => {
    const items = makeItems();
    expect(validatePriceAdjustments(items, '', 'customer', 10).ok).toBe(true);
    const modified = items.map((i) => (i.itemId === 'sh-plan-growth' ? { ...i, price: 40000 } : i));
    expect(validatePriceAdjustments(modified, '', 'customer', 10).ok).toBe(false);
    expect(validatePriceAdjustments(modified, '', 'team', 10).ok).toBe(true); // within 10%
  });
});
