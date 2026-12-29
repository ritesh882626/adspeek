'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Selection,
  DEFAULT_SELECTION,
  ServiceKey,
  ORDER_SERVICES,
  SERVICES,
  BATCH_SIZE,
  getServicesMeta,
  getShopifyPlans,
  getShopifyDesigns,
  getShopifyTools,
  getShopifyExtras,
  getShopifyQtyRates,
  getMetaGoals,
  getTiers,
  getCreatives,
  getAutoOptions,
  getAutoBundles,
  getWebOptions,
  getWebAddons,
  getAppOptions,
  getAppTiers,
  getMoreAddons,
  getGstRates,
  formatGstLabel,
  linesForService,
  totals as calcTotals,
  thirdPartyCosts,
  formatCurrency,
  formatINR,
} from '@/lib/quote/pricing';
import { CatalogueData, FALLBACK_CATALOGUE } from '@/lib/quote/catalogue-types';
import {
  ClientDetails,
  DEFAULT_CLIENT,
  detectLeadSourceFromParams,
  LEAD_SOURCES,
} from '@/lib/quote/types';
import { INDIAN_STATES_AND_UTS } from '@/lib/quote/states';
import { QuoteHeader, TopStep } from './QuoteHeader';
import { QuoteSummaryDesktop, ServiceGroupDisplay } from './QuoteSummaryDesktop';
import { QuoteMobileBottomBar } from './QuoteMobileBottomBar';
import { QuoteAdjustScreen } from './QuoteAdjustScreen';
import { QuoteTeamStartScreen } from './QuoteTeamStartScreen';
import { QuoteTermsScreen } from './QuoteTermsScreen';
import {
  collectKnownCatalogueIds,
  computeDefaultWorkingDays,
  createResetQuoteState,
  DEFAULT_CUSTOM_PAYMENTS,
  type WorkspaceLead,
  type WorkspaceOptions,
  type WorkspacePaymentRow,
  type WorkspaceQuote,
  type WorkspaceQuoteItem,
} from '@/lib/quote/workspace';
import {
  AdjustItem,
  itemKey,
  pctChange,
  validatePriceAdjustments,
} from '@/lib/quote/adjust';
import { trackEvent } from '@/lib/metaPixel';

const STORAGE_SEL_KEY = 'adspeek_quote_selection';
const STORAGE_CLI_KEY = 'adspeek_quote_client';
const STORAGE_UTM_KEY = 'adspeek_quote_utm';
const STORAGE_REQ_KEY = 'adspeek_quote_request_id';

const DEFAULT_WS_OPTIONS: WorkspaceOptions = {
  plans: [
    {
      name: '50 / 50',
      payments: [
        { payment: 'Advance', share: 50, amount: 0, when: 'Before work starts', waits: 'Yes' },
        { payment: 'On delivery', share: 50, amount: 0, when: 'Before launch', waits: 'Yes' },
      ],
    },
    {
      name: 'Full advance',
      payments: [
        { payment: 'Full advance', share: 100, amount: 0, when: 'Before work starts', waits: 'Yes' },
      ],
    },
  ],
  normalPlan: '50 / 50',
  when: ['Before work starts', 'After design sign-off', 'Before launch', '30 days after launch'],
  timelines: [
    { service: 'shopify', days: 21 },
    { service: 'marketing', days: 7 },
    { service: 'automation', days: 10 },
    { service: 'website', days: 14 },
    { service: 'app', days: 45 },
  ],
  reasonAbove: 10,
  largestDiscount: 100,
  validity: 14,
};

interface QuoteBuilderProps {
  mode: 'customer' | 'team';
  catalogue?: CatalogueData;
  isFallback?: boolean;
}

