import { CatalogueData, CatalogueItem, FALLBACK_CATALOGUE } from './catalogue-types';
import {
  APP_DISPLAY_META,
  AUTO_DISPLAY_META,
  catalogueById,
  DEFAULT_PLAN_INCLUDES,
  DESIGN_ID_MAP,
  extractAfterDot,
  META_GOAL_DISPLAY,
  PLAN_ID_MAP,
  REVERSE_TOOL_ID_MAP,
  SHOPIFY_QTY_IDS,
  SX_ID_MAP,
  TOOL_ID_MAP,
  TOOL_THIRD_PARTY_META,
  WEB_DISPLAY_META,
} from './catalogue-map';

// ================= CURRENCY & SETTINGS =================
export const RATES = {
  INR: FALLBACK_CATALOGUE.settings.fx.INR,
  USD: FALLBACK_CATALOGUE.settings.fx.USD,
  EUR: FALLBACK_CATALOGUE.settings.fx.EUR,
} as const;

export type Currency = 'INR' | 'USD' | 'EUR';

export const BATCH_SIZE = 25;

export function getFreeDiscount(catalogue: CatalogueData = FALLBACK_CATALOGUE): number {
  return catalogue.settings?.freeDiscount ?? 10;
}

export function getGstRates(catalogue: CatalogueData = FALLBACK_CATALOGUE): number[] {
  return catalogue.settings?.gstRates?.length ? catalogue.settings.gstRates : [0, 5, 12, 18];
}

export function formatGstLabel(rate: number, state?: string): string {
  if (!rate || rate <= 0) return 'No GST';
  if ((state || '').trim().toLowerCase() === 'haryana') {
    const half = rate / 2;
    return `CGST ${half}% + SGST ${half}%`;
  }
  return `IGST ${rate}%`;
}

export function getMilestones(catalogue: CatalogueData = FALLBACK_CATALOGUE) {
  const plans = catalogue.settings?.paymentPlans;
  const normalName = catalogue.settings?.normalPlan;
  if (plans && plans.length > 0) {
    const chosen =
      (normalName && plans.find((p) => p.name.toLowerCase() === normalName.toLowerCase())) ||
      plans[0];
    if (chosen && chosen.payments.length > 0) {
      return chosen.payments.map((r) => ({
        label: r.payment,
        percent: r.share,
        amount: r.amount,
        when: r.when,
        waits: r.waits,
      }));
    }
  }
  const m = catalogue.settings?.milestones ?? [10, 30, 60];
  return [
    { label: 'To book', percent: m[0], amount: 0, when: 'On signing', waits: 'Yes' as const },
    { label: 'At scope / design sign-off', percent: m[1], amount: 0, when: 'Design approved', waits: 'Yes' as const },
    { label: 'Before launch', percent: m[2], amount: 0, when: 'Before transfer', waits: 'Yes' as const },
  ];
}

export function formatDueToStartHint(firstPercent?: number | null): string {
  if (typeof firstPercent === 'number' && Number.isFinite(firstPercent) && firstPercent > 0) {
    return `${firstPercent}% of one-time + first month + setup`;
  }
  return 'Advance + first month + setup';
}

export const MILESTONES = getMilestones(FALLBACK_CATALOGUE);
export const FREE_DISC = getFreeDiscount(FALLBACK_CATALOGUE);

