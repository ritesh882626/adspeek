export interface AdjustItem {
  key: string; // `${itemId}:${quantity}`
  itemId: string;
  quantity: number;
  service: string;
  name: string;
  detail: string;
  billing: 'One-time' | 'Monthly' | 'Setup';
  list: number;
  price: number;
  locked: boolean;
  quote?: boolean;
}

export type AdjustGroup = 'once' | 'monthly';

export function itemKey(itemId: string, quantity = 1): string {
  return `${itemId}:${quantity}`;
}

export function itemGroup(item: Pick<AdjustItem, 'billing'>): AdjustGroup {
  return item.billing === 'Monthly' ? 'monthly' : 'once';
}

export function groupSum(
  items: AdjustItem[],
  group: AdjustGroup,
  field: 'price' | 'list' = 'price'
): number {
  return items
    .filter((i) => !i.quote && itemGroup(i) === group)
    .reduce((acc, i) => acc + i[field], 0);
}

export function pctChange(actual: number, list: number): number {
  return list ? ((actual - list) / list) * 100 : 0;
}

export function setItemPrice(
  items: AdjustItem[],
  key: string,
  value: number
): AdjustItem[] {
  const rounded = Math.max(0, Math.round(value));
  return items.map((it) => (it.key === key ? { ...it, price: rounded } : it));
}

export function setGroupTotal(
  items: AdjustItem[],
  group: AdjustGroup,
  target: number
): { ok: boolean; items: AdjustItem[] } {
  const groupItems = items.filter((i) => !i.quote && itemGroup(i) === group);
  const free = groupItems.filter((i) => !i.locked);
  if (free.length === 0) {
    return { ok: false, items };
  }

  const lockedSum = groupItems
    .filter((i) => i.locked)
    .reduce((acc, i) => acc + i.price, 0);

  const want = Math.max(0, Math.round(target) - lockedSum);
  const base =
    free.reduce((acc, i) => acc + i.price, 0) ||
    free.reduce((acc, i) => acc + i.list, 0);

  const nextPrices = new Map<string, number>();

  if (base === 0) {
    free.forEach((i, idx) => {
      nextPrices.set(i.key, idx === 0 ? want : 0);
    });
  } else {
    free.forEach((i) => {
      const weight = i.price || i.list;
      nextPrices.set(i.key, Math.max(0, Math.round((weight * want) / base)));
    });

    const currentSum = Array.from(nextPrices.values()).reduce((a, b) => a + b, 0);
    const diff = want - currentSum;
    if (diff !== 0) {
      // Add rounding remainder to the largest unlocked line
      const largest = [...free].sort(
        (a, b) => (nextPrices.get(b.key) ?? 0) - (nextPrices.get(a.key) ?? 0)
      )[0];
      if (largest) {
        nextPrices.set(
          largest.key,
          Math.max(0, (nextPrices.get(largest.key) ?? 0) + diff)
        );
      }
    }
  }

  const updated = items.map((it) =>
    nextPrices.has(it.key) ? { ...it, price: nextPrices.get(it.key)! } : it
  );
  return { ok: true, items: updated };
}

export function validatePriceAdjustments(
  items: Array<{ list: number; price: number; quote?: boolean }>,
  note: string,
  mode: 'customer' | 'team',
  freeDiscount = 10
): { ok: boolean; pct: number; error?: string } {
  const billable = items.filter((i) => !i.quote);
  const allPrice = billable.reduce((a, i) => a + i.price, 0);
  const allList = billable.reduce((a, i) => a + i.list, 0);
  const pct = pctChange(allPrice, allList);

  if (mode === 'customer') {
    const hasChanges = billable.some((i) => Math.round(i.price) !== Math.round(i.list));
    if (hasChanges) {
      return { ok: false, pct, error: 'Customer quotes cannot change prices.' };
    }
    return { ok: true, pct: 0 };
  }

  if (pct < -freeDiscount && !note.trim()) {
    return {
      ok: false,
      pct,
      error: `Prices more than ${freeDiscount}% below list require a reason note.`,
    };
  }

  return { ok: true, pct };
}