export const QuoteBuilder: React.FC<QuoteBuilderProps> = ({
  mode,
  catalogue = FALLBACK_CATALOGUE,
  isFallback = false,
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const servicesMeta = useMemo(() => getServicesMeta(catalogue), [catalogue]);
  const PLANS = useMemo(() => getShopifyPlans(catalogue), [catalogue]);
  const DESIGNS = useMemo(() => getShopifyDesigns(catalogue), [catalogue]);
  const DZ = useMemo(() => Object.fromEntries(DESIGNS.map((d) => [d.id, d])), [DESIGNS]);
  const TOOLS = useMemo(() => getShopifyTools(catalogue), [catalogue]);
  const SX = useMemo(() => getShopifyExtras(catalogue), [catalogue]);
  const qtyRates = useMemo(() => getShopifyQtyRates(catalogue), [catalogue]);
  const BATCH = qtyRates.batch?.price ?? 2500;
  const COLL = qtyRates.collection?.price ?? 250;
  const INSTALL = qtyRates.install?.price ?? 1000;
  const GOALS = useMemo(() => getMetaGoals(catalogue), [catalogue]);
  const BUNDLES = useMemo(() => getAutoBundles(catalogue), [catalogue]);
  const AUTOS = useMemo(() => getAutoOptions(catalogue), [catalogue]);
  const AB = useMemo(() => Object.fromEntries(AUTOS.map((a) => [a.id, a])), [AUTOS]);
  const WEBS = useMemo(() => getWebOptions(catalogue), [catalogue]);
  const webAddons = useMemo(() => getWebAddons(catalogue), [catalogue]);
  const PAGE = webAddons.page?.price ?? 3000;
  const TRACKING = webAddons.tracking?.price ?? 7500;
  const APPS = useMemo(() => getAppOptions(catalogue), [catalogue]);

  // 1. Initial State Initialization
  const initialStep = searchParams.get('step') || (mode === 'team' ? 'team-start' : 'start');
  const [step, setStepState] = useState<string>(initialStep);
  const [svc, setSvc] = useState<ServiceKey | null>(null);
  const [lastAdded, setLastAdded] = useState<ServiceKey | null>(null);

  const [selection, setSelection] = useState<Selection>(() => {
    if (typeof window !== 'undefined') {
      try {
        const cached = sessionStorage.getItem(STORAGE_SEL_KEY);
        if (cached) return { ...DEFAULT_SELECTION, ...JSON.parse(cached) };
      } catch {}
    }
    return DEFAULT_SELECTION;
  });

  const [client, setClient] = useState<ClientDetails>(() => {
    const defaultSrc = mode === 'team' ? 'Team' : 'Website quote';
    if (typeof window !== 'undefined') {
      try {
        const cached = sessionStorage.getItem(STORAGE_CLI_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          const validSrc = LEAD_SOURCES.includes(parsed.source) ? parsed.source : defaultSrc;
          return { ...DEFAULT_CLIENT, ...parsed, source: validSrc };
        }
      } catch {}
    }
    return { ...DEFAULT_CLIENT, source: defaultSrc };
  });

  // Capture UTM / click IDs on first load for customer lead source detection
  useEffect(() => {
    if (typeof window === 'undefined' || mode !== 'customer') return;
    try {
      const sp = new URLSearchParams(window.location.search);
      const fbclid = sp.get('fbclid');
      const gclid = sp.get('gclid');
      const utm_source = sp.get('utm_source');

      let stored: { fbclid?: string | null; gclid?: string | null; utm_source?: string | null } = {};
      if (fbclid || gclid || utm_source) {
        stored = { fbclid, gclid, utm_source };
        sessionStorage.setItem(STORAGE_UTM_KEY, JSON.stringify(stored));
      } else {
        const raw = sessionStorage.getItem(STORAGE_UTM_KEY);
        if (raw) stored = JSON.parse(raw);
      }

      const detected = detectLeadSourceFromParams(stored);
      setClient((prev) => (prev.source === detected ? prev : { ...prev, source: detected }));
    } catch {}
  }, [mode]);

  // Rep auth info (for team mode)
  const [staffUser, setStaffUser] = useState<{ name: string; email: string } | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Price overrides & locks for team "Fine-tune price" step
  const [priceOverrides, setPriceOverrides] = useState<Record<string, number>>({});
  const [lockedKeys, setLockedKeys] = useState<Record<string, boolean>>({});

  // Quote submission state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [quoteResult, setQuoteResult] = useState<{ quoteNo: string; validUntil: string } | null>(null);

  // Team workspace state (Part 2)
  const [wsOptions, setWsOptions] = useState<WorkspaceOptions>(DEFAULT_WS_OPTIONS);
  const [wsLeads, setWsLeads] = useState<WorkspaceLead[]>([]);
  const [wsOpenQuotes, setWsOpenQuotes] = useState<WorkspaceQuote[]>([]);
  const [wsProjects, setWsProjects] = useState<WorkspaceQuote[]>([]);
  const [wsLoading, setWsLoading] = useState(false);
  const [wsError, setWsError] = useState<string | null>(null);

  const [leadId, setLeadId] = useState<string | null>(null);
  const [reviseQuote, setReviseQuote] = useState<{ quoteNo: string; version: number } | null>(null);
  const [upgradeParent, setUpgradeParent] = useState<{
    quoteNo: string;
    type: 'Upgrade' | 'Extra';
    lockedItems: WorkspaceQuoteItem[];
  } | null>(null);
  const [customStoredItems, setCustomStoredItems] = useState<WorkspaceQuoteItem[]>([]);
  const [clientRequest, setClientRequest] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(DEFAULT_WS_OPTIONS.normalPlan);
  const [customPlanMode, setCustomPlanMode] = useState(false);
  const [customPayments, setCustomPayments] = useState<WorkspacePaymentRow[]>(() =>
    DEFAULT_CUSTOM_PAYMENTS.map((row) => ({ ...row }))
  );
  const [workingDays, setWorkingDays] = useState(14);
  const [extraDays, setExtraDays] = useState(5);

  // 2. Sync step with URL searchParams & history
  const setStep = useCallback(
    (newStep: string, newSvc?: ServiceKey | null) => {
      setStepState(newStep);
      if (newSvc !== undefined) setSvc(newSvc);

      const url = new URL(window.location.href);
      url.searchParams.set('step', newStep);
      window.history.pushState({}, '', url.toString());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  // Listen for browser popstate (Back/Forward)
  useEffect(() => {
    const handlePopState = () => {
      const sp = new URLSearchParams(window.location.search);
      const s = sp.get('step') || (mode === 'team' ? 'client' : 'start');
      setStepState(s);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [mode]);

  // Check auth session for team mode
  useEffect(() => {
    if (mode === 'team') {
      fetch('/api/quote/auth')
        .then((res) => res.json())
        .then((data) => {
          if (data.ok && data.user) {
            setStaffUser(data.user);
          } else {
            setStaffUser(null);
            setStepState('login');
          }
        })
        .catch(() => {
          setStaffUser(null);
        });
    }
  }, [mode]);

  // Fetch workspace options, leads, and quotes once signed in
  useEffect(() => {
    if (mode !== 'team' || !staffUser) return;
    let cancelled = false;
    setWsLoading(true);
    setWsError(null);

    Promise.all([
      fetch('/api/quote/workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'options' }),
      }).then((r) => r.json()),
      fetch('/api/quote/workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'leads' }),
      }).then((r) => r.json()),
      fetch('/api/quote/workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'quotes' }),
      }).then((r) => r.json()),
    ])
      .then(([optRes, leadsRes, quotesRes]) => {
        if (cancelled) return;
        if (optRes?.ok && Array.isArray(optRes.plans)) {
          setWsOptions({
            plans: optRes.plans,
            normalPlan: optRes.normalPlan || optRes.plans[0]?.name || '50 / 50',
            when: optRes.when || DEFAULT_WS_OPTIONS.when,
            timelines: optRes.timelines || DEFAULT_WS_OPTIONS.timelines,
            reasonAbove: typeof optRes.reasonAbove === 'number' ? optRes.reasonAbove : 10,
            largestDiscount: typeof optRes.largestDiscount === 'number' ? optRes.largestDiscount : 100,
            validity: typeof optRes.validity === 'number' ? optRes.validity : 14,
          });
          setSelectedPlan(optRes.normalPlan || optRes.plans[0]?.name || '50 / 50');
        }
        if (leadsRes?.ok && Array.isArray(leadsRes.leads)) {
          setWsLeads(leadsRes.leads);
        }
        if (quotesRes?.ok) {
          setWsOpenQuotes(Array.isArray(quotesRes.open) ? quotesRes.open : []);
          setWsProjects(Array.isArray(quotesRes.projects) ? quotesRes.projects : []);
        }
        const firstErr = [optRes, leadsRes, quotesRes].find((r) => r && r.ok === false)?.error;
        if (firstErr) setWsError(firstErr);
      })
      .catch((err) => {
        if (!cancelled) setWsError(err instanceof Error ? err.message : 'Failed to load workspace');
      })
      .finally(() => {
        if (!cancelled) setWsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mode, staffUser]);

  // Create and persist requestId in sessionStorage when review opens
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (step === 'review' || step === 'adjust' || step === 'terms') {
      try {
        if (!sessionStorage.getItem(STORAGE_REQ_KEY)) {
          sessionStorage.setItem(STORAGE_REQ_KEY, crypto.randomUUID());
        }
      } catch {}
    }
  }, [step]);

  // Persist selection & client to sessionStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem(STORAGE_SEL_KEY, JSON.stringify(selection));
        sessionStorage.setItem(STORAGE_CLI_KEY, JSON.stringify(client));
      } catch {}
    }
  }, [selection, client]);

  // 3. Navigation & Step Mapping
  const STEP_TO_SERVICE: Record<string, { k: ServiceKey; index: number }> = useMemo(() => {
    const map: Record<string, { k: ServiceKey; index: number }> = {};
    ORDER_SERVICES.forEach((k) => {
      SERVICES[k].steps.forEach(([stId], idx) => {
        map[stId] = { k, index: idx };
      });
    });
    return map;
  }, []);

  const inSvc = STEP_TO_SERVICE[step];
  const activeSvcKey = inSvc ? inSvc.k : step === 'added' ? lastAdded : svc;

  const startServiceFlow = (k: ServiceKey) => {
    setSvc(k);
    setStep(SERVICES[k].steps[0][0], k);
  };

  // 4. Calculations
  const visibleCartServices = useMemo(() => {
    return ORDER_SERVICES.filter((k) => selection.cart[k] || (inSvc && inSvc.k === k));
  }, [selection.cart, inSvc]);

  const isStaff = mode === 'team';

  const serviceGroups: ServiceGroupDisplay[] = useMemo(() => {
    return visibleCartServices.map((k) => {
      const sv = servicesMeta[k];
      const isAdding = !selection.cart[k];
      const rawLines = linesForService(k, selection, catalogue);
      const lines = rawLines.map((l) => {
        if (!isStaff || l.quote) return l;
        const key = itemKey(l.itemId, l.quantity);
        const override = priceOverrides[key];
        return override !== undefined ? { ...l, amount: override } : l;
      });
      return {
        k,
        name: sv.name,
        billing: sv.billing,
        adding: isAdding,
        lines,
      };
    });
  }, [visibleCartServices, selection, servicesMeta, catalogue, isStaff, priceOverrides]);

  const allLines = useMemo(() => {
    return serviceGroups.flatMap((g) => g.lines);
  }, [serviceGroups]);

  // Prune priceOverrides/lockedKeys if cart items change (Rule 7: key by itemId + quantity)
  useEffect(() => {
    const validKeys = new Set(allLines.filter((l) => !l.quote).map((l) => itemKey(l.itemId, l.quantity)));
    setPriceOverrides((prev) => {
      const keys = Object.keys(prev);
      if (keys.every((k) => validKeys.has(k))) return prev;
      const next: Record<string, number> = {};
      for (const k of keys) {
        if (validKeys.has(k)) next[k] = prev[k];
      }
      return next;
    });
    setLockedKeys((prev) => {
      const keys = Object.keys(prev);
      if (keys.every((k) => validKeys.has(k))) return prev;
      const next: Record<string, boolean> = {};
      for (const k of keys) {
        if (validKeys.has(k)) next[k] = prev[k];
      }
      return next;
    });
  }, [allLines]);

  const totals = useMemo(() => {
    return calcTotals(allLines, isStaff ? { ...selection, discount: 0 } : selection, catalogue);
  }, [allLines, selection, catalogue, isStaff]);

  const thirdPartyList = useMemo(() => {
    return thirdPartyCosts(selection, selection.currency, catalogue);
  }, [selection, catalogue]);

  const cartCount = ORDER_SERVICES.filter((k) => selection.cart[k]).length;
  const isWork = !['start', 'team-start', 'login', 'done', 'terms'].includes(step);

  const adjustItems: AdjustItem[] = useMemo(() => {
    return allLines.map((l) => {
      const key = itemKey(l.itemId, l.quantity);
      return {
        key,
        itemId: l.itemId,
        quantity: l.quantity,
        service: l.service,
        name: l.item,
        detail: l.detail,
        billing: l.billing,
        list: l.listAmount,
        price: l.amount,
        locked: !!lockedKeys[key],
        quote: l.quote,
      };
    });
  }, [allLines, lockedKeys]);

  const adjustValidation = useMemo(() => {
    const freeDisc = isStaff ? wsOptions.reasonAbove : catalogue.settings?.freeDiscount ?? 10;
    return validatePriceAdjustments(adjustItems, selection.note, mode, freeDisc);
  }, [adjustItems, selection.note, mode, catalogue, isStaff, wsOptions.reasonAbove]);

  const reasonLimit = isStaff ? wsOptions.reasonAbove : catalogue.settings?.freeDiscount ?? 10;
  const discountNeedsNote = isStaff && adjustValidation.pct < -reasonLimit;
  const discountExceedsMax = isStaff && adjustValidation.pct < -wsOptions.largestDiscount;
  const discountNoteMissing = discountNeedsNote && !selection.note.trim();

  // Top Progress Steps
  const topSteps: TopStep[] = useMemo(() => {
    if (isStaff) {
      const stepsList = [
        { id: 'client', name: 'Client' },
        { id: 'pick', name: 'Services' },
        { id: 'review', name: 'Review' },
        { id: 'adjust', name: 'Fine-tune' },
      ];
      let activeIdx = 0;
      if (step === 'client') activeIdx = 0;
      else if (inSvc || step === 'pick' || step === 'added') activeIdx = 1;
      else if (step === 'review') activeIdx = 2;
      else if (step === 'adjust' || step === 'done') activeIdx = 3;

      return stepsList.map((s, idx) => ({
        n: idx + 1,
        id: s.id,
        name: s.name,
        current: idx === activeIdx,
        done: idx < activeIdx,
        go: () => {
          if (s.id === 'pick') setStep('pick', null);
          else if (s.id === 'client') setStep('client');
          else if (s.id === 'review' && cartCount > 0) setStep('review', null);
          else if (s.id === 'adjust' && cartCount > 0) setStep('adjust', null);
        },
      }));
    } else {
      const stepsList = [
        { id: 'pick', name: 'Services' },
        { id: 'review', name: 'Review' },
        { id: 'details', name: 'Details' },
      ];
      let activeIdx = 0;
      if (inSvc || step === 'pick' || step === 'added') activeIdx = 0;
      else if (step === 'review') activeIdx = 1;
      else if (step === 'details' || step === 'done') activeIdx = 2;

      return stepsList.map((s, idx) => ({
        n: idx + 1,
        id: s.id,
        name: s.name,
        current: idx === activeIdx,
        done: idx < activeIdx,
        go: () => {
          if (s.id === 'pick') setStep('pick', null);
          else if (s.id === 'review' && cartCount > 0) setStep('review', null);
          else if (s.id === 'details' && cartCount > 0) setStep('details');
        },
      }));
    }
  }, [isStaff, step, inSvc, cartCount, setStep]);

  // Mobile breadcrumb
  const mobCrumb = useMemo(() => {
    if (inSvc) {
      const sv = SERVICES[inSvc.k];
      return `${sv.name} · ${inSvc.index + 1}/${sv.steps.length}`;
    }
    const map: Record<string, string> = {
      pick: 'Services',
      added: 'Added',
      review: 'Review',
      adjust: 'Fine-tune price',
      details: 'Details',
      client: 'Client',
      done: 'Quote',
    };
    return map[step] || '';
  }, [inSvc, step]);

  // Navigation Logic (Next & Back buttons)
  let nextLabel = 'Continue';
  let nextDisabled = false;
  let blockMsg = '';
  let onNext = () => {};
  let canBack = false;
  let backLabel = 'Back';
  let onBack = () => {};

  if (step === 'client') {
    nextLabel = 'Continue to services';
    const stateValid = client.country !== 'India' || !!client.state.trim();
    nextDisabled = !client.name.trim() || !client.email.trim() || !stateValid;
    if (nextDisabled) {
      if (!client.name.trim() || !client.email.trim()) {
        blockMsg = 'Enter client name and email to continue.';
      } else {
        blockMsg = 'Please choose client state / UT to continue.';
      }
    }
    onNext = () => setStep('pick');
    canBack = true;
    backLabel = 'Sign out';
    onBack = () => handleTeamLogout();
  } else if (step === 'pick') {
    nextLabel = 'Review quote';
    nextDisabled = cartCount === 0;
    if (cartCount === 0) blockMsg = 'Add a service to continue.';
    onNext = () => setStep('review', null);
    canBack = true;
    backLabel = isStaff ? 'Client details' : 'Back';
    onBack = isStaff ? () => setStep('client') : () => setStep('start');
  } else if (inSvc) {
    const sv = SERVICES[inSvc.k];
    const isLastSubStep = inSvc.index === sv.steps.length - 1;

    if (isLastSubStep) {
      nextLabel = selection.cart[inSvc.k] ? 'Update quote' : 'Add to quote';
      onNext = () => {
        setSelection((prev) => ({
          ...prev,
          cart: { ...prev.cart, [inSvc.k]: true },
        }));
        setLastAdded(inSvc.k);
        setStep('added', inSvc.k);
      };
    } else {
      nextLabel = 'Continue';
      onNext = () => setStep(sv.steps[inSvc.index + 1][0]);
    }

    if (step === 'w-type' && !selection.web) {
      nextDisabled = true;
      blockMsg = 'Choose a website to continue.';
    }

    canBack = true;
    if (inSvc.index === 0) {
      backLabel = 'Back to services';
      onBack = () => setStep('pick', null);
    } else {
      backLabel = 'Back';
      onBack = () => setStep(sv.steps[inSvc.index - 1][0]);
    }
  } else if (step === 'added') {
    nextLabel = 'Review quote';
    onNext = () => setStep('review', null);
    canBack = true;
    backLabel = 'Add another service';
    onBack = () => setStep('pick', null);
  } else if (step === 'review') {
    nextLabel = submitting
      ? 'Preparing your quotation…'
      : isStaff
      ? 'Continue to terms'
      : 'Continue to details';
    if (cartCount === 0 && customStoredItems.length === 0) {
      nextDisabled = true;
      blockMsg = 'Add a service first.';
    } else if (isStaff && isFallback) {
      nextDisabled = true;
      blockMsg = 'Live prices could not be loaded. Do not send quotes now.';
    } else if (discountExceedsMax) {
      nextDisabled = true;
      blockMsg = `Discount cannot exceed ${wsOptions.largestDiscount}%.`;
    } else if (discountNoteMissing) {
      nextDisabled = true;
      blockMsg = `Add a reason for the discount above ${reasonLimit}% to send this quote.`;
    } else if (submitting) {
      nextDisabled = true;
    }

    onNext = () => {
      if (isStaff) {
        if (!upgradeParent && workingDays === 14) {
          setWorkingDays(computeDefaultWorkingDays(selection, wsOptions.timelines));
        }
        setStep('terms');
      } else {
        setStep('details');
      }
    };

    canBack = true;
    backLabel = 'Add another service';
    onBack = () => setStep('pick', null);
  } else if (step === 'details') {
    nextLabel = submitting ? 'Preparing your quotation…' : 'Get my quote';
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(client.email.trim());
    const validPhone = client.whatsapp.trim().length >= 8;
    const stateValid = client.country !== 'India' || !!client.state.trim();
    nextDisabled = submitting || !client.name.trim() || !validEmail || !validPhone || !stateValid;
    if (!client.name.trim() || !validEmail || !validPhone) {
      blockMsg = 'Please enter your name, valid email and WhatsApp number.';
    } else if (!stateValid) {
      blockMsg = 'Please choose your state to continue.';
    }

    onNext = () => handleFinalSubmit();
    canBack = true;
    backLabel = 'Back to review';
    onBack = () => setStep('review');
  }

  // 5. Submit Handler
  const handleFinalSubmit = async () => {
    if (submitting) return; // Block double-submits
    if (isStaff && isFallback) {
      setSubmitError('Live prices could not be loaded. Do not send quotes now.');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);

    try {
      let requestId = '';
      if (typeof window !== 'undefined') {
        try {
          requestId = sessionStorage.getItem(STORAGE_REQ_KEY) || '';
          if (!requestId) {
            requestId = crypto.randomUUID();
            sessionStorage.setItem(STORAGE_REQ_KEY, requestId);
          }
        } catch {}
      }

      const payload: Record<string, unknown> = {
        requestId: requestId || undefined,
        selection: isStaff ? { ...selection, discount: 0 } : selection,
        mode,
        ...(upgradeParent ? {} : { client }),
        ...(isStaff && Object.keys(priceOverrides).length > 0 ? { priceOverrides } : {}),
        ...(isStaff && customStoredItems.length > 0 ? { extraItems: customStoredItems } : {}),
      };

      if (isStaff) {
        if (clientRequest.trim()) payload.clientRequest = clientRequest.trim();
        if (leadId) payload.leadId = leadId;
        if (reviseQuote) payload.revise = reviseQuote.quoteNo;
        if (upgradeParent) {
          payload.parent = upgradeParent.quoteNo;
          payload.type = upgradeParent.type;
          payload.extraDays = extraDays;
        } else {
          payload.workingDays = workingDays;
        }
        if (customPlanMode) {
          payload.payments = customPayments;
        } else if (selectedPlan) {
          payload.plan = selectedPlan;
        }
      }

      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok || !data.quoteNo) {
        throw new Error(data.error || 'Failed to submit quote');
      }

      if (typeof window !== 'undefined') {
        try {
          sessionStorage.removeItem(STORAGE_REQ_KEY);
        } catch {}
      }

      const quoteNum = String(data.quoteNo);

      // Calculate valid until (validity days from options or 14)
      const d = new Date();
      d.setDate(d.getDate() + (wsOptions.validity || 14));
      const validUntilStr = d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });

      setQuoteResult({
        quoteNo: quoteNum,
        validUntil: validUntilStr,
      });

      // Fire Meta Pixel Lead event for customer mode
      if (!isStaff) {
        trackEvent(
          'Lead',
          {
            content_name: 'quote_builder',
            currency: selection.currency,
            value: totals.dueToStart,
            services: Object.keys(selection.cart).filter((k) => selection.cart[k as ServiceKey]),
          },
          quoteNum
        );
      }

      setStep('done');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.toLowerCase().includes('timeout') ||
        msg.toLowerCase().includes('abort') ||
        msg.toLowerCase().includes('taking longer')
      ) {
        setSubmitError(
          'This is taking longer than usual. Please check your email in a few minutes or WhatsApp us at +91 87962 79223.'
        );
      } else {
        setSubmitError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Team Sign In Handler
  const handleTeamLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError(null);

    try {
      const res = await fetch('/api/quote/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'login',
          email: loginEmail,
          password: loginPass,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Invalid email or password');
      }

      setStaffUser(data.user);
      setStep('team-start');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setLoginError(msg);
    } finally {
      setLoginLoading(false);
    }
  };

  // Team Logout Handler
  const handleTeamLogout = async () => {
    await fetch('/api/quote/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' }),
    }).catch(() => {});
    setStaffUser(null);
    setStep('login');
  };

  const resetQuoteState = useCallback(() => {
    const reset = createResetQuoteState(wsOptions.normalPlan);
    setSelection(DEFAULT_SELECTION);
    setClient(DEFAULT_CLIENT);
    setLeadId(reset.leadId);
    setReviseQuote(reset.reviseQuote);
    setUpgradeParent(reset.upgradeParent);
    setCustomStoredItems(reset.customStoredItems);
    setClientRequest(reset.clientRequest);
    setSelectedPlan(reset.selectedPlan);
    setCustomPlanMode(reset.customPlanMode);
    setCustomPayments(reset.customPayments);
    setPriceOverrides(reset.priceOverrides);
    setLockedKeys(reset.lockedKeys);
    setWorkingDays(reset.workingDays);
    setExtraDays(reset.extraDays);
    setQuoteResult(null);
    setSubmitError(null);
    try {
      sessionStorage.removeItem(STORAGE_SEL_KEY);
      sessionStorage.removeItem(STORAGE_CLI_KEY);
      sessionStorage.removeItem(STORAGE_REQ_KEY);
    } catch {}
  }, [wsOptions.normalPlan]);

  // Reset quote
  const handleNewQuote = () => {
    resetQuoteState();
    setStep(isStaff ? 'client' : 'pick');
  };

  // Currency helper
  const fmt = (n: number) => formatCurrency(n, selection.currency, catalogue);

  // Sub-steps for active service
  const serviceSubSteps = inSvc
    ? SERVICES[inSvc.k].steps.map(([stId, stLabel], idx) => ({
        id: stId,
        label: `${idx + 1}. ${stLabel}`,
        current: idx === inSvc.index,
        done: idx < inSvc.index,
        go: () => setStep(stId),
      }))
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F7] text-[#1A1A1A] font-sans text-[15px] leading-relaxed">
      <QuoteHeader
        isStaff={isStaff}
        isSignedIn={Boolean(staffUser)}
        staffName={staffUser?.name}
        showTopSteps={isWork}
        topSteps={topSteps}
        showMobCrumb={isWork}
        mobCrumb={mobCrumb}
        onLogout={isStaff ? handleTeamLogout : undefined}
      />

      <div className="flex-1 overflow-y-auto">
        <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-9 pb-28 lg:pb-16 box-border">
          {isStaff && isFallback && (
            <div
              role="alert"
              className="mb-6 rounded-2xl bg-red-50 border-2 border-red-400 px-5 py-4 text-sm font-bold text-red-800"
            >
              Live prices could not be loaded. Do not send quotes now.
            </div>
          )}

          {isStaff && reviseQuote && !['team-start', 'login', 'done'].includes(step) && (
            <div className="mb-5 rounded-xl bg-blue-50 border border-blue-200 px-4 py-3 text-sm font-semibold text-blue-900">
              Revising {reviseQuote.quoteNo} — This makes version {reviseQuote.version + 1} of the same quote.
            </div>
          )}

          {isStaff && upgradeParent && !['team-start', 'login', 'done'].includes(step) && (
            <div className="mb-5 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-950">
              <div className="font-semibold">
                {upgradeParent.type} for {upgradeParent.quoteNo} — Existing items (locked):
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {upgradeParent.lockedItems.map((li, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded-full bg-white border border-emerald-300 px-3 py-1 text-xs font-medium"
                  >
                    ✓ {li.item}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* ================= 1b. TEAM START SCREEN ================= */}
          {step === 'team-start' && isStaff && (
            <QuoteTeamStartScreen
              leads={wsLeads}
              openQuotes={wsOpenQuotes}
              projects={wsProjects}
              loading={wsLoading}
              loadError={wsError}
              onNewQuote={() => {
                resetQuoteState();
                setStep('client');
              }}
              onPickLead={(l) => {
                setLeadId(l.leadId);
                setReviseQuote(null);
                setUpgradeParent(null);
                setCustomStoredItems([]);
                setClient({
                  ...DEFAULT_CLIENT,
                  name: l.name || '',
                  business: l.business || '',
                  email: l.email || '',
                  whatsapp: l.whatsapp || '+91 ',
                  website: l.website || '',
                  startTiming: l.startTiming || 'As soon as possible',
                  source: (l.source as typeof DEFAULT_CLIENT.source) || 'Website quote',
                  notes: l.notes || '',
                });
                setClientRequest(l.needs ? l.needs.slice(0, 400) : '');
                setStep('pick');
              }}
              onPickRevise={(qt) => {
                setLeadId(null);
                setReviseQuote({ quoteNo: qt.quoteNo, version: qt.version || 1 });
                setUpgradeParent(null);
                setClient({
                  ...DEFAULT_CLIENT,
                  ...(qt.client || {}),
                  name: qt.client?.name || '',
                  email: qt.client?.email || '',
                  whatsapp: qt.client?.whatsapp || '+91 ',
                  source: (qt.client?.source as typeof DEFAULT_CLIENT.source) || 'Team',
                });
                setClientRequest(qt.clientRequest || '');
                if (qt.plan) {
                  setSelectedPlan(qt.plan);
                  setCustomPlanMode(false);
                }
                if (qt.workingDays) setWorkingDays(qt.workingDays);

                // Keep stored items by name + agreed price (never drop unmatched catalogue IDs silently)
                const knownIds = collectKnownCatalogueIds(catalogue);
                const unmatched: WorkspaceQuoteItem[] = [];
                const overrides: Record<string, number> = {};
                const cartNext = { ...DEFAULT_SELECTION.cart };

                qt.items.forEach((it) => {
                  if (it.itemId && knownIds.has(it.itemId)) {
                    const svcLower = it.service.toLowerCase();
                    if (svcLower.includes('shopify')) cartNext.shopify = true;
                    else if (svcLower.includes('market') || svcLower.includes('meta') || svcLower.includes('ad')) cartNext.meta = true;
                    else if (svcLower.includes('auto')) cartNext.auto = true;
                    else if (svcLower.includes('web')) cartNext.web = true;
                    else if (svcLower.includes('app')) cartNext.app = true;
                    overrides[itemKey(it.itemId, 1)] = it.amount;
                  } else {
                    unmatched.push(it);
                  }
                });

                setSelection({ ...DEFAULT_SELECTION, cart: cartNext });
                setPriceOverrides(overrides);
                setCustomStoredItems(unmatched);
                setStep('review');
              }}
              onPickUpgrade={(qt, upgradeType) => {
                setLeadId(null);
                setReviseQuote(null);
                setUpgradeParent({
                  quoteNo: qt.quoteNo,
                  type: upgradeType,
                  lockedItems: qt.items,
                });
                setCustomStoredItems([]);
                setSelection(DEFAULT_SELECTION);
                setPriceOverrides({});
                setSelectedPlan('Full advance');
                setCustomPlanMode(false);
                setExtraDays(5);
                setStep('pick');
              }}
            />
          )}

          {/* ================= 1. START SCREEN ================= */}
          {step === 'start' && (
            <div className="max-w-[760px] mx-auto mt-4 sm:mt-6 flex flex-col gap-6 sm:gap-8">
              <div className="text-center">
                <h1 className="text-3xl sm:text-[40px] font-bold tracking-tight leading-tight m-0 mb-3 text-[#1A1A1A]">
                  Get your quote in a few minutes
                </h1>
                <p className="m-0 text-base sm:text-lg text-[#5C5F62] leading-relaxed">
                  Shopify stores, Meta Ads, automations, websites and apps. Add one service or several, see every price upfront, and get your quote by email and WhatsApp.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Customer card */}
                <div className="bg-white border-2 border-[#008060] rounded-2xl p-6 sm:p-7 flex flex-col gap-3 shadow-sm">
                  <h2 className="m-0 text-xl font-semibold text-[#1A1A1A]">Get a quote</h2>
                  <p className="m-0 text-sm text-[#5C5F62] flex-grow">
                    Build your own quote. Nothing is charged until you accept it.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStep('pick')}
                    className="min-h-[48px] rounded-xl border-0 bg-[#008060] text-white font-semibold text-base hover:bg-[#006e52] transition-colors cursor-pointer"
                  >
                    Start my quote
                  </button>
                </div>

                {/* Team card */}
                <div className="bg-white border border-[#E3E3E3] rounded-2xl p-6 sm:p-7 flex flex-col gap-3 shadow-sm">
                  <h2 className="m-0 text-xl font-semibold text-[#1A1A1A]">adspeek team</h2>
                  <p className="m-0 text-sm text-[#5C5F62] flex-grow">
                    Sign in to create and send a quote for a client.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      router.push('/quote/team');
                    }}
                    className="min-h-[48px] rounded-xl border border-[#1A1A1A] bg-white text-[#1A1A1A] font-semibold text-base hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    Team sign in
                  </button>
                </div>
              </div>

              <ul className="list-none m-0 p-0 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-[#5C5F62]">
                <li className="flex items-center gap-1.5">• Plans and bundles save 15%</li>
                <li className="flex items-center gap-1.5">• Pay in ₹, $ or €</li>
                <li className="flex items-center gap-1.5">• GST invoice available</li>
              </ul>
            </div>
          )}

          {/* ================= 2. TEAM LOGIN SCREEN ================= */}
          {step === 'login' && (
            <div className="max-w-[420px] mx-auto mt-6">
              <form
                onSubmit={handleTeamLogin}
                className="bg-white border border-[#E3E3E3] rounded-3xl p-7 flex flex-col gap-4 shadow-sm"
              >
                <div>
                  <h1 className="m-0 text-2xl font-bold tracking-tight text-[#1A1A1A] mb-1">
                    Team sign in
                  </h1>
                  <p className="m-0 text-sm text-[#5C5F62]">
                    For adspeek representatives creating quotes for clients.
                  </p>
                </div>

                {loginError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
                    {loginError}
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="l-email" className="text-sm font-medium text-[#1A1A1A]">
                    Work email
                  </label>
                  <input
                    id="l-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="name@adspeek.in"
                    className="min-h-[46px] px-3.5 border border-[#8C9196] rounded-xl font-inherit text-sm focus:outline-none focus:ring-2 focus:ring-[#1A1A1A]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="l-pass" className="text-sm font-medium text-[#1A1A1A]">
                    Password
                  </label>
                  <input
                    id="l-pass"
                    type="password"
                    required
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    className="min-h-[46px] px-3.5 border border-[#8C9196] rounded-xl font-inherit text-sm focus:outline-none focus:ring-2 focus:ring-[#1A1A1A]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="min-h-[48px] rounded-xl border-0 bg-[#1A1A1A] text-white font-semibold text-sm hover:bg-black transition-colors cursor-pointer disabled:opacity-50 mt-2"
                >
                  {loginLoading ? 'Signing in...' : 'Sign in'}
                </button>

                <button
                  type="button"
                  onClick={() => router.push('/quote')}
                  className="min-h-[40px] border-0 bg-transparent text-[#5C5F62] hover:text-[#1A1A1A] text-sm cursor-pointer"
                >
                  Not on the team? Get a quote instead
                </button>
              </form>
            </div>
          )}

          {/* ================= WORKSPACE (MAIN WORKFLOW) ================= */}
          {isWork && (
            <div className="flex flex-wrap lg:flex-nowrap gap-8 items-start">
              {/* Left Column (Main Form & Interactive Controls) */}
              <section className="flex-1 min-w-0">
                {/* Intro Headers */}
                <div className="mb-6">
                  {inSvc ? (
                    <p className="m-0 mb-2 text-xs font-semibold uppercase tracking-wider text-[#5C5F62]">
                      {SERVICES[inSvc.k].name} · Step {inSvc.index + 1} of {SERVICES[inSvc.k].steps.length}
                    </p>
                  ) : step === 'client' ? (
                    <p className="m-0 mb-2 text-xs font-semibold uppercase tracking-wider text-[#5C5F62]">
                      New quote
                    </p>
                  ) : step === 'pick' ? (
                    <p className="m-0 mb-2 text-xs font-semibold uppercase tracking-wider text-[#5C5F62]">
                      {isStaff ? 'Client quote' : 'Your quote'}
                    </p>
                  ) : step === 'added' ? (
                    <p className="m-0 mb-2 text-xs font-semibold uppercase tracking-wider text-[#5C5F62]">
                      Added to your quote
                    </p>
                  ) : step === 'review' ? (
                    <p className="m-0 mb-2 text-xs font-semibold uppercase tracking-wider text-[#5C5F62]">
                      {isStaff ? 'Client quote' : 'Your quote'}
                    </p>
                  ) : step === 'adjust' ? (
                    <p className="m-0 mb-2 text-xs font-semibold uppercase tracking-wider text-[#5C5F62]">
                      Team pricing
                    </p>
                  ) : step === 'details' ? (
                    <p className="m-0 mb-2 text-xs font-semibold uppercase tracking-wider text-[#5C5F62]">
                      Almost done
                    </p>
                  ) : null}

                  <h1 className="text-2xl sm:text-[32px] font-bold tracking-tight leading-snug m-0 mb-2 text-[#1A1A1A]">
                    {step === 'client' && 'Who is this quote for?'}
                    {step === 'pick' &&
                      (cartCount ? 'Add another service' : isStaff ? 'What does the client need?' : 'What can we help you with?')}
                    {step === 'sh-plan' && 'Pick a plan, or build your own'}
                    {step === 'sh-store' && 'Store design and size'}
                    {step === 'sh-tools' && 'Add tools and integrations'}
                    {step === 'sh-extras' && 'Extra services'}
                    {step === 'm-goal' && 'What should your ads achieve?'}
                    {step === 'm-plan' && 'Pick a management plan'}
                    {step === 'm-creative' && 'Ad creatives'}
                    {step === 'a-bundles' && 'Start with a bundle?'}
                    {step === 'a-single' && 'Single automations'}
                    {step === 'w-type' && 'Choose a website'}
                    {step === 'w-custom' && 'Customise your website'}
                    {step === 'ap-type' && 'What are you building?'}
                    {step === 'ap-level' && 'Choose the build level'}
                    {step === 'added' && `${SERVICES[activeSvcKey || 'shopify'].name} is in your quote`}
                    {step === 'review' && (isStaff ? 'Review and send' : 'Review your quote')}
                    {step === 'adjust' && 'Fine-tune price'}
                    {step === 'details' && 'Where should we send your quote?'}
                  </h1>

                  <p className="m-0 text-sm sm:text-base text-[#5C5F62] max-w-[720px]">
                    {step === 'client' && 'Client details go on the quote and the invoice.'}
                    {step === 'pick' &&
                      'Each service has its own steps. Finish one, then add the next. Everything ends up in one quote.'}
                    {step === 'sh-plan' &&
                      'Plans bundle the most-needed items and cost 15% less than adding them one by one.'}
                    {step === 'sh-store' &&
                      'Where you are starting from, the design level, and how many products and collections to set up.'}
                    {step === 'sh-tools' &&
                      "Our one-time setup fee is shown, along with each app's own monthly cost."}
                    {step === 'sh-extras' && 'Extra setup work, or anything else you need. You can skip this step.'}
                    {step === 'm-goal' && 'The goal sets the campaign type, tracking and how we measure success.'}
                    {step === 'm-plan' &&
                      'Based on how much you plan to spend on Meta each month. Ad spend is paid by you directly to Meta.'}
                    {step === 'm-creative' && 'New ad designs every month, or use your own.'}
                    {step === 'a-bundles' &&
                      'Bundles save 15%. Picking one hides its automations in the next step. Skip if you only need single automations.'}
                    {step === 'a-single' &&
                      'One-time setup each. App and API costs are paid by you to the tools.'}
                    {step === 'w-type' &&
                      'Fixed prices. Copywriting, photography and paid themes or plugins are not included.'}
                    {step === 'w-custom' &&
                      (selection.web
                        ? `${WEBS.find((w) => w.id === selection.web)?.name} · ${
                            WEBS.find((w) => w.id === selection.web)?.pages
                          }`
                        : 'Choose a website first.')}
                    {step === 'ap-type' && 'Pick the closest match. We confirm the exact scope on a short call.'}
                    {step === 'ap-level' &&
                      `${
                        APPS.find((a) => a.id === selection.appType)?.name || 'App'
                      } · the price is fixed once the scope is signed off.`}
                    {step === 'added' && 'Add another service, or review everything and get your quote.'}
                    {step === 'review' &&
                      (isStaff
                        ? 'Check every service, fine-tune prices if needed, set GST and currency, then send.'
                        : 'Check every service, choose GST and currency, and see how you will pay.')}
                    {step === 'adjust' &&
                      "Change any item's price, or type the final price you agreed with the client and the items adjust to match. Lock an item to keep its price fixed."}
                    {step === 'details' &&
                      "We'll email it right away. Pay the first amount from there to confirm."}
                  </p>

                  {/* Sub-steps bar for active service */}
                  {inSvc && serviceSubSteps.length > 0 && (
                    <ol
                      aria-label="Service steps"
                      className="list-none m-0 mt-4 p-0 flex flex-wrap gap-1.5"
                    >
                      {serviceSubSteps.map((st) => (
                        <li key={st.id}>
                          <button
                            type="button"
                            onClick={st.go}
                            className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold cursor-pointer border transition-colors ${
                              st.current
                                ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                                : st.done
                                ? 'bg-[#F1F8F5] text-[#0C5132] border-[#B4E1CC]'
                                : 'bg-white text-[#5C5F62] border-[#E3E3E3]'
                            }`}
                          >
                            {st.label}
                          </button>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                {/* ================= STEP-SPECIFIC CONTENT ================= */}

                {/* 1. Client Form (Team) */}
                {step === 'client' && (
                  <div className="bg-white border border-[#E3E3E3] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 shadow-sm">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">Client name *</label>
                      <input
                        type="text"
                        required
                        value={client.name}
                        onChange={(e) => setClient({ ...client, name: e.target.value })}
                        className="min-h-[46px] px-3.5 border border-[#8C9196] rounded-xl text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">Business name</label>
                      <input
                        type="text"
                        value={client.business}
                        onChange={(e) => setClient({ ...client, business: e.target.value })}
                        className="min-h-[46px] px-3.5 border border-[#8C9196] rounded-xl text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">Client email *</label>
                      <input
                        type="email"
                        required
                        value={client.email}
                        onChange={(e) => setClient({ ...client, email: e.target.value })}
                        className="min-h-[46px] px-3.5 border border-[#8C9196] rounded-xl text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">WhatsApp number</label>
                      <input
                        type="tel"
                        value={client.whatsapp}
                        onChange={(e) => setClient({ ...client, whatsapp: e.target.value })}
                        className="min-h-[46px] px-3.5 border border-[#8C9196] rounded-xl text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">Billing country</label>
                      <select
                        value={client.country}
                        onChange={(e) =>
                          setClient({
                            ...client,
                            country: e.target.value,
                            state: e.target.value === 'India' ? client.state : '',
                          })
                        }
                        className="min-h-[46px] px-3 border border-[#8C9196] rounded-xl bg-white text-sm"
                      >
                        {['India', 'United States', 'United Kingdom', 'Germany', 'UAE', 'Other'].map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    {client.country === 'India' && (
                      <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-[#1A1A1A]">State / UT *</label>
                        <select
                          required
                          value={client.state}
                          onChange={(e) => setClient({ ...client, state: e.target.value })}
                          className="min-h-[46px] px-3 border border-[#8C9196] rounded-xl bg-white text-sm"
                        >
                          <option value="">Select State / UT</option>
                          {INDIAN_STATES_AND_UTS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">Billing address (optional)</label>
                      <input
                        type="text"
                        value={client.address || ''}
                        onChange={(e) => setClient({ ...client, address: e.target.value })}
                        placeholder="Street, locality, city, pincode"
                        className="min-h-[46px] px-3.5 border border-[#8C9196] rounded-xl text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">GSTIN (optional)</label>
                      <input
                        type="text"
                        value={client.gstin}
                        onChange={(e) => setClient({ ...client, gstin: e.target.value })}
                        className="min-h-[46px] px-3.5 border border-[#8C9196] rounded-xl text-sm uppercase"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">
                        Where did this lead come from? *
                      </label>
                      <select
                        required
                        value={client.source || 'Team'}
                        onChange={(e) => setClient({ ...client, source: e.target.value })}
                        className="min-h-[46px] px-3 border border-[#8C9196] rounded-xl bg-white text-sm"
                      >
                        {LEAD_SOURCES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">Wants to start</label>
                      <select
                        value={client.startTiming}
                        onChange={(e) => setClient({ ...client, startTiming: e.target.value })}
                        className="min-h-[46px] px-3 border border-[#8C9196] rounded-xl bg-white text-sm"
                      >
                        {['As soon as possible', 'Within 1 month', 'In 1–3 months', 'Just exploring'].map((w) => (
                          <option key={w} value={w}>
                            {w}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-full flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">
                        Internal notes <span className="text-xs font-normal text-[#5C5F62]">(Never shown to the client)</span>
                      </label>
                      <textarea
                        rows={3}
                        maxLength={1000}
                        value={client.notes}
                        onChange={(e) => setClient({ ...client, notes: e.target.value })}
                        placeholder="Internal notes about the client requirements or budget"
                        className="p-3 border border-[#8C9196] rounded-xl text-sm"
                      />
                    </div>
                  </div>
                )}

                {/* 2. Pick Services */}
                {step === 'pick' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {ORDER_SERVICES.map((k) => {
                      const sv = servicesMeta[k];
                      const inCart = !!selection.cart[k];
                      const lines = inCart ? linesForService(k, selection, catalogue) : [];
                      const totOnce = lines.filter((l) => l.billing !== 'Monthly').reduce((a, l) => a + l.amount, 0);
                      const totMonth = lines.filter((l) => l.billing === 'Monthly').reduce((a, l) => a + l.amount, 0);

                      return (
                        <div
                          key={k}
                          className={`rounded-2xl p-5 flex flex-col gap-2.5 transition-all ${
                            inCart
                              ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                              : 'bg-white border border-[#E3E3E3]'
                          }`}
                        >
                          <div className="flex justify-between items-center gap-2">
                            <h3 className="m-0 text-lg font-semibold text-[#1A1A1A]">{sv.name}</h3>
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                                inCart
                                  ? 'bg-[#1A1A1A] text-white'
                                  : sv.billing === 'Monthly'
                                  ? 'bg-[#FFF1D6] text-[#5E4200]'
                                  : 'bg-[#EAF4FF] text-[#00527C]'
                              }`}
                            >
                              {inCart ? 'In quote' : sv.billing}
                            </span>
                          </div>

                          {!inCart && (
                            <p className="m-0 text-xs text-[#5C5F62]">
                              From {fmt(sv.from)}
                              {sv.unit}
                            </p>
                          )}

                          <p className="m-0 text-sm text-[#5C5F62] flex-grow">
                            {inCart
                              ? (totOnce ? `${fmt(totOnce)} one-time` : '') +
                                (totOnce && totMonth ? ' + ' : '') +
                                (totMonth ? `${fmt(totMonth)}/month` : '')
                              : sv.why}
                          </p>

                          <div className="mt-2 flex gap-2">
                            <button
                              type="button"
                              onClick={() => startServiceFlow(k)}
                              className={`flex-1 min-h-[44px] rounded-xl font-semibold text-sm cursor-pointer transition-colors ${
                                inCart
                                  ? 'bg-[#008060] text-white hover:bg-[#006e52]'
                                  : 'border border-[#1A1A1A] bg-white text-[#1A1A1A] hover:bg-gray-50'
                              }`}
                            >
                              {inCart ? 'Edit' : `Add ${sv.name}`}
                            </button>
                            {inCart && (
                              <button
                                type="button"
                                onClick={() => {
                                  const updatedCart = { ...selection.cart };
                                  delete updatedCart[k];
                                  setSelection({ ...selection, cart: updatedCart });
                                }}
                                className="min-h-[44px] px-3 rounded-xl border border-[#E3E3E3] bg-white text-[#5C5F62] text-sm font-medium hover:text-red-700 hover:bg-red-50 cursor-pointer"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 3. Shopify Steps */}
                {step === 'sh-plan' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {PLANS.map((p) => {
                      const selected = selection.plan === p.id;
                      return (
                        <div
                          key={p.id}
                          className={`rounded-2xl p-5 flex flex-col gap-2.5 ${
                            selected
                              ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                              : 'bg-white border border-[#E3E3E3]'
                          }`}
                        >
                          <div className="flex justify-between items-center gap-2">
                            <h3 className="m-0 text-lg font-semibold text-[#1A1A1A]">{p.name}</h3>
                            <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-[#CDFEE1] text-[#0C5132]">
                              Save 15%
                            </span>
                          </div>
                          <p className="m-0 text-xs text-[#5C5F62]">For stores selling {p.band} a month</p>
                          <div>
                            <span className="text-2xl font-bold tracking-tight text-[#1A1A1A]">{fmt(p.price)}</span>
                            <span className="text-xs text-[#5C5F62]"> one-time</span>
                          </div>
                          <ul className="m-0 p-0 pl-4 text-xs text-[#1A1A1A] flex flex-col gap-1 flex-grow">
                            <li>{DZ[p.design]?.name || 'Custom store design + setup'}</li>
                            <li>
                              {p.batches * BATCH_SIZE} products · {p.collections} collections
                            </li>
                            <li>{p.tools.length} tools set up</li>
                          </ul>
                          <button
                            type="button"
                            onClick={() => {
                              if (selected) {
                                setSelection({ ...selection, plan: null });
                              } else {
                                const tools = { ...selection.tools };
                                p.tools.forEach((id) => delete tools[id]);
                                setSelection({
                                  ...selection,
                                  plan: p.id,
                                  design: null,
                                  tools,
                                  enterprise: false,
                                  batches: Math.max(selection.batches, p.batches),
                                  collections: Math.max(selection.collections, p.collections),
                                });
                              }
                            }}
                            className={`min-h-[44px] rounded-xl font-semibold text-sm cursor-pointer transition-colors ${
                              selected
                                ? 'bg-[#008060] text-white'
                                : 'border border-[#1A1A1A] bg-white text-[#1A1A1A] hover:bg-gray-50'
                            }`}
                          >
                            {selected ? 'Selected' : `Select ${p.name}`}
                          </button>
                        </div>
                      );
                    })}

                    {/* Build your own */}
                    <div
                      className={`rounded-2xl p-5 flex flex-col gap-2.5 ${
                        !selection.plan && !selection.enterprise
                          ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                          : 'bg-white border border-[#E3E3E3]'
                      }`}
                    >
                      <h3 className="m-0 text-lg font-semibold text-[#1A1A1A]">Build your own</h3>
                      <p className="m-0 text-sm text-[#5C5F62] flex-grow">
                        Choose only the items you need, each at its own price.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelection({ ...selection, plan: null, enterprise: false })}
                        className={`min-h-[44px] rounded-xl font-semibold text-sm cursor-pointer transition-colors ${
                          !selection.plan && !selection.enterprise
                            ? 'bg-[#008060] text-white'
                            : 'border border-[#1A1A1A] bg-white text-[#1A1A1A] hover:bg-gray-50'
                        }`}
                      >
                        {!selection.plan && !selection.enterprise ? 'Selected' : 'Choose items myself'}
                      </button>
                    </div>

                    {/* Enterprise */}
                    <div
                      className={`rounded-2xl p-5 flex flex-col gap-2.5 ${
                        selection.enterprise
                          ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                          : 'bg-white border border-[#E3E3E3]'
                      }`}
                    >
                      <h3 className="m-0 text-lg font-semibold text-[#1A1A1A]">Enterprise</h3>
                      <p className="m-0 text-xs text-[#5C5F62]">For stores selling ₹20 lakh+ a month</p>
                      <p className="m-0 text-sm text-[#5C5F62] flex-grow">
                        ERP, CRM, BI and custom APIs. Priced after a short call.
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setSelection({
                            ...selection,
                            enterprise: !selection.enterprise,
                            plan: null,
                          })
                        }
                        className={`min-h-[44px] rounded-xl font-semibold text-sm cursor-pointer transition-colors ${
                          selection.enterprise
                            ? 'bg-[#008060] text-white'
                            : 'border border-[#1A1A1A] bg-white text-[#1A1A1A] hover:bg-gray-50'
                        }`}
                      >
                        {selection.enterprise ? 'Call requested' : 'Request a call'}
                      </button>
                    </div>
                  </div>
                )}

                {step === 'sh-store' && (
                  <div className="flex flex-col gap-6">
                    {/* Starting point options */}
                    <div>
                      <h2 className="m-0 mb-3 text-base font-semibold text-[#1A1A1A]">
                        Where are you starting from?
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          { id: 'new', title: 'New store', sub: 'Starting from scratch on Shopify' },
                          { id: 'redesign', title: 'Redesign my Shopify store', sub: 'Keep your data, new look and setup' },
                          { id: 'migrate', title: 'Move from another platform', sub: 'WooCommerce, Wix and others · migration quoted separately' },
                        ].map((opt) => {
                          const checked = selection.startPoint === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setSelection({ ...selection, startPoint: opt.id as any })}
                              className={`p-3.5 text-left rounded-xl border transition-all cursor-pointer ${
                                checked
                                  ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                                  : 'bg-white border-[#E3E3E3] hover:border-gray-400'
                              }`}
                            >
                              <span className="block font-semibold text-sm text-[#1A1A1A]">{opt.title}</span>
                              <span className="block text-xs text-[#5C5F62] mt-1">{opt.sub}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Design level */}
                    <div>
                      <h2 className="m-0 mb-3 text-base font-semibold text-[#1A1A1A]">Store design</h2>
                      {selection.plan ? (
                        <div className="bg-[#F1F8F5] border border-[#B4E1CC] rounded-xl p-4 text-sm text-[#0C5132]">
                          {DZ[PLANS.find((p) => p.id === selection.plan)?.design || 'custom']?.name || 'Custom store design + setup'} is included in your{' '}
                          {PLANS.find((p) => p.id === selection.plan)?.name} plan.
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2.5">
                          {DESIGNS.map((d) => {
                            const on = selection.design === d.id;
                            return (
                              <div
                                key={d.id}
                                className={`rounded-xl p-4 flex flex-wrap gap-3 items-center justify-between ${
                                  on
                                    ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                                    : 'bg-white border border-[#E3E3E3]'
                                }`}
                              >
                                <div className="flex-1 min-w-[200px]">
                                  <h3 className="m-0 text-base font-semibold text-[#1A1A1A]">{d.name}</h3>
                                  <p className="m-0 text-xs text-[#5C5F62]">{d.why}</p>
                                </div>
                                <div className="text-right">
                                  <span className="text-base font-semibold text-[#1A1A1A]">{fmt(d.fee)}</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setSelection({ ...selection, design: on ? null : d.id })}
                                  className={`min-h-[40px] px-4 rounded-xl text-sm font-semibold cursor-pointer ${
                                    on
                                      ? 'bg-[#008060] text-white'
                                      : 'border border-[#1A1A1A] bg-white text-[#1A1A1A]'
                                  }`}
                                >
                                  {on ? 'Selected' : 'Choose'}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Products and collections counters */}
                    <div>
                      <h2 className="m-0 mb-3 text-base font-semibold text-[#1A1A1A]">
                        Products and collections
                      </h2>
                      {(() => {
                        const curPlan = PLANS.find((p) => p.id === selection.plan);
                        const bMin = curPlan ? curPlan.batches : 0;
                        const cMin = curPlan ? curPlan.collections : 0;
                        const eb = Math.max(0, selection.batches - bMin);
                        const ec = Math.max(0, selection.collections - cMin);

                        return (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Products counter */}
                            <div className="bg-white border border-[#E3E3E3] rounded-2xl p-5 flex flex-col gap-3">
                              <h3 className="m-0 text-base font-semibold text-[#1A1A1A]">Products</h3>
                              <p className="m-0 text-xs text-[#5C5F62]">
                                Uploaded with title, images, price, variants and description. Added in batches of 25 at {fmt(BATCH)} per batch.
                              </p>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setSelection({ ...selection, batches: Math.max(bMin, selection.batches - 1) })}
                                  className="w-11 h-11 rounded-xl border border-[#1A1A1A] bg-white font-semibold text-lg cursor-pointer hover:bg-gray-50"
                                >
                                  −
                                </button>
                                <div className="flex-1 h-11 border border-[#8C9196] rounded-xl flex items-center justify-center font-semibold text-sm">
                                  {selection.batches * BATCH_SIZE} products
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setSelection({ ...selection, batches: selection.batches + 1 })}
                                  className="w-11 h-11 rounded-xl border border-[#1A1A1A] bg-white font-semibold text-lg cursor-pointer hover:bg-gray-50"
                                >
                                  +
                                </button>
                              </div>
                              <p className="m-0 text-xs">
                                <span className="text-[#5C5F62]">
                                  {curPlan
                                    ? `${bMin * BATCH_SIZE} included · ${eb * BATCH_SIZE} extra:`
                                    : `${selection.batches} ${selection.batches === 1 ? 'batch:' : 'batches:'}`}
                                </span>{' '}
                                <strong>{fmt(eb * BATCH)}</strong>
                              </p>
                            </div>

                            {/* Collections counter */}
                            <div className="bg-white border border-[#E3E3E3] rounded-2xl p-5 flex flex-col gap-3">
                              <h3 className="m-0 text-base font-semibold text-[#1A1A1A]">Collections</h3>
                              <p className="m-0 text-xs text-[#5C5F62]">
                                Category pages with banner, filters and sorting. {fmt(COLL)} per collection.
                              </p>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setSelection({ ...selection, collections: Math.max(cMin, selection.collections - 1) })}
                                  className="w-11 h-11 rounded-xl border border-[#1A1A1A] bg-white font-semibold text-lg cursor-pointer hover:bg-gray-50"
                                >
                                  −
                                </button>
                                <div className="flex-1 h-11 border border-[#8C9196] rounded-xl flex items-center justify-center font-semibold text-sm">
                                  {selection.collections} collections
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setSelection({ ...selection, collections: selection.collections + 1 })}
                                  className="w-11 h-11 rounded-xl border border-[#1A1A1A] bg-white font-semibold text-lg cursor-pointer hover:bg-gray-50"
                                >
                                  +
                                </button>
                              </div>
                              <p className="m-0 text-xs">
                                <span className="text-[#5C5F62]">
                                  {curPlan
                                    ? `${cMin} included · ${ec} extra:`
                                    : `${selection.collections} collections:`}
                                </span>{' '}
                                <strong>{fmt(ec * COLL)}</strong>
                              </p>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                )}

                {step === 'sh-tools' && (
                  <div className="flex flex-col gap-6">
                    {selection.plan && (
                      <div className="bg-[#F1F8F5] border border-[#B4E1CC] rounded-xl p-4 text-sm text-[#0C5132]">
                        {PLANS.find((p) => p.id === selection.plan)!.tools.length} tools already in your{' '}
                        {PLANS.find((p) => p.id === selection.plan)!.name} plan are hidden.
                      </div>
                    )}

                    {(() => {
                      const curPlan = PLANS.find((p) => p.id === selection.plan);
                      const inPlan = (t: (typeof TOOLS)[number]) =>
                        !!curPlan && (curPlan.includesIds.includes(t.itemId) || curPlan.tools.includes(t.id));

                      // Categories
                      const cats = Array.from(new Set(TOOLS.map((t) => t.cat)));

                      return cats.map((cat) => {
                        const catTools = TOOLS.filter((t) => t.cat === cat && !inPlan(t));
                        if (catTools.length === 0) return null;

                        return (
                          <div key={cat}>
                            <h2 className="m-0 mb-3 text-base font-semibold text-[#1A1A1A]">{cat}</h2>
                            <div className="flex flex-col gap-2.5">
                              {catTools.map((t) => {
                                const on = !!selection.tools[t.id];
                                return (
                                  <div
                                    key={t.id}
                                    className={`rounded-xl p-4 flex flex-wrap gap-3 items-center justify-between ${
                                      on
                                        ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                                        : 'bg-white border border-[#E3E3E3]'
                                    }`}
                                  >
                                    <div className="flex-1 min-w-[200px]">
                                      <h3 className="m-0 text-base font-semibold text-[#1A1A1A]">{t.name}</h3>
                                      <p className="m-0 text-xs text-[#5C5F62]">{t.why}</p>
                                    </div>
                                    <div className="text-right">
                                      <div className="text-base font-semibold text-[#1A1A1A]">{fmt(t.fee)}</div>
                                      <div className="text-xs text-[#5C5F62]">
                                        setup · app{' '}
                                        {t.typ
                                          ? t.min === t.typ
                                            ? `${fmt(t.typ)}/mo`
                                            : `${fmt(t.min)}–${fmt(t.typ)}/mo`
                                          : 'free'}
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const tools = { ...selection.tools };
                                        if (on) delete tools[t.id];
                                        else tools[t.id] = true;
                                        setSelection({ ...selection, tools });
                                      }}
                                      className={`min-h-[40px] px-4 rounded-xl text-sm font-semibold cursor-pointer ${
                                        on
                                          ? 'bg-[#008060] text-white'
                                          : 'border border-[#1A1A1A] bg-white text-[#1A1A1A]'
                                      }`}
                                    >
                                      {on ? 'Added' : 'Add'}
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                )}

                {step === 'sh-extras' && (
                  <div className="flex flex-col gap-4">
                    {/* Extra app installs */}
                    {qtyRates.install && (
                    <div
                      className={`rounded-xl p-4 flex flex-wrap gap-3 items-center justify-between ${
                        selection.installs > 0
                          ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                          : 'bg-white border border-[#E3E3E3]'
                      }`}
                    >
                      <div className="flex-1 min-w-[200px]">
                        <h3 className="m-0 text-base font-semibold text-[#1A1A1A]">{qtyRates.install.name}</h3>
                        <p className="m-0 text-xs text-[#5C5F62]">
                          {qtyRates.install.description || 'Any other Shopify app: install, connect and set standard settings.'}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-base font-semibold text-[#1A1A1A]">{fmt(INSTALL)} each</div>
                      </div>
                      <div className="flex items-center border border-[#1A1A1A] rounded-xl overflow-hidden bg-white">
                        <button
                          type="button"
                          onClick={() => setSelection({ ...selection, installs: Math.max(0, selection.installs - 1) })}
                          className="w-11 h-11 border-0 bg-transparent text-lg font-semibold cursor-pointer hover:bg-gray-50"
                        >
                          −
                        </button>
                        <span className="min-w-[36px] text-center font-semibold text-sm">
                          {selection.installs}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelection({ ...selection, installs: selection.installs + 1 })}
                          className="w-11 h-11 border-0 bg-transparent text-lg font-semibold cursor-pointer hover:bg-gray-50"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    )}

                    {/* SX & unmapped Shopify rows */}
                    {SX.map((x) => {
                      const isEach = x.unit === 'each' || x.unit === 'per batch';
                      const qty = selection.addons?.[x.itemId] ?? (selection.sx[x.id] ? 1 : 0);
                      const on = qty > 0;
                      return (
                        <div
                          key={x.id}
                          className={`rounded-xl p-4 flex flex-wrap gap-3 items-center justify-between ${
                            on
                              ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                              : 'bg-white border border-[#E3E3E3]'
                          }`}
                        >
                          <div className="flex-1 min-w-[200px]">
                            <h3 className="m-0 text-base font-semibold text-[#1A1A1A]">{x.name}</h3>
                            <p className="m-0 text-xs text-[#5C5F62]">{x.why}</p>
                          </div>
                          <div className="text-right">
                            <div className="text-base font-semibold text-[#1A1A1A]">
                              {fmt(x.fee)}{isEach ? ' each' : ''}
                            </div>
                          </div>
                          {isEach ? (
                            <div className="flex items-center border border-[#1A1A1A] rounded-xl overflow-hidden bg-white">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelection({
                                    ...selection,
                                    addons: { ...(selection.addons || {}), [x.itemId]: Math.max(0, qty - 1) },
                                  })
                                }
                                className="w-11 h-11 border-0 bg-transparent text-lg font-semibold cursor-pointer hover:bg-gray-50"
                              >
                                −
                              </button>
                              <span className="min-w-[36px] text-center font-semibold text-sm">{qty}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  setSelection({
                                    ...selection,
                                    addons: { ...(selection.addons || {}), [x.itemId]: qty + 1 },
                                  })
                                }
                                className="w-11 h-11 border-0 bg-transparent text-lg font-semibold cursor-pointer hover:bg-gray-50"
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setSelection({
                                  ...selection,
                                  sx: { ...selection.sx, [x.id]: !on },
                                  addons: { ...(selection.addons || {}), [x.itemId]: on ? 0 : 1 },
                                })
                              }
                              className={`min-h-[40px] px-4 rounded-xl text-sm font-semibold cursor-pointer ${
                                on
                                  ? 'bg-[#008060] text-white'
                                  : 'border border-[#1A1A1A] bg-white text-[#1A1A1A]'
                              }`}
                            >
                              {on ? 'Added' : 'Add'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 4. Meta Ads Steps */}
                {step === 'm-goal' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {GOALS.map((g) => {
                      const checked = selection.goal === g.id;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setSelection({ ...selection, goal: g.id })}
                          className={`p-4 text-left rounded-xl border transition-all cursor-pointer ${
                            checked
                              ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                              : 'bg-white border-[#E3E3E3] hover:border-gray-400'
                          }`}
                        >
                          <span className="block font-semibold text-base text-[#1A1A1A]">{g.name}</span>
                          <span className="block text-xs text-[#5C5F62] mt-1">Measured by {g.kpi}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {step === 'm-plan' && (
                  <div className="flex flex-col gap-6">
                    {(() => {
                      const goal = GOALS.find((x) => x.id === selection.goal) || GOALS[1];
                      const tiers = getTiers(goal);

                      return (
                        <>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {tiers.map((t) => {
                              const on = selection.tier === t.id;
                              return (
                                <div
                                  key={t.id}
                                  className={`rounded-2xl p-5 flex flex-col gap-2.5 ${
                                    on
                                      ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                                      : 'bg-white border border-[#E3E3E3]'
                                  }`}
                                >
                                  <h3 className="m-0 text-lg font-semibold text-[#1A1A1A]">{t.name}</h3>
                                  <p className="m-0 text-xs text-[#5C5F62]">Ad spend {t.band}/month</p>
                                  <div>
                                    <span className="text-2xl font-bold tracking-tight text-[#1A1A1A]">
                                      {fmt(t.fee)}
                                    </span>
                                    <span className="text-xs text-[#5C5F62]">/month</span>
                                  </div>
                                  <ul className="m-0 p-0 pl-4 text-xs text-[#1A1A1A] flex flex-col gap-1 flex-grow">
                                    {t.what.map((w, idx) => (
                                      <li key={idx}>{w}</li>
                                    ))}
                                  </ul>
                                  <button
                                    type="button"
                                    onClick={() => setSelection({ ...selection, tier: t.id })}
                                    className={`min-h-[44px] rounded-xl font-semibold text-sm cursor-pointer transition-colors ${
                                      on
                                        ? 'bg-[#008060] text-white'
                                        : 'border border-[#1A1A1A] bg-white text-[#1A1A1A] hover:bg-gray-50'
                                    }`}
                                  >
                                    {on ? 'Selected' : `Choose ${t.name}`}
                                  </button>
                                </div>
                              );
                            })}
                          </div>

                          <div className="bg-white border border-[#E3E3E3] rounded-xl p-4 text-sm text-[#5C5F62]">
                            One-time setup for &quot;{goal.name}&quot;: {fmt(goal.setup)}, paid with the first month.
                            Spending more than ₹3 lakh a month? Ask us for a custom plan.
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}

                {step === 'm-creative' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                    {(() => {
                      const goal = GOALS.find((x) => x.id === selection.goal) || GOALS[1];
                      const creatives = getCreatives(goal);

                      return creatives.map((c) => {
                        const checked = selection.creative === c.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setSelection({ ...selection, creative: c.id })}
                            className={`p-4 text-left rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                              checked
                                ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                                : 'bg-white border-[#E3E3E3] hover:border-gray-400'
                            }`}
                          >
                            <div>
                              <span className="block font-semibold text-base text-[#1A1A1A]">{c.name}</span>
                              <span className="block text-xs text-[#5C5F62] mt-1">{c.what}</span>
                            </div>
                            <span className="block text-sm font-bold text-[#1A1A1A] mt-4">
                              {c.fee ? `${fmt(c.fee)}/month` : 'Free'}
                            </span>
                          </button>
                        );
                      });
                    })()}
                  </div>
                )}

                {/* 5. Automations Steps */}
                {step === 'a-bundles' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {BUNDLES.map((b) => {
                      const on = !!selection.bundles[b.id];
                      const separateTotal = b.items.reduce((acc, id) => acc + (AB[id]?.fee || 0), 0);
                      return (
                        <div
                          key={b.id}
                          className={`rounded-2xl p-5 flex flex-col gap-2.5 ${
                            on
                              ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                              : 'bg-white border border-[#E3E3E3]'
                          }`}
                        >
                          <div className="flex justify-between items-center gap-2">
                            <h3 className="m-0 text-lg font-semibold text-[#1A1A1A]">{b.name}</h3>
                            <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-[#CDFEE1] text-[#0C5132]">
                              Save 15%
                            </span>
                          </div>
                          <p className="m-0 text-xs text-[#5C5F62]">{b.who}</p>
                          <div>
                            <span className="text-2xl font-bold tracking-tight text-[#1A1A1A]">{fmt(b.price)}</span>
                          </div>
                          {separateTotal > b.price && (
                            <p className="m-0 text-xs text-[#5C5F62]">
                              <s>{fmt(separateTotal)}</s> if bought separately
                            </p>
                          )}
                          <ul className="m-0 p-0 pl-4 text-xs text-[#1A1A1A] flex flex-col gap-1 flex-grow">
                            {b.items.map((id) => (
                              <li key={id}>{AB[id]?.name || id}</li>
                            ))}
                          </ul>
                          <button
                            type="button"
                            onClick={() => {
                              const autos = { ...selection.autos };
                              if (!on) b.items.forEach((id) => delete autos[id]);
                              setSelection({
                                ...selection,
                                bundles: { ...selection.bundles, [b.id]: !on },
                                autos,
                              });
                            }}
                            className={`min-h-[44px] rounded-xl font-semibold text-sm cursor-pointer transition-colors ${
                              on
                                ? 'bg-[#008060] text-white'
                                : 'border border-[#1A1A1A] bg-white text-[#1A1A1A] hover:bg-gray-50'
                            }`}
                          >
                            {on ? 'Added' : 'Add bundle'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {step === 'a-single' && (
                  <div className="flex flex-col gap-6">
                    {(() => {
                      const inBundle = (id: string) =>
                        BUNDLES.some((b) => selection.bundles[b.id] && b.items.includes(id));
                      const cats = Array.from(new Set(AUTOS.map((a) => a.cat)));
                      const selAutos = AUTOS.filter((a) => selection.autos[a.id] || inBundle(a.id));
                      const monitorFee = selAutos.reduce((a, x) => a + x.mon, 0);

                      return (
                        <>
                          {cats.map((cat) => {
                            const catAutos = AUTOS.filter((a) => a.cat === cat && !inBundle(a.id));
                            if (catAutos.length === 0) return null;

                            return (
                              <div key={cat}>
                                <h2 className="m-0 mb-3 text-base font-semibold text-[#1A1A1A]">{cat}</h2>
                                <div className="flex flex-col gap-2.5">
                                  {catAutos.map((a) => {
                                    const on = !!selection.autos[a.id];
                                    return (
                                      <div
                                        key={a.id}
                                        className={`rounded-xl p-4 flex flex-wrap gap-3 items-center justify-between ${
                                          on
                                            ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                                            : 'bg-white border border-[#E3E3E3]'
                                        }`}
                                      >
                                        <div className="flex-1 min-w-[200px]">
                                          <h3 className="m-0 text-base font-semibold text-[#1A1A1A]">{a.name}</h3>
                                          <p className="m-0 text-xs text-[#5C5F62]">{a.why}</p>
                                        </div>
                                        <div className="text-right">
                                          <div className="text-base font-semibold text-[#1A1A1A]">{fmt(a.fee)}</div>
                                          <div className="text-xs text-[#5C5F62]">
                                            {a.level} · tools {a.soft}/mo
                                          </div>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const autos = { ...selection.autos };
                                            if (on) delete autos[a.id];
                                            else autos[a.id] = true;
                                            setSelection({ ...selection, autos });
                                          }}
                                          className={`min-h-[40px] px-4 rounded-xl text-sm font-semibold cursor-pointer ${
                                            on
                                              ? 'bg-[#008060] text-white'
                                              : 'border border-[#1A1A1A] bg-white text-[#1A1A1A]'
                                          }`}
                                        >
                                          {on ? 'Added' : 'Add'}
                                        </button>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}

                          {/* Monitoring & support row */}
                          <div>
                            <h2 className="m-0 mb-3 text-base font-semibold text-[#1A1A1A]">Keep them running</h2>
                            <div
                              className={`rounded-xl p-4 flex flex-wrap gap-3 items-center justify-between ${
                                selection.monitor
                                  ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                                  : 'bg-white border border-[#E3E3E3]'
                              }`}
                            >
                              <div className="flex-1 min-w-[200px]">
                                <h3 className="m-0 text-base font-semibold text-[#1A1A1A]">Monitoring & support</h3>
                                <p className="m-0 text-xs text-[#5C5F62]">
                                  We watch every automation, fix failures and adjust for app changes.
                                </p>
                              </div>
                              <div className="text-right">
                                <div className="text-base font-semibold text-[#1A1A1A]">{fmt(monitorFee)}/mo</div>
                                <div className="text-xs text-[#5C5F62]">{selAutos.length} automations</div>
                              </div>
                              <button
                                type="button"
                                onClick={() => setSelection({ ...selection, monitor: !selection.monitor })}
                                className={`min-h-[40px] px-4 rounded-xl text-sm font-semibold cursor-pointer ${
                                  selection.monitor
                                    ? 'bg-[#008060] text-white'
                                    : 'border border-[#1A1A1A] bg-white text-[#1A1A1A]'
                                }`}
                              >
                                {selection.monitor ? 'Added' : 'Add'}
                              </button>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}

                {/* 6. Website Steps */}
                {step === 'w-type' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {WEBS.map((w) => {
                      const on = selection.web === w.id;
                      return (
                        <div
                          key={w.id}
                          className={`rounded-2xl p-5 flex flex-col gap-2.5 ${
                            on
                              ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                              : 'bg-white border border-[#E3E3E3]'
                          }`}
                        >
                          <h3 className="m-0 text-lg font-semibold text-[#1A1A1A]">{w.name}</h3>
                          <p className="m-0 text-xs text-[#5C5F62]">{w.goal}</p>
                          <div>
                            <span className="text-2xl font-bold tracking-tight text-[#1A1A1A]">{fmt(w.price)}</span>
                            <span className="text-xs text-[#5C5F62]"> one-time</span>
                          </div>
                          <p className="m-0 text-xs text-[#5C5F62] flex-grow">{w.pages}</p>
                          <ul className="m-0 p-0 pl-4 text-xs text-[#1A1A1A]">
                            <li>Ready in {w.time}</li>
                          </ul>
                          <button
                            type="button"
                            onClick={() =>
                              setSelection({
                                ...selection,
                                web: on ? null : w.id,
                                extraPages: w.extra ? selection.extraPages : 0,
                              })
                            }
                            className={`min-h-[44px] rounded-xl font-semibold text-sm cursor-pointer transition-colors ${
                              on
                                ? 'bg-[#008060] text-white'
                                : 'border border-[#1A1A1A] bg-white text-[#1A1A1A] hover:bg-gray-50'
                            }`}
                          >
                            {on ? 'Selected' : 'Choose'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {step === 'w-custom' && (
                  <div className="flex flex-col gap-4">
                    {(() => {
                      const curWeb = WEBS.find((w) => w.id === selection.web);
                      return (
                        <>
                          {curWeb && curWeb.extra && webAddons.page && (
                            <div
                              className={`rounded-xl p-4 flex flex-wrap gap-3 items-center justify-between ${
                                selection.extraPages > 0
                                  ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                                  : 'bg-white border border-[#E3E3E3]'
                              }`}
                            >
                              <div className="flex-1 min-w-[200px]">
                                <h3 className="m-0 text-base font-semibold text-[#1A1A1A]">Extra pages</h3>
                                <p className="m-0 text-xs text-[#5C5F62]">
                                  More service, product or location pages in the same design.
                                </p>
                              </div>
                              <div className="text-right">
                                <div className="text-base font-semibold text-[#1A1A1A]">{fmt(PAGE)} each</div>
                              </div>
                              <div className="flex items-center border border-[#1A1A1A] rounded-xl overflow-hidden bg-white">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSelection({
                                      ...selection,
                                      extraPages: Math.max(0, selection.extraPages - 1),
                                    })
                                  }
                                  className="w-11 h-11 border-0 bg-transparent text-lg font-semibold cursor-pointer hover:bg-gray-50"
                                >
                                  −
                                </button>
                                <span className="min-w-[36px] text-center font-semibold text-sm">
                                  {selection.extraPages}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSelection({
                                      ...selection,
                                      extraPages: selection.extraPages + 1,
                                    })
                                  }
                                  className="w-11 h-11 border-0 bg-transparent text-lg font-semibold cursor-pointer hover:bg-gray-50"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Tracking Setup */}
                          {webAddons.tracking && (
                          <div
                            className={`rounded-xl p-4 flex flex-wrap gap-3 items-center justify-between ${
                              selection.webAdd.tracking
                                ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                                : 'bg-white border border-[#E3E3E3]'
                            }`}
                          >
                            <div className="flex-1 min-w-[200px]">
                              <h3 className="m-0 text-base font-semibold text-[#1A1A1A]">Tracking setup</h3>
                              <p className="m-0 text-xs text-[#5C5F62]">
                                Google Analytics 4, Meta Pixel and Clarity heatmaps installed and tested.
                              </p>
                            </div>
                            <div className="text-right">
                              <div className="text-base font-semibold text-[#1A1A1A]">{fmt(TRACKING)}</div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setSelection({
                                  ...selection,
                                  webAdd: {
                                    ...selection.webAdd,
                                    tracking: !selection.webAdd.tracking,
                                  },
                                })
                              }
                              className={`min-h-[40px] px-4 rounded-xl text-sm font-semibold cursor-pointer ${
                                selection.webAdd.tracking
                                  ? 'bg-[#008060] text-white'
                                  : 'border border-[#1A1A1A] bg-white text-[#1A1A1A]'
                              }`}
                            >
                              {selection.webAdd.tracking ? 'Added' : 'Add'}
                            </button>
                          </div>
                          )}

                          {/* Website Care Plan */}
                          <div
                            className={`rounded-xl p-4 flex flex-wrap gap-3 items-center justify-between ${
                              selection.webAdd.maint
                                ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                                : 'bg-white border border-[#E3E3E3]'
                            }`}
                          >
                            <div className="flex-1 min-w-[200px]">
                              <h3 className="m-0 text-base font-semibold text-[#1A1A1A]">Website care plan</h3>
                              <p className="m-0 text-xs text-[#5C5F62]">
                                Updates, backups, fixes and small content changes every month.
                              </p>
                            </div>
                            <div className="text-right">
                              <div className="text-base font-semibold text-[#1A1A1A]">
                                {fmt(curWeb ? curWeb.maint : 1500)}/mo
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setSelection({
                                  ...selection,
                                  webAdd: {
                                    ...selection.webAdd,
                                    maint: !selection.webAdd.maint,
                                  },
                                })
                              }
                              className={`min-h-[40px] px-4 rounded-xl text-sm font-semibold cursor-pointer ${
                                selection.webAdd.maint
                                  ? 'bg-[#008060] text-white'
                                  : 'border border-[#1A1A1A] bg-white text-[#1A1A1A]'
                              }`}
                            >
                              {selection.webAdd.maint ? 'Added' : 'Add'}
                            </button>
                          </div>

                          <div className="bg-white border border-[#E3E3E3] rounded-xl p-4 text-sm text-[#5C5F62]">
                            Hosting and domain cost about ₹300–₹5,000 a month, paid by you.
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}

                {/* 7. Apps Steps */}
                {step === 'ap-type' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {APPS.map((a) => {
                      const checked = selection.appType === a.id;
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => setSelection({ ...selection, appType: a.id })}
                          className={`p-4 text-left rounded-xl border transition-all cursor-pointer ${
                            checked
                              ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                              : 'bg-white border-[#E3E3E3] hover:border-gray-400'
                          }`}
                        >
                          <span className="block font-semibold text-base text-[#1A1A1A]">{a.name}</span>
                          <span className="block text-xs text-[#5C5F62] mt-1">{a.need}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {step === 'ap-level' && (
                  <div className="flex flex-col gap-6">
                    {(() => {
                      const curApp = APPS.find((a) => a.id === selection.appType) || APPS[0];
                      const appTiers = getAppTiers(curApp);
                      const curAppTier = appTiers.find((t) => t.id === selection.appTier) || appTiers[1];

                      return (
                        <>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {appTiers.map((t) => {
                              const on = selection.appTier === t.id;
                              return (
                                <div
                                  key={t.id}
                                  className={`rounded-2xl p-5 flex flex-col gap-2.5 ${
                                    on
                                      ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                                      : 'bg-white border border-[#E3E3E3]'
                                  }`}
                                >
                                  <h3 className="m-0 text-lg font-semibold text-[#1A1A1A]">{t.name}</h3>
                                  <p className="m-0 text-xs text-[#5C5F62]">About {t.weeks} weeks</p>
                                  <div>
                                    <span className="text-2xl font-bold tracking-tight text-[#1A1A1A]">
                                      {fmt(t.price)}
                                    </span>
                                    <span className="text-xs text-[#5C5F62]"> one-time</span>
                                  </div>
                                  <ul className="m-0 p-0 pl-4 text-xs text-[#1A1A1A] flex flex-col gap-1 flex-grow">
                                    {t.what.map((w, idx) => (
                                      <li key={idx}>{w}</li>
                                    ))}
                                  </ul>
                                  <button
                                    type="button"
                                    onClick={() => setSelection({ ...selection, appTier: t.id })}
                                    className={`min-h-[44px] rounded-xl font-semibold text-sm cursor-pointer transition-colors ${
                                      on
                                        ? 'bg-[#008060] text-white'
                                        : 'border border-[#1A1A1A] bg-white text-[#1A1A1A] hover:bg-gray-50'
                                    }`}
                                  >
                                    {on ? 'Selected' : 'Choose'}
                                  </button>
                                </div>
                              );
                            })}
                          </div>

                          {/* After launch ongoing support */}
                          <div>
                            <h2 className="m-0 mb-3 text-base font-semibold text-[#1A1A1A]">After launch</h2>
                            <div
                              className={`rounded-xl p-4 flex flex-wrap gap-3 items-center justify-between ${
                                selection.support
                                  ? 'bg-[#F1F8F5] border-2 border-[#008060]'
                                  : 'bg-white border border-[#E3E3E3]'
                              }`}
                            >
                              <div className="flex-1 min-w-[200px]">
                                <h3 className="m-0 text-base font-semibold text-[#1A1A1A]">Ongoing support</h3>
                                <p className="m-0 text-xs text-[#5C5F62]">
                                  Bug fixes, updates, backups and small changes.
                                </p>
                              </div>
                              <div className="text-right">
                                <div className="text-base font-semibold text-[#1A1A1A]">
                                  {fmt(curAppTier.sup)}/mo
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => setSelection({ ...selection, support: !selection.support })}
                                className={`min-h-[40px] px-4 rounded-xl text-sm font-semibold cursor-pointer ${
                                  selection.support
                                    ? 'bg-[#008060] text-white'
                                    : 'border border-[#1A1A1A] bg-white text-[#1A1A1A]'
                                }`}
                              >
                                {selection.support ? 'Added' : 'Add'}
                              </button>
                            </div>
                          </div>

                          <div className="bg-white border border-[#E3E3E3] rounded-xl p-4 text-sm text-[#5C5F62]">
                            Hosting, database and other services cost about {curApp.soft} a month, paid by you.
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}

                {/* 8. Added Screen */}
                {step === 'added' && (
                  <div className="flex flex-col gap-6">
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => setStep('review', null)}
                        className="flex-1 min-w-[200px] min-h-[52px] rounded-xl border-0 bg-[#1A1A1A] text-white font-semibold text-base hover:bg-black cursor-pointer shadow-sm"
                      >
                        Review quote
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep('pick', null)}
                        className="flex-1 min-w-[200px] min-h-[52px] rounded-xl border border-[#1A1A1A] bg-white text-[#1A1A1A] font-semibold text-base hover:bg-gray-50 cursor-pointer"
                      >
                        Add another service
                      </button>
                    </div>

                    {/* Often added next recommendations */}
                    {(() => {
                      const currentAdded = lastAdded || 'shopify';
                      const SUG: Record<ServiceKey, ServiceKey[]> = {
                        shopify: ['meta', 'auto'],
                        meta: ['auto', 'web'],
                        auto: ['meta', 'app'],
                        web: ['meta', 'auto'],
                        app: ['auto', 'meta'],
                      };
                      const suggested = (SUG[currentAdded] || []).filter((x) => !selection.cart[x]);
                      const others = ORDER_SERVICES.filter((x) => !selection.cart[x] && !suggested.includes(x));
                      const pickNext = [...suggested, ...others].slice(0, 2);

                      if (pickNext.length === 0) return null;

                      return (
                        <div className="mt-4">
                          <h2 className="m-0 mb-3 text-base font-semibold text-[#1A1A1A]">Often added next</h2>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {pickNext.map((k) => {
                              const sv = SERVICES[k];
                              return (
                                <div
                                  key={k}
                                  className="bg-white border border-[#E3E3E3] rounded-2xl p-5 flex flex-col gap-2.5"
                                >
                                  <div className="flex justify-between items-center">
                                    <h3 className="m-0 text-base font-semibold text-[#1A1A1A]">{sv.name}</h3>
                                    <span
                                      className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                                        sv.billing === 'Monthly'
                                          ? 'bg-[#FFF1D6] text-[#5E4200]'
                                          : 'bg-[#EAF4FF] text-[#00527C]'
                                      }`}
                                    >
                                      {sv.billing}
                                    </span>
                                  </div>
                                  <p className="m-0 text-xs text-[#5C5F62]">
                                    From {fmt(sv.from)}
                                    {sv.unit}
                                  </p>
                                  <p className="m-0 text-sm text-[#5C5F62] flex-grow">{sv.why}</p>
                                  <button
                                    type="button"
                                    onClick={() => startServiceFlow(k)}
                                    className="min-h-[40px] rounded-xl border border-[#1A1A1A] bg-white text-[#1A1A1A] font-semibold text-sm hover:bg-gray-50 cursor-pointer mt-2"
                                  >
                                    Add {sv.name}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* 9. Review Screen */}
                {step === 'review' && (
                  <div className="flex flex-col gap-5">
                    {/* Groups list */}
                    {serviceGroups.map((g) => (
                      <div
                        key={g.k}
                        className="bg-white border border-[#E3E3E3] rounded-2xl p-5 flex flex-col shadow-sm"
                      >
                        <div className="flex justify-between items-center pb-3">
                          <div className="flex items-center gap-2.5">
                            <h2 className="m-0 text-base font-semibold text-[#1A1A1A]">{g.name}</h2>
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                                g.billing === 'Monthly'
                                  ? 'bg-[#FFF1D6] text-[#5E4200]'
                                  : 'bg-[#EAF4FF] text-[#00527C]'
                              }`}
                            >
                              {g.billing}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startServiceFlow(g.k as ServiceKey)}
                              className="text-sm font-semibold text-[#008060] hover:underline cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const updatedCart = { ...selection.cart };
                                delete updatedCart[g.k as ServiceKey];
                                setSelection({ ...selection, cart: updatedCart });
                              }}
                              className="text-sm text-[#5C5F62] hover:text-red-700 cursor-pointer ml-2"
                            >
                              Remove
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-col divide-y divide-[#E3E3E3]">
                          {g.lines.map((l, idx) => (
                            <div key={idx} className="py-2.5 flex justify-between gap-4">
                              <div>
                                <div className="font-semibold text-sm text-[#1A1A1A]">{l.item}</div>
                                <div className="text-xs text-[#5C5F62]">{l.detail}</div>
                              </div>
                              <div className="font-semibold text-sm text-[#1A1A1A] whitespace-nowrap">
                                {l.quote ? 'To quote' : fmt(l.amount) + (l.billing === 'Monthly' ? '/mo' : '')}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => setStep('pick', null)}
                      className="self-start min-h-[44px] px-4 rounded-xl border border-dashed border-[#8C9196] bg-white text-[#1A1A1A] font-semibold text-sm hover:bg-gray-50 cursor-pointer"
                    >
                      + Add another service
                    </button>

                    {/* GST (team flow only) & Currency controls */}
                    <div className={`grid grid-cols-1 ${isStaff ? 'sm:grid-cols-2' : ''} gap-4 mt-2`}>
                      {/* GST (team flow only) */}
                      {isStaff && (
                        <div className="bg-white border border-[#E3E3E3] rounded-2xl p-5 flex flex-col gap-2.5 shadow-sm">
                          <label htmlFor="team-gst-select" className="m-0 text-base font-semibold text-[#1A1A1A]">
                            GST %
                          </label>
                          <select
                            id="team-gst-select"
                            value={selection.gst}
                            onChange={(e) => setSelection({ ...selection, gst: e.target.value })}
                            className="min-h-[44px] px-3 border border-[#8C9196] rounded-xl bg-white text-sm font-medium text-[#1A1A1A]"
                          >
                            {getGstRates(catalogue).map((rate) => (
                              <option key={rate} value={String(rate)}>
                                {rate === 0 ? 'No GST (0%)' : `${rate}% (${formatGstLabel(rate, client.state)})`}
                              </option>
                            ))}
                          </select>
                          <p className="m-0 text-xs text-[#5C5F62]">
                            {selection.currency !== 'INR'
                              ? 'Quotes billed outside India usually carry no GST (export of services under LUT). Check with your CA.'
                              : Number(selection.gst) > 0
                              ? `${formatGstLabel(Number(selection.gst), client.state)} · Claimable with a GSTIN.`
                              : 'No GST added to this quote.'}
                          </p>
                        </div>
                      )}

                      {/* Currency */}
                      <div className="bg-white border border-[#E3E3E3] rounded-2xl p-5 flex flex-col gap-2.5 shadow-sm">
                        <h2 className="m-0 text-base font-semibold text-[#1A1A1A]">Quote currency</h2>
                        <div
                          role="radiogroup"
                          className="flex gap-1.5 bg-[#F6F6F7] rounded-xl p-1"
                        >
                          {[
                            ['INR', '₹ INR'],
                            ['USD', '$ USD'],
                            ['EUR', '€ EUR'],
                          ].map(([c, label]) => {
                            const on = selection.currency === c;
                            return (
                              <button
                                key={c}
                                type="button"
                                role="radio"
                                aria-checked={on}
                                onClick={() => {
                                  const newCur = c as 'INR' | 'USD' | 'EUR';
                                  const defaultInrGst = String(catalogue.settings?.defaultGst ?? 18);
                                  setSelection({
                                    ...selection,
                                    currency: newCur,
                                    gst: newCur === 'INR' ? (selection.currency === 'INR' ? selection.gst : defaultInrGst) : '0',
                                  });
                                }}
                                className={`flex-1 min-h-[38px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                                  on
                                    ? 'bg-white text-[#1A1A1A] shadow-sm'
                                    : 'bg-transparent text-[#5C5F62] hover:text-[#1A1A1A]'
                                }`}
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>
                        <p className="m-0 text-xs text-[#5C5F62]">
                          {selection.currency === 'INR'
                            ? 'Prices in Indian rupees.'
                            : `1 ${selection.currency} = ₹${
                                selection.currency === 'USD' ? 94.85 : 108.68
                              } (indicative). The live rate is locked when the quote is generated.`}
                        </p>
                      </div>
                    </div>

                    {/* Team Fine-tune price card (replaces old Discount % control) */}
                    {isStaff && (
                      <div className="bg-white border border-[#E3E3E3] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                        <div className="flex-1 min-w-[200px]">
                          <div className="flex items-center gap-2 mb-1">
                            <h2 className="m-0 text-base font-semibold text-[#1A1A1A]">Fine-tune price</h2>
                            {Math.abs(adjustValidation.pct) >= 0.05 && (
                              <span
                                className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                                  adjustValidation.pct > 0
                                    ? 'bg-[#E8F1EE] text-[#0C5A48]'
                                    : adjustValidation.pct < -(catalogue.settings?.freeDiscount ?? 10)
                                    ? 'bg-[#FDECEA] text-[#B42318]'
                                    : 'bg-[#FFF4D6] text-[#9A6700]'
                                }`}
                              >
                                {adjustValidation.pct > 0 ? '+' : '−'}
                                {Math.abs(adjustValidation.pct).toFixed(1)}% vs list
                              </span>
                            )}
                          </div>
                          <p className="m-0 text-xs text-[#5C5F62]">
                            {Math.abs(adjustValidation.pct) < 0.05
                              ? 'Prices currently match the catalogue list price.'
                              : selection.note.trim()
                              ? `Note: ${selection.note}`
                              : 'Agreed prices applied to this quote.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setStep('adjust', null)}
                          className="min-h-[44px] px-4 rounded-xl border border-[#1A1A1A] bg-white text-[#1A1A1A] font-semibold text-sm hover:bg-gray-50 cursor-pointer"
                        >
                          {Math.abs(adjustValidation.pct) >= 0.05 ? 'Edit fine-tune prices' : 'Fine-tune price'}
                        </button>
                      </div>
                    )}

                    {/* How you'll pay */}
                    <div className="bg-white border border-[#E3E3E3] rounded-2xl p-5 flex flex-col gap-3.5 shadow-sm">
                      <h2 className="m-0 text-base font-semibold text-[#1A1A1A]">How you&apos;ll pay</h2>

                      {totals.onceRaw > 0 && (
                        <div>
                          <div className="text-sm font-semibold text-[#1A1A1A] mb-2">
                            One-time projects · {fmt(totals.once)}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-2">
                            {totals.milestones.map((m, idx) => (
                              <div key={idx} className="bg-[#F6F6F7] rounded-xl p-3">
                                <div className="text-xs text-[#5C5F62] truncate">{m.label}</div>
                                <div className="text-base font-bold text-[#1A1A1A] mt-0.5">
                                  {fmt(m.amount)}
                                </div>
                                <div className="text-xs text-[#5C5F62]">{m.percent}%</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {totals.monthlyRaw + totals.setupRaw > 0 && (
                        <div className="text-sm">
                          <div className="font-semibold text-[#1A1A1A]">
                            Monthly plans · {fmt(totals.monthly)}/month
                          </div>
                          <div className="text-xs text-[#5C5F62] mt-0.5">
                            One payment at the start of each month. Setup fees ({fmt(totals.setup)}) are paid once, with the first month.
                          </div>
                        </div>
                      )}

                      <div className="flex justify-between items-baseline border-t border-[#E3E3E3] pt-3">
                        <span className="font-semibold text-[#1A1A1A]">Due to start</span>
                        <span className="text-2xl font-bold tracking-tight text-[#1A1A1A]">
                          {fmt(totals.dueToStart)}
                        </span>
                      </div>
                    </div>

                    {/* Paid by you to others (3rd party) */}
                    {thirdPartyList.length > 0 && (
                      <div className="bg-white border border-[#E3E3E3] rounded-2xl p-5 shadow-sm">
                        <h2 className="m-0 text-base font-semibold text-[#1A1A1A] mb-1">Paid by you to others</h2>
                        <p className="m-0 text-xs text-[#5C5F62] mb-3">
                          Not part of this quote. Estimates per month.
                        </p>
                        <div className="flex flex-col gap-1.5 text-sm">
                          {thirdPartyList.map((p, idx) => (
                            <div key={idx} className="flex justify-between gap-4 py-1">
                              <span className="text-[#1A1A1A]">{p.name}</span>
                              <span className="font-medium text-[#1A1A1A] whitespace-nowrap">{p.amount}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 9b. Team Fine-tune price screen */}
                {step === 'adjust' && isStaff && (
                  <QuoteAdjustScreen
                    items={adjustItems}
                    gst={selection.gst}
                    currency={selection.currency}
                    note={selection.note}
                    clientState={client.state}
                    catalogue={catalogue}
                    onChangeItems={(nextItems) => {
                      const nextOverrides: Record<string, number> = {};
                      const nextLocked: Record<string, boolean> = {};
                      for (const it of nextItems) {
                        if (Math.round(it.price) !== Math.round(it.list)) {
                          nextOverrides[it.key] = Math.round(it.price);
                        }
                        if (it.locked) {
                          nextLocked[it.key] = true;
                        }
                      }
                      setPriceOverrides(nextOverrides);
                      setLockedKeys(nextLocked);
                    }}
                    onChangeGst={(nextGst) => setSelection({ ...selection, gst: nextGst })}
                    onChangeNote={(nextNote) => setSelection({ ...selection, note: nextNote })}
                    onResetAll={() => {
                      setPriceOverrides({});
                      setLockedKeys({});
                      setSelection({ ...selection, note: '' });
                    }}
                    onBack={() => setStep('review', null)}
                    onApply={() => setStep('terms', null)}
                  />
                )}

                {/* 9c. Team Terms screen (after Fine-tune price) */}
                {step === 'terms' && isStaff && (
                  <QuoteTermsScreen
                    total={totals.once + totals.monthly + customStoredItems.reduce((s, x) => s + x.amount, 0)}
                    currency={selection.currency}
                    options={wsOptions}
                    isUpgrade={Boolean(upgradeParent)}
                    selectedPlan={selectedPlan}
                    customMode={customPlanMode}
                    customPayments={customPayments}
                    workingDays={workingDays}
                    extraDays={extraDays}
                    clientRequest={clientRequest}
                    onSelectPlan={(planName, isCustom) => {
                      setSelectedPlan(planName);
                      setCustomPlanMode(isCustom);
                    }}
                    onChangeCustomPayments={setCustomPayments}
                    onChangeWorkingDays={setWorkingDays}
                    onChangeExtraDays={setExtraDays}
                    onChangeClientRequest={setClientRequest}
                    onBack={() => setStep('adjust', null)}
                    onSubmit={handleFinalSubmit}
                    submitting={submitting}
                    submitBlocked={isFallback}
                  />
                )}

                {/* 10. Customer Details Screen */}
                {step === 'details' && (
                  <div className="bg-white border border-[#E3E3E3] rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 shadow-sm">
                    {/* Bot honeypot */}
                    <input
                      type="text"
                      name="hp"
                      value={client.hp || ''}
                      onChange={(e) => setClient({ ...client, hp: e.target.value })}
                      className="hidden"
                      tabIndex={-1}
                      autoComplete="off"
                    />

                    {submitError && (
                      <div className="col-span-full p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
                        {submitError}
                      </div>
                    )}

                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">Full name *</label>
                      <input
                        type="text"
                        required
                        value={client.name}
                        onChange={(e) => setClient({ ...client, name: e.target.value })}
                        className="min-h-[46px] px-3.5 border border-[#8C9196] rounded-xl text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">Business name</label>
                      <input
                        type="text"
                        value={client.business}
                        onChange={(e) => setClient({ ...client, business: e.target.value })}
                        className="min-h-[46px] px-3.5 border border-[#8C9196] rounded-xl text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">Email *</label>
                      <input
                        type="email"
                        required
                        value={client.email}
                        onChange={(e) => setClient({ ...client, email: e.target.value })}
                        placeholder="you@brand.com"
                        className="min-h-[46px] px-3.5 border border-[#8C9196] rounded-xl text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">WhatsApp number *</label>
                      <input
                        type="tel"
                        required
                        value={client.whatsapp}
                        onChange={(e) => setClient({ ...client, whatsapp: e.target.value })}
                        placeholder="+91 "
                        className="min-h-[46px] px-3.5 border border-[#8C9196] rounded-xl text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">Country</label>
                      <select
                        value={client.country}
                        onChange={(e) =>
                          setClient({
                            ...client,
                            country: e.target.value,
                            state: e.target.value === 'India' ? client.state : '',
                          })
                        }
                        className="min-h-[46px] px-3 border border-[#8C9196] rounded-xl bg-white text-sm"
                      >
                        {['India', 'United States', 'United Kingdom', 'Germany', 'UAE', 'Other'].map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    {client.country === 'India' && (
                      <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-[#1A1A1A]">State / UT *</label>
                        <select
                          required
                          value={client.state}
                          onChange={(e) => setClient({ ...client, state: e.target.value })}
                          className="min-h-[46px] px-3 border border-[#8C9196] rounded-xl bg-white text-sm"
                        >
                          <option value="">Select State / UT</option>
                          {INDIAN_STATES_AND_UTS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">Billing address (optional)</label>
                      <input
                        type="text"
                        value={client.address || ''}
                        onChange={(e) => setClient({ ...client, address: e.target.value })}
                        placeholder="Street, locality, city, pincode"
                        className="min-h-[46px] px-3.5 border border-[#8C9196] rounded-xl text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">GSTIN (optional)</label>
                      <input
                        type="text"
                        value={client.gstin}
                        onChange={(e) => setClient({ ...client, gstin: e.target.value })}
                        className="min-h-[46px] px-3.5 border border-[#8C9196] rounded-xl text-sm uppercase"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">When do you want to start?</label>
                      <select
                        value={client.startTiming}
                        onChange={(e) => setClient({ ...client, startTiming: e.target.value })}
                        className="min-h-[46px] px-3 border border-[#8C9196] rounded-xl bg-white text-sm"
                      >
                        {['As soon as possible', 'Within 1 month', 'In 1–3 months', 'Just exploring'].map((w) => (
                          <option key={w} value={w}>
                            {w}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">Website or Instagram (optional)</label>
                      <input
                        type="url"
                        value={client.website}
                        onChange={(e) => setClient({ ...client, website: e.target.value })}
                        placeholder="https://"
                        className="min-h-[46px] px-3.5 border border-[#8C9196] rounded-xl text-sm"
                      />
                    </div>
                    <div className="col-span-full flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-[#1A1A1A]">Anything we should know? (optional)</label>
                      <textarea
                        rows={3}
                        value={client.notes}
                        onChange={(e) => setClient({ ...client, notes: e.target.value })}
                        className="p-3 border border-[#8C9196] rounded-xl text-sm"
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* Right Column: Desktop Sticky Summary (hidden on Fine-tune step which has its own Final Price card) */}
              {step !== 'adjust' && (
                <QuoteSummaryDesktop
                  isStaff={isStaff}
                  cartCount={cartCount}
                  groups={serviceGroups}
                  totals={totals}
                  currency={selection.currency}
                  firstMilestonePct={catalogue.settings?.milestones?.[0]}
                  clientState={client.state}
                  nextLabel={nextLabel}
                  nextDisabled={nextDisabled}
                  blockMsg={blockMsg}
                  canBack={canBack}
                  backLabel={backLabel}
                  onNext={onNext}
                  onBack={onBack}
                />
              )}
            </div>
          )}

          {/* ================= 11. DONE SCREEN ================= */}
          {step === 'done' && quoteResult && (
            <div className="max-w-[680px] mx-auto bg-white border border-[#E3E3E3] rounded-3xl p-7 sm:p-9 flex flex-col gap-5 shadow-sm">
              <div>
                <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-[#CDFEE1] text-[#0C5132]">
                  Quote sent
                </span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1A1A1A] m-0 mb-2">
                  {isStaff ? 'Quote sent to client' : 'Your quote is ready'}
                </h1>
                <p className="m-0 text-sm sm:text-base text-[#5C5F62]">
                  {isStaff
                    ? `Emailed and sent on WhatsApp to ${client.name || 'client'}. Saved to the quotes sheet.`
                    : "We've emailed it to you and sent it on WhatsApp."}
                </p>
              </div>

              <div className="bg-[#F6F6F7] rounded-2xl p-5 grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-[#5C5F62]">Quote number</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-bold text-base text-[#1A1A1A]">{quoteResult.quoteNo}</span>
                    {quoteResult.quoteNo.startsWith('TEST') && (
                      <span className="inline-flex px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300">
                        TEST
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#5C5F62]">Valid until</div>
                  <div className="font-bold text-base text-[#1A1A1A] mt-0.5">{quoteResult.validUntil}</div>
                </div>
                <div>
                  <div className="text-xs text-[#5C5F62]">One-time</div>
                  <div className="font-bold text-lg text-[#1A1A1A] mt-0.5">{fmt(totals.once)}</div>
                </div>
                <div>
                  <div className="text-xs text-[#5C5F62]">Monthly</div>
                  <div className="font-bold text-lg text-[#1A1A1A] mt-0.5">{fmt(totals.monthly)}</div>
                </div>
                <div className="col-span-full border-t border-[#E3E3E3] pt-3">
                  <div className="text-xs text-[#5C5F62]">Due to start</div>
                  <div className="font-bold text-2xl tracking-tight text-[#1A1A1A] mt-0.5">
                    {fmt(totals.dueToStart)}
                  </div>
                </div>
                {isStaff && selection.discount > 0 && (
                  <div className="col-span-full text-xs text-[#5C5F62]">
                    Discount: <strong className="text-[#1A1A1A]">{selection.discount}%</strong> (
                    {selection.note || 'No note'})
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={`https://wa.me/918796279223?text=${encodeURIComponent(
                    `Hi adspeek, I received Quote #${quoteResult.quoteNo} and would like to proceed!`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[200px] min-h-[48px] rounded-xl bg-[#008060] text-white font-semibold text-sm hover:bg-[#006e52] transition-colors flex items-center justify-center cursor-pointer shadow-sm text-center"
                >
                  {isStaff ? 'Create invoice' : 'Accept & pay to start'}
                </a>
                <button
                  type="button"
                  disabled
                  className="flex-1 min-w-[200px] min-h-[48px] rounded-xl border border-[#1A1A1A] bg-white text-[#1A1A1A] font-semibold text-sm opacity-60 cursor-not-allowed"
                >
                  Download quote (PDF) · coming soon
                </button>
              </div>

              <div className="flex gap-4 flex-wrap text-sm pt-2">
                <button
                  type="button"
                  onClick={() => setStep('review')}
                  className="border-0 bg-transparent text-[#008060] font-semibold hover:underline cursor-pointer p-0"
                >
                  Edit quote
                </button>
                {isStaff && (
                  <button
                    type="button"
                    onClick={handleNewQuote}
                    className="border-0 bg-transparent text-[#008060] font-semibold hover:underline cursor-pointer p-0 ml-4"
                  >
                    Start a new quote
                  </button>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Fixed Bar (hidden on Fine-tune step which has its own bottom bar) */}
      {isWork && step !== 'adjust' && (
        <QuoteMobileBottomBar
          cartCount={cartCount}
          dueToStart={totals.dueToStart}
          currency={selection.currency}
          nextLabel={nextLabel}
          nextDisabled={nextDisabled}
          blockMsg={blockMsg}
          canBack={canBack}
          onNext={onNext}
          onBack={onBack}
        />
      )}
    </div>
  );
};