export function formatINR(n: number): string {
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

export function formatCurrency(
  n: number,
  cur: Currency = 'INR',
  catalogue: CatalogueData = FALLBACK_CATALOGUE
): string {
  if (cur === 'INR') return formatINR(n);
  const fx = catalogue.settings?.fx ?? RATES;
  const rate = fx[cur] || RATES[cur];
  const symbol = cur === 'USD' ? '$' : '€';
  return symbol + Math.round(n / rate).toLocaleString('en-US');
}

// ================= SHOPIFY DATA (CATALOGUE-DRIVEN) =================
export interface DesignOption {
  id: 'theme' | 'premium' | 'custom';
  itemId: string;
  name: string;
  why: string;
  fee: number;
}

export function getShopifyDesigns(catalogue: CatalogueData = FALLBACK_CATALOGUE): DesignOption[] {
  const byId = catalogueById(catalogue);
  const order: Array<'theme' | 'premium' | 'custom'> = ['theme', 'premium', 'custom'];
  const list: DesignOption[] = [];
  for (const id of order) {
    const itemId = DESIGN_ID_MAP[id];
    const row = byId[itemId];
    if (row) {
      list.push({
        id,
        itemId,
        name: row.name,
        why: row.description,
        fee: row.price,
      });
    }
  }
  return list;
}

export interface ToolOption {
  id: string; // key used in selection.tools (legacy key if mapped, else catalogue id)
  itemId: string; // catalogue item id
  name: string;
  cat: string;
  why: string;
  fee: number;
  unit: string;
  min: number;
  typ: number;
}

export function getShopifyTools(catalogue: CatalogueData = FALLBACK_CATALOGUE): ToolOption[] {
  const rows = catalogue.items
    .filter((it) => it.service === 'Shopify store' && it.id.startsWith('sh-tool-'))
    .sort((a, b) => a.sort - b.sort);

  return rows.map((row) => {
    const legacyKey = REVERSE_TOOL_ID_MAP[row.id] || row.id;
    const tp = TOOL_THIRD_PARTY_META[row.id] || { cat: 'More tools', min: 0, typ: 0 };
    return {
      id: legacyKey,
      itemId: row.id,
      name: row.name,
      cat: tp.cat,
      why: row.description,
      fee: row.price,
      unit: row.unit,
      min: tp.min,
      typ: tp.typ,
    };
  });
}

export interface PlanOption {
  id: 'launch' | 'growth' | 'scale';
  itemId: string;
  name: string;
  band: string;
  goal: string;
  design: 'theme' | 'premium' | 'custom';
  batches: number;
  collections: number;
  includesIds: string[]; // catalogue Item IDs included in plan
  tools: string[]; // legacy/tool keys included in plan
  price: number;
  description: string;
}

const PLAN_META: Record<'launch' | 'growth' | 'scale', { band: string; goal: string }> = {
  launch: { band: '₹0–₹1 lakh', goal: 'Launch and win first customers' },
  growth: { band: '₹1–₹5 lakh', goal: 'Convert more and recover carts' },
  scale: { band: '₹5–₹20 lakh', goal: 'Repeat purchases and smooth operations' },
};

export function getShopifyPlans(catalogue: CatalogueData = FALLBACK_CATALOGUE): PlanOption[] {
  const byId = catalogueById(catalogue);
  const order: Array<'launch' | 'growth' | 'scale'> = ['launch', 'growth', 'scale'];
  const list: PlanOption[] = [];

  for (const id of order) {
    const itemId = PLAN_ID_MAP[id];
    const row = byId[itemId];
    if (!row) continue;

    const defaults = DEFAULT_PLAN_INCLUDES[id];
    const includesIds = row.includes && row.includes.length > 0 ? row.includes : defaults.tools;
    const toolKeys = includesIds.map((cid) => REVERSE_TOOL_ID_MAP[cid] || cid);

    list.push({
      id,
      itemId,
      name: row.name.replace(/\s+plan$/i, ''),
      band: PLAN_META[id].band,
      goal: PLAN_META[id].goal,
      design: defaults.design,
      batches: defaults.batches,
      collections: defaults.collections,
      includesIds,
      tools: toolKeys,
      price: row.price,
      description: row.description,
    });
  }
  return list;
}

export interface ExtraServiceOption {
  id: string;
  itemId: string;
  name: string;
  why: string;
  fee: number;
  unit: string;
}

export function getShopifyExtras(catalogue: CatalogueData = FALLBACK_CATALOGUE): ExtraServiceOption[] {
  const byId = catalogueById(catalogue);
  const list: ExtraServiceOption[] = [];
  const seen = new Set<string>();

  // Legacy SX keys that exist in catalogue
  for (const [key, itemId] of Object.entries(SX_ID_MAP)) {
    const row = byId[itemId];
    if (row) {
      seen.add(itemId);
      list.push({
        id: key,
        itemId,
        name: row.name,
        why: row.description,
        fee: row.price,
        unit: row.unit,
      });
    }
  }

  // Unmapped sh-* rows (not design, not plan, not qty, not sh-tool-*)
  const reserved = new Set<string>([
    ...Object.values(DESIGN_ID_MAP),
    ...Object.values(PLAN_ID_MAP),
    ...Object.values(SHOPIFY_QTY_IDS),
  ]);

  const unmapped = catalogue.items
    .filter(
      (it) =>
        it.service === 'Shopify store' &&
        !it.id.startsWith('sh-tool-') &&
        !reserved.has(it.id) &&
        !seen.has(it.id)
    )
    .sort((a, b) => a.sort - b.sort);

  for (const row of unmapped) {
    list.push({
      id: row.id,
      itemId: row.id,
      name: row.name,
      why: row.description,
      fee: row.price,
      unit: row.unit,
    });
  }

  return list;
}

export function getShopifyQtyRates(catalogue: CatalogueData = FALLBACK_CATALOGUE) {
  const byId = catalogueById(catalogue);
  const prod = byId[SHOPIFY_QTY_IDS.batches];
  const coll = byId[SHOPIFY_QTY_IDS.collections];
  const inst = byId[SHOPIFY_QTY_IDS.installs];
  return {
    batch: prod ? { itemId: prod.id, name: prod.name, description: prod.description, price: prod.price } : null,
    collection: coll ? { itemId: coll.id, name: coll.name, description: coll.description, price: coll.price } : null,
    install: inst ? { itemId: inst.id, name: inst.name, description: inst.description, price: inst.price } : null,
  };
}

// ================= META ADS DATA (CATALOGUE-DRIVEN) =================
export interface MetaTier {
  id: 'starter' | 'growth' | 'scale';
  itemId: string;
  name: string;
  band: string;
  fee: number;
  what: string[];
}

export interface MetaCreative {
  id: 'none' | 'lite' | 'standard' | 'pro';
  itemId: string;
  name: string;
  what: string;
  fee: number;
}

export interface MetaGoal {
  id: string;
  name: string;
  kpi: string;
  setupItemId: string;
  setup: number;
  setupName: string;
  setupDesc: string;
  tiers: MetaTier[];
  creatives: MetaCreative[];
}

const TIER_BANDS: Record<'starter' | 'growth' | 'scale', { name: string; band: string; what: string[] }> = {
  starter: { name: 'Starter', band: 'up to ₹50,000', what: ['1–2 campaigns', 'Weekly optimisation', 'Monthly report'] },
  growth: { name: 'Growth', band: '₹50,000–₹1.5 lakh', what: ['Up to 4 campaigns', 'A/B tests and retargeting', 'Fortnightly report'] },
  scale: { name: 'Scale', band: '₹1.5–₹3 lakh', what: ['Full-funnel campaigns', 'Weekly review call', 'CRM feedback loop'] },
};

const CREATIVE_META: Record<'lite' | 'standard' | 'pro', { name: string; what: string }> = {
  lite: { name: 'Lite', what: '4 static ads a month' },
  standard: { name: 'Standard', what: '8 static ads + 2 short videos a month' },
  pro: { name: 'Pro', what: '12 static ads + 4 short videos a month' },
};

export function getMetaGoals(catalogue: CatalogueData = FALLBACK_CATALOGUE): MetaGoal[] {
  const metaRows = catalogue.items
    .filter((it) => it.service === 'Meta Ads')
    .sort((a, b) => a.sort - b.sort);

  const grouped: Record<string, Record<string, CatalogueItem>> = {};
  const goalOrder: string[] = [];

  for (const row of metaRows) {
    const match = /^m-([a-z0-9]+)-(setup|starter|growth|scale|cr-lite|cr-std|cr-pro)$/.exec(row.id);
    if (!match) continue;
    const [, goalId, suffix] = match;
    if (!grouped[goalId]) {
      grouped[goalId] = {};
      goalOrder.push(goalId);
    }
    grouped[goalId][suffix] = row;
  }

  const goals: MetaGoal[] = [];
  for (const goalId of goalOrder) {
    const map = grouped[goalId];
    const setupRow = map.setup;
    const anyRow = setupRow || map.starter || map.growth || map.scale;
    if (!anyRow) continue;

    const display = META_GOAL_DISPLAY[goalId];
    const name = display ? display.name : extractAfterDot(anyRow.name);
    const kpi = display ? display.kpi : 'campaign results';

    const tiers: MetaTier[] = [];
    for (const tId of ['starter', 'growth', 'scale'] as const) {
      const r = map[tId];
      if (r) {
        tiers.push({
          id: tId,
          itemId: r.id,
          name: TIER_BANDS[tId].name,
          band: TIER_BANDS[tId].band,
          fee: r.price,
          what: TIER_BANDS[tId].what,
        });
      }
    }

    const creatives: MetaCreative[] = [
      { id: 'none', itemId: '', name: 'Own creatives', what: 'You supply the ad designs', fee: 0 },
    ];
    for (const [suffix, cId] of [
      ['cr-lite', 'lite'],
      ['cr-std', 'standard'],
      ['cr-pro', 'pro'],
    ] as const) {
      const r = map[suffix];
      if (r) {
        creatives.push({
          id: cId,
          itemId: r.id,
          name: CREATIVE_META[cId].name,
          what: r.description || CREATIVE_META[cId].what,
          fee: r.price,
        });
      }
    }

    if (tiers.length === 0) continue;

    goals.push({
      id: goalId,
      name,
      kpi,
      setupItemId: setupRow ? setupRow.id : '',
      setup: setupRow ? setupRow.price : 0,
      setupName: setupRow ? setupRow.name : `Meta Ads setup · ${name}`,
      setupDesc: setupRow ? setupRow.description : 'Account, pixel, events, campaigns',
      tiers,
      creatives,
    });
  }

  return goals;
}

export function getTiers(goal: MetaGoal): MetaTier[] {
  return goal.tiers;
}

export function getCreatives(goal: MetaGoal): MetaCreative[] {
  return goal.creatives;
}

// ================= AUTOMATIONS DATA (CATALOGUE-DRIVEN) =================
export interface AutomationOption {
  id: string; // e.g., 'leadcrm' or 'a-newthing'
  itemId: string; // 'a-leadcrm'
  monItemId: string; // 'a-leadcrm-mon'
  name: string;
  cat: string;
  why: string;
  fee: number;
  mon: number;
  level: string;
  soft: string;
}

export function getAutoOptions(catalogue: CatalogueData = FALLBACK_CATALOGUE): AutomationOption[] {
  const byId = catalogueById(catalogue);
  const setupRows = catalogue.items
    .filter(
      (it) =>
        it.service === 'Automations' &&
        it.id.startsWith('a-') &&
        !it.id.startsWith('a-b-') &&
        !it.id.endsWith('-mon')
    )
    .sort((a, b) => a.sort - b.sort);

  return setupRows.map((row) => {
    const key = row.id.slice(2); // strip 'a-'
    const monRow = byId[`${row.id}-mon`];
    const meta = AUTO_DISPLAY_META[row.id] || { cat: 'Operations', level: 'Medium', soft: 'varies by usage' };
    return {
      id: key,
      itemId: row.id,
      monItemId: monRow ? monRow.id : '',
      name: row.name,
      cat: meta.cat,
      why: row.description,
      fee: row.price,
      mon: monRow ? monRow.price : 0,
      level: meta.level,
      soft: meta.soft,
    };
  });
}

export interface AutomationBundle {
  id: string; // e.g., 'lead'
  itemId: string; // 'a-b-lead'
  name: string;
  who: string;
  items: string[]; // automation option keys (without 'a-')
  includesIds: string[]; // raw catalogue IDs
  price: number;
}

export function getAutoBundles(catalogue: CatalogueData = FALLBACK_CATALOGUE): AutomationBundle[] {
  const bundleRows = catalogue.items
    .filter((it) => it.service === 'Automations' && it.id.startsWith('a-b-'))
    .sort((a, b) => a.sort - b.sort);

  return bundleRows.map((row) => {
    const key = row.id.slice(4); // strip 'a-b-'
    const includesIds = row.includes || [];
    const items = includesIds.map((id) => (id.startsWith('a-') ? id.slice(2) : id));
    return {
      id: key,
      itemId: row.id,
      name: row.name.replace(/\s+bundle$/i, ''),
      who: row.description,
      items,
      includesIds,
      price: row.price,
    };
  });
}

// ================= WEBSITES DATA (CATALOGUE-DRIVEN) =================
export interface WebsiteOption {
  id: string; // 'landing' | 'business' | 'corporate' | etc.
  itemId: string;
  careItemId: string;
  name: string;
  goal: string;
  price: number;
  pages: string;
  time: string;
  maint: number;
  extra: boolean;
}

export function getWebOptions(catalogue: CatalogueData = FALLBACK_CATALOGUE): WebsiteOption[] {
  const byId = catalogueById(catalogue);
  const webRows = catalogue.items
    .filter(
      (it) =>
        it.service === 'Website' &&
        it.id.startsWith('w-') &&
        !it.id.endsWith('-care') &&
        it.id !== 'w-page' &&
        it.id !== 'w-tracking'
    )
    .sort((a, b) => a.sort - b.sort);

  return webRows.map((row) => {
    const key = row.id.slice(2);
    const careRow = byId[`${row.id}-care`];
    const meta = WEB_DISPLAY_META[row.id] || {
      goal: row.description,
      pages: row.description,
      time: '1–3 weeks',
      extra: true,
    };
    return {
      id: key,
      itemId: row.id,
      careItemId: careRow ? careRow.id : '',
      name: row.name,
      goal: meta.goal,
      price: row.price,
      pages: meta.pages,
      time: meta.time,
      maint: careRow ? careRow.price : 0,
      extra: meta.extra,
    };
  });
}

export function getWebAddons(catalogue: CatalogueData = FALLBACK_CATALOGUE) {
  const byId = catalogueById(catalogue);
  const page = byId['w-page'];
  const tracking = byId['w-tracking'];
  return {
    page: page ? { itemId: page.id, name: page.name, description: page.description, price: page.price } : null,
    tracking: tracking ? { itemId: tracking.id, name: tracking.name, description: tracking.description, price: tracking.price } : null,
  };
}

// ================= APPS DATA (CATALOGUE-DRIVEN) =================
export interface AppTierOption {
  id: 'essential' | 'standard' | 'advanced';
  itemId: string;
  supItemId: string;
  name: string;
  price: number;
  weeks: string;
  sup: number;
  what: string[];
}

export interface AppOption {
  id: string;
  name: string;
  need: string;
  lo: number;
  hi: number;
  w: [number, number];
  sup: [number, number];
  soft: string;
  tiers: AppTierOption[];
}

export function getAppOptions(catalogue: CatalogueData = FALLBACK_CATALOGUE): AppOption[] {
  const byId = catalogueById(catalogue);
  const appRows = catalogue.items
    .filter((it) => it.service === 'Web & mobile apps')
    .sort((a, b) => a.sort - b.sort);

  const grouped: Record<string, Record<string, CatalogueItem>> = {};
  const appOrder: string[] = [];

  for (const row of appRows) {
    const match = /^ap-([a-z0-9]+)-(essential|standard|advanced)$/.exec(row.id);
    if (!match) continue;
    const [, appId, tierId] = match;
    if (!grouped[appId]) {
      grouped[appId] = {};
      appOrder.push(appId);
    }
    grouped[appId][tierId] = row;
  }

  const list: AppOption[] = [];
  for (const appId of appOrder) {
    const map = grouped[appId];
    const meta = APP_DISPLAY_META[appId] || { w: [4, 12] as [number, number], soft: 'varies by usage' };
    const wm = Math.round((meta.w[0] + meta.w[1]) / 2);

    const tiers: AppTierOption[] = [];
    const tierDefs: Array<{ id: 'essential' | 'standard' | 'advanced'; name: string; weeks: string; what: string[] }> = [
      { id: 'essential', name: 'Essential', weeks: `${meta.w[0]}–${wm}`, what: ['Core workflow', 'One user type', 'Basic admin and analytics'] },
      { id: 'standard', name: 'Standard', weeks: `${wm}–${meta.w[1]}`, what: ['Everything in Essential', 'User roles and notifications', 'Payments or 2 integrations, reports'] },
      { id: 'advanced', name: 'Advanced', weeks: `${meta.w[1]}+`, what: ['Everything in Standard', 'More integrations and audit logs', 'Security and performance hardening'] },
    ];

    for (const td of tierDefs) {
      const r = map[td.id];
      if (!r) continue;
      const supRow = byId[`${r.id}-sup`];
      tiers.push({
        id: td.id,
        itemId: r.id,
        supItemId: supRow ? supRow.id : '',
        name: td.name,
        price: r.price,
        weeks: td.weeks,
        sup: supRow ? supRow.price : 0,
        what: td.what,
      });
    }

    if (tiers.length === 0) continue;
    const firstRow = map.essential || map.standard || map.advanced;
    const baseName = firstRow.name.split('·')[0].trim();

    list.push({
      id: appId,
      name: baseName,
      need: firstRow.description || 'Custom software scoped for your workflow',
      lo: tiers[0].price,
      hi: tiers[tiers.length - 1].price,
      w: meta.w,
      sup: [tiers[0].sup, tiers[tiers.length - 1].sup],
      soft: meta.soft,
      tiers,
    });
  }

  return list;
}

export function getAppTiers(app: AppOption): AppTierOption[] {
  return app.tiers;
}

// ================= MORE ADD-ONS (UNMATCHED ACTIVE ROWS) =================
export function getMoreAddons(serviceKey: ServiceKey, catalogue: CatalogueData = FALLBACK_CATALOGUE): CatalogueItem[] {
  const svcName = SERVICES[serviceKey].name;
  return catalogue.items
    .filter((it) => {
      if (it.service !== svcName) return false;
      if (serviceKey === 'shopify') {
        // Shopify unmatched rows already go into Tools/Extras
        return false;
      }
      if (serviceKey === 'meta') {
        return !/^m-[a-z0-9]+-(setup|starter|growth|scale|cr-lite|cr-std|cr-pro)$/.test(it.id);
      }
      if (serviceKey === 'auto') {
        return !it.id.startsWith('a-');
      }
      if (serviceKey === 'web') {
        return !it.id.startsWith('w-');
      }
      if (serviceKey === 'app') {
        return !/^ap-[a-z0-9]+-(essential|standard|advanced)(-sup)?$/.test(it.id);
      }
      return true;
    })
    .sort((a, b) => a.sort - b.sort);
}

// ================= SERVICES META =================
export type ServiceKey = 'shopify' | 'meta' | 'auto' | 'web' | 'app';

export interface ServiceMeta {
  name: string;
  billing: 'One-time' | 'Monthly';
  why: string;
  from: number;
  unit: string;
  steps: [string, string][];
}

export const SERVICES: Record<ServiceKey, ServiceMeta> = {
  shopify: {
    name: 'Shopify store',
    billing: 'One-time',
    why: 'Store design, products, collections and tools. Plans save 15%.',
    from: getShopifyPlans(FALLBACK_CATALOGUE)[0]?.price ?? 19338,
    unit: '',
    steps: [['sh-plan', 'Plan'], ['sh-store', 'Store'], ['sh-tools', 'Tools'], ['sh-extras', 'Extras']],
  },
  meta: {
    name: 'Meta Ads',
    billing: 'Monthly',
    why: 'Facebook and Instagram ads for sales, leads, chats, installs or awareness.',
    from: 7000,
    unit: '/month',
    steps: [['m-goal', 'Goal'], ['m-plan', 'Plan'], ['m-creative', 'Creatives']],
  },
  auto: {
    name: 'Automations',
    billing: 'One-time',
    why: 'Leads to CRM, WhatsApp updates, invoices, reports and AI document processing.',
    from: 3000,
    unit: '',
    steps: [['a-bundles', 'Bundles'], ['a-single', 'Single automations']],
  },
  web: {
    name: 'Website',
    billing: 'One-time',
    why: 'Landing pages, business websites and corporate sites with CMS.',
    from: 12000,
    unit: '',
    steps: [['w-type', 'Website'], ['w-custom', 'Customise']],
  },
  app: {
    name: 'Web & mobile apps',
    billing: 'One-time',
    why: 'MVPs, portals, booking apps, internal tools, SaaS and marketplaces.',
    from: 50000,
    unit: '',
    steps: [['ap-type', 'App type'], ['ap-level', 'Build level']],
  },
};

export function getServicesMeta(catalogue: CatalogueData = FALLBACK_CATALOGUE): Record<ServiceKey, ServiceMeta> {
  const plans = getShopifyPlans(catalogue);
  const designs = getShopifyDesigns(catalogue);
  const shopifyMin = Math.min(
    ...[...plans.map((p) => p.price), ...designs.map((d) => d.fee)].filter((n) => n > 0),
    SERVICES.shopify.from
  );

  const metaGoals = getMetaGoals(catalogue);
  const metaPrices = metaGoals.flatMap((g) => g.tiers.map((t) => t.fee)).filter((n) => n > 0);
  const metaMin = metaPrices.length ? Math.min(...metaPrices) : SERVICES.meta.from;

  const autoOpts = getAutoOptions(catalogue);
  const autoMin = autoOpts.length ? Math.min(...autoOpts.map((a) => a.fee).filter((n) => n > 0)) : SERVICES.auto.from;

  const webOpts = getWebOptions(catalogue);
  const webMin = webOpts.length ? Math.min(...webOpts.map((w) => w.price).filter((n) => n > 0)) : SERVICES.web.from;

  const appOpts = getAppOptions(catalogue);
  const appMin = appOpts.length ? Math.min(...appOpts.map((a) => a.lo).filter((n) => n > 0)) : SERVICES.app.from;

  return {
    shopify: { ...SERVICES.shopify, from: shopifyMin },
    meta: { ...SERVICES.meta, from: metaMin },
    auto: { ...SERVICES.auto, from: autoMin },
    web: { ...SERVICES.web, from: webMin },
    app: { ...SERVICES.app, from: appMin },
  };
}

export const ORDER_SERVICES: ServiceKey[] = ['shopify', 'meta', 'auto', 'web', 'app'];

// Legacy snapshot exports for backwards compatibility in tests/imports
export const PLANS = getShopifyPlans(FALLBACK_CATALOGUE);
export const BUNDLES = getAutoBundles(FALLBACK_CATALOGUE);
export const TOOLS = getShopifyTools(FALLBACK_CATALOGUE);
export const DESIGNS = getShopifyDesigns(FALLBACK_CATALOGUE);
export const GOALS = getMetaGoals(FALLBACK_CATALOGUE);
export const AUTOS = getAutoOptions(FALLBACK_CATALOGUE);
export const WEBS = getWebOptions(FALLBACK_CATALOGUE);
export const APPS = getAppOptions(FALLBACK_CATALOGUE);
export const SX = getShopifyExtras(FALLBACK_CATALOGUE);

// ================= SELECTION TYPE =================
export interface Selection {
  cart: Partial<Record<ServiceKey, boolean>>;
  // Shopify
  plan: 'launch' | 'growth' | 'scale' | null;
  design: 'theme' | 'premium' | 'custom' | null;
  batches: number;
  collections: number;
  tools: Record<string, boolean>;
  installs: number;
  sx: Record<string, boolean>;
  startPoint: 'new' | 'redesign' | 'migrate';
  enterprise: boolean;
  // Meta Ads
  goal: string;
  tier: 'starter' | 'growth' | 'scale';
  creative: 'none' | 'lite' | 'standard' | 'pro';
  // Automations
  bundles: Record<string, boolean>;
  autos: Record<string, boolean>;
  monitor: boolean;
  // Website
  web: string | null;
  extraPages: number;
  webAdd: {
    tracking?: boolean;
    maint?: boolean;
  };
  // Apps
  appType: string;
  appTier: 'essential' | 'standard' | 'advanced';
  support: boolean;
  // Dynamic add-ons / extra item quantities (keyed by catalogue itemId)
  addons?: Record<string, number>;
  // Global / Financial
  gst: string;
  currency: Currency;
  discount: number;
  note: string;
}

export const DEFAULT_SELECTION: Selection = {
  cart: {},
  plan: null,
  design: null,
  batches: 1,
  collections: 1,
  tools: {},
  installs: 0,
  sx: {},
  startPoint: 'new',
  enterprise: false,
  goal: 'leads',
  tier: 'starter',
  creative: 'none',
  bundles: {},
  autos: {},
  monitor: false,
  web: null,
  extraPages: 0,
  webAdd: {},
  appType: 'mvp',
  appTier: 'standard',
  support: false,
  addons: {},
  gst: '18',
  currency: 'INR',
  discount: 0,
  note: '',
};

// ================= LINE ITEMS GENERATION =================
export interface QuoteLine {
  itemId: string;
  service: string;
  serviceKey: ServiceKey;
  item: string;
  detail: string;
  billing: 'One-time' | 'Monthly' | 'Setup';
  quantity: number;
  listAmount: number;
  amount: number;
  quote?: boolean;
}

export function linesForService(
  k: ServiceKey,
  s: Selection,
  catalogue: CatalogueData = FALLBACK_CATALOGUE
): QuoteLine[] {
  const L: QuoteLine[] = [];
  const serviceName = SERVICES[k].name;

  const add = (
    itemId: string,
    item: string,
    detail: string,
    amount: number,
    billing: 'One-time' | 'Monthly' | 'Setup',
    quantity = 1,
    quote?: boolean
  ) => {
    L.push({
      itemId,
      service: serviceName,
      serviceKey: k,
      item,
      detail,
      billing,
      quantity,
      listAmount: amount,
      amount,
      quote: !!quote,
    });
  };

  if (k === 'shopify') {
    const plans = getShopifyPlans(catalogue);
    const designs = getShopifyDesigns(catalogue);
    const tools = getShopifyTools(catalogue);
    const extras = getShopifyExtras(catalogue);
    const qtyRates = getShopifyQtyRates(catalogue);

    const plan = plans.find((p) => p.id === s.plan) || null;
    const inPlan = (tool: ToolOption) =>
      !!plan && (plan.includesIds.includes(tool.itemId) || plan.tools.includes(tool.id));

    const bMin = plan ? plan.batches : 0;
    const cMin = plan ? plan.collections : 0;
    const eb = Math.max(0, s.batches - bMin);
    const ec = Math.max(0, s.collections - cMin);

    if (s.enterprise) {
      add('sh-enterprise', 'Enterprise Shopify', 'Call requested · quoted separately', 0, 'One-time', 1, true);
    }
    if (plan) {
      add(
        plan.itemId,
        plan.name + ' plan',
        plan.description,
        plan.price,
        'One-time',
        1
      );
    }
    if (!plan && s.design) {
      const d = designs.find((x) => x.id === s.design);
      if (d) {
        add(d.itemId, d.name, d.why || 'Store design', d.fee, 'One-time', 1);
      }
    }
    if (eb && qtyRates.batch) {
      add(
        qtyRates.batch.itemId,
        (plan ? 'Extra products' : 'Products') + ' (' + eb * BATCH_SIZE + ')',
        `${eb} × batch of ${BATCH_SIZE}`,
        eb * qtyRates.batch.price,
        'One-time',
        eb
      );
    }
    if (ec && qtyRates.collection) {
      add(
        qtyRates.collection.itemId,
        (plan ? 'Extra collections' : 'Collections') + ' (' + ec + ')',
        `${formatINR(qtyRates.collection.price)} each`,
        ec * qtyRates.collection.price,
        'One-time',
        ec
      );
    }
    tools.forEach((t) => {
      const isChecked = !!s.tools[t.id] || !!s.tools[t.itemId];
      if (isChecked && !inPlan(t)) {
        add(t.itemId, t.name, 'Tool setup', t.fee, 'One-time', 1);
      }
    });
    if (s.installs && qtyRates.install) {
      add(
        qtyRates.install.itemId,
        'Extra app installs (' + s.installs + ')',
        `${formatINR(qtyRates.install.price)} each`,
        s.installs * qtyRates.install.price,
        'One-time',
        s.installs
      );
    }
    if (s.startPoint === 'migrate') {
      add('sh-migrate', 'Store migration', 'Quoted separately after a call', 0, 'One-time', 1, true);
    }
    extras.forEach((x) => {
      const qty = s.addons?.[x.itemId] ?? (s.sx[x.id] || s.sx[x.itemId] ? 1 : 0);
      if (qty > 0) {
        const isEach = x.unit === 'each' || x.unit === 'per batch';
        const effectiveQty = isEach ? qty : 1;
        add(
          x.itemId,
          effectiveQty > 1 ? `${x.name} × ${effectiveQty}` : x.name,
          isEach ? `${formatINR(x.fee)} each` : x.why || 'Service',
          x.fee * effectiveQty,
          'One-time',
          effectiveQty
        );
      }
    });
  }

  if (k === 'meta') {
    const goals = getMetaGoals(catalogue);
    const goal = goals.find((x) => x.id === s.goal) || goals[1] || goals[0];
    if (goal) {
      const tier = goal.tiers.find((x) => x.id === s.tier) || goal.tiers[0];
      const creative = goal.creatives.find((x) => x.id === s.creative) || goal.creatives[0];

      if (tier) {
        add(tier.itemId, 'Meta Ads ' + tier.name, goal.name + ' · ad spend ' + tier.band + '/mo', tier.fee, 'Monthly', 1);
      }
      if (creative && creative.fee > 0) {
        add(creative.itemId, 'Creatives: ' + creative.name, creative.what, creative.fee, 'Monthly', 1);
      }
      if (goal.setupItemId && goal.setup > 0) {
        add(goal.setupItemId, goal.setupName, goal.setupDesc, goal.setup, 'Setup', 1);
      }
    }
  }

  if (k === 'auto') {
    const bundles = getAutoBundles(catalogue);
    const autos = getAutoOptions(catalogue);
    const inBundle = (a: AutomationOption) =>
      bundles.some((b) => (s.bundles[b.id] || s.bundles[b.itemId]) && (b.includesIds.includes(a.itemId) || b.items.includes(a.id)));

    const selAutos = autos.filter((a) => s.autos[a.id] || s.autos[a.itemId] || inBundle(a));

    bundles.forEach((b) => {
      if (s.bundles[b.id] || s.bundles[b.itemId]) {
        add(b.itemId, b.name + ' bundle', b.items.length + ' automations · 15% off', b.price, 'One-time', 1);
      }
    });
    autos.forEach((a) => {
      if ((s.autos[a.id] || s.autos[a.itemId]) && !inBundle(a)) {
        add(a.itemId, a.name, 'Automation setup', a.fee, 'One-time', 1);
      }
    });
    if (s.monitor) {
      selAutos.forEach((a) => {
        if (a.monItemId && a.mon > 0) {
          add(a.monItemId, `Monitoring: ${a.name}`, 'Monthly monitoring & support', a.mon, 'Monthly', 1);
        }
      });
    }
  }

  if (k === 'web') {
    const webs = getWebOptions(catalogue);
    const webAddons = getWebAddons(catalogue);
    const web = webs.find((w) => w.id === s.web) || null;
    if (web) {
      add(web.itemId, web.name, web.time, web.price, 'One-time', 1);
      if (s.extraPages && web.extra && webAddons.page) {
        add(
          webAddons.page.itemId,
          'Extra pages (' + s.extraPages + ')',
          `${formatINR(webAddons.page.price)} each`,
          s.extraPages * webAddons.page.price,
          'One-time',
          s.extraPages
        );
      }
      if (s.webAdd?.tracking && webAddons.tracking) {
        add(
          webAddons.tracking.itemId,
          webAddons.tracking.name,
          webAddons.tracking.description || 'GA4, Meta Pixel, Clarity',
          webAddons.tracking.price,
          'One-time',
          1
        );
      }
      if (s.webAdd?.maint && web.careItemId && web.maint > 0) {
        add(web.careItemId, 'Website care plan', 'Updates, backups, small changes', web.maint, 'Monthly', 1);
      }
    }
  }

  if (k === 'app') {
    const apps = getAppOptions(catalogue);
    const app = apps.find((a) => a.id === s.appType) || apps[0];
    if (app) {
      const appT = app.tiers.find((t) => t.id === s.appTier) || app.tiers[1] || app.tiers[0];
      if (appT) {
        add(
          appT.itemId,
          app.name + ' · ' + appT.name,
          'About ' + appT.weeks + ' weeks · confirmed on a scoping call',
          appT.price,
          'One-time',
          1
        );
        if (s.support && appT.supItemId && appT.sup > 0) {
          add(appT.supItemId, 'App support', 'Fixes, updates, backups', appT.sup, 'Monthly', 1);
        }
      }
    }
  }

  // Unmatched "More add-ons" for non-Shopify services (Shopify extras are already handled above)
  if (k !== 'shopify' && s.addons) {
    const more = getMoreAddons(k, catalogue);
    for (const row of more) {
      const qty = s.addons[row.id] || 0;
      if (qty > 0) {
        const isEach = row.unit === 'each' || row.unit === 'per batch';
        const effectiveQty = isEach ? qty : 1;
        add(
          row.id,
          effectiveQty > 1 ? `${row.name} × ${effectiveQty}` : row.name,
          row.description || 'Add-on',
          row.price * effectiveQty,
          row.billing,
          effectiveQty
        );
      }
    }
  }

  return L;
}

export function buildLines(
  s: Selection,
  catalogue: CatalogueData = FALLBACK_CATALOGUE
): QuoteLine[] {
  const lines: QuoteLine[] = [];
  ORDER_SERVICES.forEach((k) => {
    if (s.cart[k]) {
      lines.push(...linesForService(k, s, catalogue));
    }
  });
  return lines;
}

// ================= TOTALS & SUMMARY =================
export interface MilestoneSummary {
  label: string;
  percent: number;
  amount: number;
}

export interface QuoteTotals {
  onceRaw: number;
  monthlyRaw: number;
  setupRaw: number;
  subtotalRaw: number;

  discount: number;
  discountAmt: number;

  onceDiscounted: number;
  monthlyDiscounted: number;
  setupDiscounted: number;

  gst: number;
  gstAmt: number;

  once: number;
  monthly: number;
  setup: number;
  grandTotal: number;

  dueToStart: number;
  milestones: MilestoneSummary[];
}

export function totals(
  lines: QuoteLine[],
  s: Selection,
  catalogue: CatalogueData = FALLBACK_CATALOGUE
): QuoteTotals {
  const sum = (billing: 'One-time' | 'Monthly' | 'Setup') =>
    lines.filter((l) => l.billing === billing && !l.quote).reduce((a, l) => a + l.amount, 0);

  const onceRaw = sum('One-time');
  const monthlyRaw = sum('Monthly');
  const setupRaw = sum('Setup');
  const subtotalRaw = onceRaw + monthlyRaw + setupRaw;

  const d = Math.min(100, Math.max(0, Number(s.discount) || 0));
  const g = Number(s.gst) || 0;

  const discountMultiplier = 1 - d / 100;
  const gstMultiplier = 1 + g / 100;

  const onceDiscounted = onceRaw * discountMultiplier;
  const monthlyDiscounted = monthlyRaw * discountMultiplier;
  const setupDiscounted = setupRaw * discountMultiplier;
  const discountAmt = subtotalRaw * (d / 100);

  const once = onceDiscounted * gstMultiplier;
  const monthly = monthlyDiscounted * gstMultiplier;
  const setup = setupDiscounted * gstMultiplier;
  const grandTotal = once + monthly + setup;

  const gstAmt = (onceDiscounted + monthlyDiscounted + setupDiscounted) * (g / 100);

  const milestonesCfg = getMilestones(catalogue);
  const dueToStart = (once * milestonesCfg[0].percent) / 100 + monthly + setup;

  const milestones: MilestoneSummary[] = milestonesCfg.map((m) => ({
    label: m.label,
    percent: m.percent,
    amount: (once * m.percent) / 100,
  }));

  return {
    onceRaw,
    monthlyRaw,
    setupRaw,
    subtotalRaw,
    discount: d,
    discountAmt,
    onceDiscounted,
    monthlyDiscounted,
    setupDiscounted,
    gst: g,
    gstAmt,
    once,
    monthly,
    setup,
    grandTotal,
    dueToStart,
    milestones,
  };
}

// ================= THIRD PARTY COSTS =================
export interface ThirdPartyCost {
  name: string;
  amount: string;
}

export function thirdPartyCosts(
  s: Selection,
  currency: Currency = 'INR',
  catalogue: CatalogueData = FALLBACK_CATALOGUE
): ThirdPartyCost[] {
  const list: ThirdPartyCost[] = [];
  const fmt = (n: number) => formatCurrency(n, currency, catalogue);

  if (s.cart.shopify) {
    let a = 0;
    let b = 0;
    const plans = getShopifyPlans(catalogue);
    const tools = getShopifyTools(catalogue);
    const plan = plans.find((p) => p.id === s.plan) || null;
    const inPlan = (t: ToolOption) =>
      !!plan && (plan.includesIds.includes(t.itemId) || plan.tools.includes(t.id));

    tools.forEach((t) => {
      if (inPlan(t) || s.tools[t.id] || s.tools[t.itemId]) {
        a += t.min;
        b += t.typ;
      }
    });
    if (b) {
      list.push({ name: 'Shopify plan and apps', amount: `${fmt(a)}–${fmt(b)}` });
    }
  }

  if (s.cart.meta) {
    const goals = getMetaGoals(catalogue);
    const goal = goals.find((x) => x.id === s.goal) || goals[1] || goals[0];
    if (goal) {
      const tier = goal.tiers.find((x) => x.id === s.tier) || goal.tiers[0];
      if (tier) {
        list.push({ name: 'Meta ad spend (to Meta)', amount: tier.band });
      }
    }
  }

  if (s.cart.auto) {
    const bundles = getAutoBundles(catalogue);
    const autos = getAutoOptions(catalogue);
    const inBundle = (a: AutomationOption) =>
      bundles.some((b) => (s.bundles[b.id] || s.bundles[b.itemId]) && (b.includesIds.includes(a.itemId) || b.items.includes(a.id)));
    const selAutos = autos.filter((a) => s.autos[a.id] || s.autos[a.itemId] || inBundle(a));
    if (selAutos.length) {
      list.push({ name: 'Automation tools and APIs', amount: 'varies by usage' });
    }
  }

  if (s.cart.web) {
    list.push({ name: 'Hosting and domain', amount: '₹300–₹5,000' });
  }

  if (s.cart.app) {
    const apps = getAppOptions(catalogue);
    const app = apps.find((a) => a.id === s.appType) || apps[0];
    if (app) {
      list.push({ name: 'App hosting and services', amount: app.soft });
    }
  }

  return list;
}

// ================= VALIDATION HELPERS =================
export function isDiscountNoteRequired(
  discount: number,
  mode: 'customer' | 'team',
  catalogue: CatalogueData = FALLBACK_CATALOGUE
): boolean {
  if (mode !== 'team') return false;
  return discount > getFreeDiscount(catalogue);
}

export function validateQuoteDiscount(
  discount: number,
  note: string,
  mode: 'customer' | 'team',
  catalogue: CatalogueData = FALLBACK_CATALOGUE
): { ok: boolean; error?: string } {
  const freeDisc = getFreeDiscount(catalogue);
  if (mode === 'customer' && discount > 0) {
    return { ok: false, error: 'Only the adspeek team can give discounts' };
  }
  if (discount < 0 || discount > 100) {
    return { ok: false, error: 'Discount must be between 0% and 100%' };
  }
  if (mode === 'team' && discount > freeDisc && !note.trim()) {
    return { ok: false, error: `Discounts above ${freeDisc}% need a note` };
  }
  return { ok: true };
}
