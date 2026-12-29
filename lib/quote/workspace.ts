import type { Selection } from './pricing';
import type { CatalogueData } from './catalogue-types';

export interface WorkspacePaymentRow {
  payment: string;
  share: number;
  amount: number;
  when: string;
  waits: 'Yes' | 'No';
}

export interface WorkspacePlan {
  name: string;
  payments: WorkspacePaymentRow[];
}

export interface WorkspaceOptions {
  plans: WorkspacePlan[];
  normalPlan: string;
  when: string[];
  timelines: { service: string; days: number }[];
  reasonAbove: number;
  largestDiscount: number;
  validity: number;
}

export interface WorkspaceLead {
  leadId: string;
  name: string;
  business?: string;
  email?: string;
  whatsapp?: string;
  needs?: string;
  notes?: string;
  website?: string;
  startTiming?: string;
  source?: string;
}

export interface WorkspaceQuoteItem {
  itemId?: string;
  service: string;
  item: string;
  detail?: string;
  billing?: string;
  amount: number;
  listAmount?: number;
}

export interface WorkspaceQuote {
  quoteNo: string;
  version?: number;
  status?: string;
  total?: number;
  client?: {
    name?: string;
    business?: string;
    email?: string;
    whatsapp?: string;
    country?: string;
    state?: string;
    address?: string;
    gstin?: string;
    source?: string;
    startTiming?: string;
    website?: string;
    notes?: string;
  };
  clientRequest?: string;
  plan?: string;
  workingDays?: number;
  items: WorkspaceQuoteItem[];
}

export function computePaymentSchedule(
  total: number,
  rows: WorkspacePaymentRow[]
): {
  computedAmounts: number[];
  totalAllocated: number;
  difference: number;
  shareSum: number;
  hasShareRows: boolean;
  isValid: boolean;
  error: string | null;
} {
  const safeTotal = Math.max(0, Math.round(total));
  if (rows.length === 0 || rows.length > 6) {
    return {
      computedAmounts: [],
      totalAllocated: 0,
      difference: safeTotal,
      shareSum: 0,
      hasShareRows: false,
      isValid: false,
      error: 'Payment plan must have 1 to 6 rows.',
    };
  }

  let fixedSum = 0;
  let shareSum = 0;
  let hasShareRows = false;

  for (const r of rows) {
    if (r.amount > 0) {
      fixedSum += Math.round(r.amount);
    } else {
      hasShareRows = true;
      shareSum += Number(r.share || 0);
    }
  }

  const remaining = Math.max(0, safeTotal - fixedSum);
  const computedAmounts = rows.map((r) => {
    if (r.amount > 0) return Math.round(r.amount);
    return Math.round((remaining * Number(r.share || 0)) / 100);
  });

  // Reconcile rounding difference onto last share row if shareSum === 100
  if (hasShareRows && Math.abs(shareSum - 100) < 0.01) {
    const sumNow = computedAmounts.reduce((a, b) => a + b, 0);
    const diff = safeTotal - sumNow;
    if (diff !== 0) {
      for (let i = rows.length - 1; i >= 0; i--) {
        if (rows[i].amount <= 0 && rows[i].share > 0) {
          computedAmounts[i] = Math.max(0, computedAmounts[i] + diff);
          break;
        }
      }
    }
  }

  const totalAllocated = computedAmounts.reduce((a, b) => a + b, 0);
  const difference = safeTotal - totalAllocated;

  if (rows.some((r) => !r.payment.trim() || !r.when.trim())) {
    return {
      computedAmounts,
      totalAllocated,
      difference,
      shareSum,
      hasShareRows,
      isValid: false,
      error: 'Every row needs a payment name and when due.',
    };
  }

  if (hasShareRows && Math.abs(shareSum - 100) > 0.01) {
    return {
      computedAmounts,
      totalAllocated,
      difference,
      shareSum,
      hasShareRows,
      isValid: false,
      error: `Percentage shares must add up to 100% (currently ${shareSum}%).`,
    };
  }

  if (fixedSum > safeTotal) {
    return {
      computedAmounts,
      totalAllocated,
      difference,
      shareSum,
      hasShareRows,
      isValid: false,
      error: `Fixed amounts exceed quote total by ${Math.abs(safeTotal - fixedSum)}.`,
    };
  }

  if (difference !== 0) {
    return {
      computedAmounts,
      totalAllocated,
      difference,
      shareSum,
      hasShareRows,
      isValid: false,
      error: `Payment parts must add up to total (difference: ${difference}).`,
    };
  }

  return {
    computedAmounts,
    totalAllocated,
    difference: 0,
    shareSum,
    hasShareRows,
    isValid: true,
    error: null,
  };
}

export function computeDefaultWorkingDays(
  selection: Selection,
  timelines: { service: string; days: number }[]
): number {
  const order = ['shopify', 'app', 'web', 'auto', 'meta'] as const;
  const active = order.find((k) => selection.cart[k]);
  if (!active || !timelines?.length) return 14;
  const match = timelines.find((t) => {
    const s = t.service.toLowerCase();
    return (
      s.includes(active) ||
      (active === 'meta' && (s.includes('market') || s.includes('ad')))
    );
  });
  return match?.days ?? 14;
}

export function collectKnownCatalogueIds(catalogue: CatalogueData): Set<string> {
  return new Set((catalogue.items || []).map((it) => it.id));
}

export const DEFAULT_CUSTOM_PAYMENTS: WorkspacePaymentRow[] = [
  { payment: 'Advance', share: 50, amount: 0, when: 'Before work starts', waits: 'Yes' },
  { payment: 'Balance', share: 50, amount: 0, when: 'Before launch', waits: 'Yes' },
];

export function createResetQuoteState(normalPlan: string) {
  return {
    leadId: null as string | null,
    reviseQuote: null as { quoteNo: string; version: number } | null,
    upgradeParent: null as {
      quoteNo: string;
      type: 'Upgrade' | 'Extra';
      lockedItems: WorkspaceQuoteItem[];
    } | null,
    customStoredItems: [] as WorkspaceQuoteItem[],
    clientRequest: '',
    selectedPlan: normalPlan,
    customPlanMode: false,
    customPayments: DEFAULT_CUSTOM_PAYMENTS.map((row) => ({ ...row })),
    priceOverrides: {} as Record<string, number>,
    lockedKeys: {} as Record<string, boolean>,
    workingDays: 14,
    extraDays: 5,
  };
}
