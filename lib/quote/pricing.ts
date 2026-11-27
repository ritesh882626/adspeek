/**
 * AdsPeek Quote Builder — Core Pricing Engine
 * Ported faithfully from quote-system/prototype/quote-builder-prototype.html
 */

// ================= CONSTANTS & RATES =================
export const RATES = {
  INR: 1,
  USD: 94.85,
  EUR: 108.68,
} as const;

export type Currency = keyof typeof RATES;

export const PLAN_OFF = 0.15;
export const BUNDLE_OFF = 0.15;
export const FREE_DISC = 10; // Discounts above this require a note

export const BATCH = 2500;
export const BATCH_SIZE = 25;
export const COLL = 250;
export const INSTALL = 1000;
export const PAGE = 3000;
export const TRACKING = 7500;

export const MILESTONES = [
  { label: 'To book', percent: 10 },
  { label: 'At scope / design sign-off', percent: 30 },
  { label: 'Before launch', percent: 60 },
] as const;

// Helper: midpoint rounded to nearest r
export function mid(a: number, b: number, r: number): number {
  return Math.round((a + b) / 2 / r) * r;
}

// Currency formatting helpers
export function formatINR(n: number): string {
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

export function formatCurrency(n: number, cur: Currency = 'INR'): string {
  if (cur === 'INR') return formatINR(n);
  const rate = RATES[cur];
  const symbol = cur === 'USD' ? '$' : '€';
  return symbol + Math.round(n / rate).toLocaleString('en-US');
}

// ================= SHOPIFY DATA =================
export interface DesignOption {
  id: 'theme' | 'premium' | 'custom';
  name: string;
  why: string;
  fee: number;
}

export const DESIGNS: DesignOption[] = [
  { id: 'theme', name: 'Theme store design', why: 'A free Shopify theme customised to your brand: homepage, core pages and policies.', fee: 14000 },
  { id: 'premium', name: 'Premium custom design', why: 'Custom-designed homepage, collection and product page templates.', fee: 25000 },
  { id: 'custom', name: 'Fully custom design', why: 'Every template custom-designed with conversion-focused layouts.', fee: 45000 },
];

export const DZ: Record<string, DesignOption> = Object.fromEntries(DESIGNS.map((d) => [d.id, d]));

export interface ToolOption {
  id: string;
  name: string;
  cat: string;
  why: string;
  fee: number;
  min: number;
  typ: number;
}

export const TOOLS: ToolOption[] = [
  ['shopify', 'Shopify Basic setup', 'Store platform', 'Store, checkout, products, orders and inventory set up on Shopify.', 3000, 1499, 1994],
  ['domain', 'Custom domain', 'Store platform', 'Connect your own .com or .in domain.', 500, 70, 120],
  ['razorpay', 'Razorpay payments', 'Payments & shipping', 'Accept UPI, cards, netbanking and wallets.', 1500, 0, 0],
  ['shiprocket', 'Shiprocket shipping', 'Payments & shipping', 'Compare couriers, print labels and track shipments.', 2000, 0, 0],
  ['ga4', 'Google Analytics 4', 'Tracking & analytics', 'See where visitors come from and what they buy.', 2500, 0, 0],
  ['pixel', 'Meta Pixel + Conversions API', 'Tracking & analytics', 'Track sales from Facebook and Instagram ads.', 2500, 0, 0],
  ['gads', 'Google Ads conversion tracking', 'Tracking & analytics', 'Measure purchases from Google Ads.', 2000, 0, 0],
  ['clarity', 'Microsoft Clarity heatmaps', 'Tracking & analytics', 'Session recordings and heatmaps to spot friction.', 2500, 0, 0],
  ['looker', 'Looker Studio dashboard', 'Tracking & analytics', 'Ads, traffic and sales in one report.', 5000, 0, 0],
  ['judgeme', 'Judge.me reviews', 'Sales & conversion', 'Star ratings and photo reviews to build trust.', 1500, 0, 1500],
  ['reconvert', 'ReConvert post-purchase upsells', 'Sales & conversion', 'Thank-you-page offers to raise order value.', 3000, 0, 1500],
  ['inbox', 'Shopify Inbox live chat', 'Customer chat & support', 'Live chat from your Shopify admin.', 1000, 0, 0],
  ['wabiz', 'WhatsApp Business App', 'Customer chat & support', 'Reply to customers and share your catalogue on WhatsApp.', 1000, 0, 0],
  ['freshdesk', 'Freshdesk helpdesk', 'Customer chat & support', 'Ticketing and multi-channel support.', 6000, 0, 2500],
  ['fbig', 'Facebook & Instagram shop', 'Marketing & automation', 'Sync your catalogue to Facebook and Instagram.', 2000, 0, 0],
  ['shopemail', 'Shopify Email', 'Marketing & automation', 'Newsletters and simple marketing emails.', 1000, 0, 0],
  ['interakt', 'Interakt WhatsApp automation', 'Marketing & automation', 'Order updates, cart reminders and broadcasts on WhatsApp.', 5000, 999, 2500],
  ['klaviyo', 'Klaviyo email flows', 'Marketing & automation', 'Welcome, abandoned checkout and post-purchase flows.', 6000, 0, 3000],
  ['nector', 'Nector loyalty & rewards', 'Marketing & automation', 'Points, rewards and referrals.', 7000, 0, 3000],
  ['flow', 'Shopify Flow automations', 'Operations', 'Auto-tag orders, alerts and inventory actions.', 3000, 0, 0],
  ['make', 'Make automations', 'Operations', 'Connect Shopify to sheets, CRM and accounting.', 5000, 0, 1000],
  ['codfirm', 'Cashfree CODFIRM', 'Operations', 'Confirm COD orders by OTP to cut fake orders.', 4000, 0, 2000],
  ['returnprime', 'Return Prime returns portal', 'Operations', 'Self-serve returns and exchanges.', 5000, 0, 2000],
  ['zohobooks', 'Zoho Books (GST accounting)', 'Operations', 'GST invoicing, accounting and reconciliation.', 3000, 0, 899],
  ['zohoinv', 'Zoho Inventory', 'Operations', 'Stock, purchase orders and multi-channel inventory.', 6000, 0, 1499],
].map(([id, name, cat, why, fee, min, typ]) => ({
  id: id as string,
  name: name as string,
  cat: cat as string,
  why: why as string,
  fee: fee as number,
  min: min as number,
  typ: typ as number,
}));

export const TB: Record<string, ToolOption> = Object.fromEntries(TOOLS.map((t) => [t.id, t]));

export const LAUNCH_TOOLS = ['shopify', 'domain', 'razorpay', 'shiprocket', 'ga4', 'pixel', 'clarity', 'judgeme', 'inbox', 'fbig', 'shopemail', 'wabiz'];
export const GROWTH_TOOLS = LAUNCH_TOOLS.filter((x) => x !== 'wabiz').concat(['gads', 'interakt', 'klaviyo', 'codfirm', 'returnprime', 'zohobooks', 'flow']);
export const SCALE_TOOLS = GROWTH_TOOLS.concat(['freshdesk', 'zohoinv', 'nector', 'reconvert', 'looker', 'make']);

export interface PlanOption {
  id: 'launch' | 'growth' | 'scale';
  name: string;
  band: string;
  goal: string;
  design: 'theme' | 'premium' | 'custom';
  batches: number;
  collections: number;
  tools: string[];
  value: number;
  price: number;
}

export const PLANS: PlanOption[] = ([
  { id: 'launch' as const, name: 'Launch', band: '₹0–₹1 lakh', goal: 'Launch and win first customers', design: 'theme' as const, batches: 1, collections: 5, tools: LAUNCH_TOOLS },
  { id: 'growth' as const, name: 'Growth', band: '₹1–₹5 lakh', goal: 'Convert more and recover carts', design: 'premium' as const, batches: 4, collections: 10, tools: GROWTH_TOOLS },
  { id: 'scale' as const, name: 'Scale', band: '₹5–₹20 lakh', goal: 'Repeat purchases and smooth operations', design: 'custom' as const, batches: 12, collections: 20, tools: SCALE_TOOLS },
]).map((p) => {
  const value = DZ[p.design].fee + p.batches * BATCH + p.collections * COLL + p.tools.reduce((a, id) => a + TB[id].fee, 0);
  const price = Math.round(value * (1 - PLAN_OFF));
  return { ...p, value, price };
});

export interface ExtraServiceOption {
  id: string;
  name: string;
  why: string;
  fee?: number;
  from?: number;
}

export const SX: ExtraServiceOption[] = [
  { id: 'acct', name: 'Accounting / inventory integration', why: 'Connect one standard app with basic product and order sync.', fee: 6000 },
  { id: 'crm', name: 'CRM / ERP integration', why: 'Discovery, field mapping, testing and data migration.', from: 25000 },
  { id: 'api', name: 'Custom API / middleware work', why: 'A small, scoped integration built for your workflow.', from: 15000 },
  { id: 'care', name: 'Monthly store care', why: 'Updates, fixes, new banners and small changes every month.' },
];

// ================= META ADS DATA =================
export interface MetaGoal {
  id: string;
  name: string;
  kpi: string;
  setup: number;
  m: [number, number];
  c: [number, number];
}

export const GOALS: MetaGoal[] = [
  ['ecom', 'Sell products online', 'purchases and ROAS', 7500, [10000, 25000], [8000, 30000]],
  ['leads', 'Enquiries & quote requests', 'qualified leads', 5000, [8000, 20000], [5000, 20000]],
  ['whatsapp', 'WhatsApp conversations', 'qualified chats', 4000, [7000, 18000], [5000, 18000]],
  ['local', 'Local calls & visits', 'calls and enquiries', 4000, [7000, 15000], [4000, 15000]],
  ['brand', 'Brand launch & awareness', 'reach and video views', 4000, [7000, 15000], [8000, 30000]],
  ['traffic', 'Website traffic', 'engaged visits', 4000, [7000, 15000], [4000, 12000]],
  ['app', 'App installs', 'activated users', 10000, [12000, 30000], [8000, 25000]],
  ['event', 'Event & webinar sign-ups', 'registrations', 5000, [8000, 18000], [5000, 15000]],
  ['hiring', 'Hiring & applications', 'qualified applicants', 5000, [8000, 20000], [5000, 15000]],
  ['consult', 'High-ticket consultations', 'booked appointments', 7500, [10000, 25000], [8000, 25000]],
].map(([id, name, kpi, setup, m, c]) => ({
  id: id as string,
  name: name as string,
  kpi: kpi as string,
  setup: setup as number,
  m: m as [number, number],
  c: c as [number, number],
}));

export interface MetaTier {
  id: 'starter' | 'growth' | 'scale';
  name: string;
  band: string;
  fee: number;
  what: string[];
}

export function getTiers(goal: MetaGoal): MetaTier[] {
  return [
    { id: 'starter', name: 'Starter', band: 'up to ₹50,000', fee: goal.m[0], what: ['1–2 campaigns', 'Weekly optimisation', 'Monthly report'] },
    { id: 'growth', name: 'Growth', band: '₹50,000–₹1.5 lakh', fee: mid(goal.m[0], goal.m[1], 500), what: ['Up to 4 campaigns', 'A/B tests and retargeting', 'Fortnightly report'] },
    { id: 'scale', name: 'Scale', band: '₹1.5–₹3 lakh', fee: goal.m[1], what: ['Full-funnel campaigns', 'Weekly review call', 'CRM feedback loop'] },
  ];
}

export interface MetaCreative {
  id: 'none' | 'lite' | 'standard' | 'pro';
  name: string;
  what: string;
  fee: number;
}

export function getCreatives(goal: MetaGoal): MetaCreative[] {
  return [
    { id: 'none', name: 'Own creatives', what: 'You supply the ad designs', fee: 0 },
    { id: 'lite', name: 'Lite', what: '4 static ads a month', fee: goal.c[0] },
    { id: 'standard', name: 'Standard', what: '8 static ads + 2 short videos a month', fee: mid(goal.c[0], goal.c[1], 500) },
    { id: 'pro', name: 'Pro', what: '12 static ads + 4 short videos a month', fee: goal.c[1] },
  ];
}

// ================= AUTOMATIONS DATA =================
export interface AutomationOption {
  id: string;
  name: string;
  cat: string;
  why: string;
  fee: number;
  mon: number;
  level: string;
  soft: string;
}

export const AUTOS: AutomationOption[] = [
  ['leadcrm', 'Lead capture to CRM', 'Leads & sales', 'Capture each lead, check details, assign an owner and notify sales.', 5000, 1500, 'Low', '₹0–₹3,000'],
  ['alert', 'Instant lead alerts', 'Leads & sales', 'Alert the right salesperson and escalate if nobody responds.', 3000, 1000, 'Low', '₹0–₹2,500'],
  ['report', 'Daily performance report', 'Leads & sales', 'Spend, leads, cost per lead and sales every morning.', 10000, 3000, 'Medium', '₹0–₹5,000'],
  ['waorders', 'WhatsApp order updates', 'Online store', 'Order, shipping and delivery updates on WhatsApp.', 5000, 2000, 'Medium', '₹1,000–₹5,000+'],
  ['abandoned', 'Abandoned checkout recovery', 'Online store', 'Timed reminders that bring shoppers back.', 5000, 2000, 'Medium', '₹0–₹5,000+'],
  ['invoice', 'Invoice & accounting sync', 'Online store', 'Invoices with customer and GST details, automatically.', 8000, 2500, 'Medium', '₹500–₹3,000'],
  ['stock', 'Low-stock alerts', 'Online store', 'Alert and reorder task when stock runs low.', 4000, 1000, 'Low', '₹0–₹2,000'],
  ['booking', 'Appointment reminders', 'Operations', 'Confirm bookings and remind customers and staff.', 6000, 2000, 'Medium', '₹500–₹4,000'],
  ['docs', 'Document generation', 'Operations', 'Fill templates, create PDFs, save and email them.', 8000, 2500, 'Medium', '₹0–₹3,000'],
  ['approval', 'Approval workflows', 'Operations', 'Route requests to approvers and record decisions.', 10000, 3000, 'Medium', '₹1,000–₹5,000'],
  ['sync', 'Cross-system data sync', 'Operations', 'Keep CRM, ERP, sheets and databases in step.', 15000, 5000, 'High', '₹1,000–₹10,000+'],
  ['ai', 'AI email & document processing', 'Operations', 'Sort emails and documents, pull out fields, draft replies for review.', 15000, 5000, 'High', '₹2,000–₹15,000+'],
].map(([id, name, cat, why, fee, mon, level, soft]) => ({
  id: id as string,
  name: name as string,
  cat: cat as string,
  why: why as string,
  fee: fee as number,
  mon: mon as number,
  level: level as string,
  soft: soft as string,
}));

export const AB: Record<string, AutomationOption> = Object.fromEntries(AUTOS.map((a) => [a.id, a]));

export interface AutomationBundle {
  id: string;
  name: string;
  who: string;
  items: string[];
  value: number;
  price: number;
}

export const BUNDLES: AutomationBundle[] = [
  { id: 'lead', name: 'Lead engine', who: 'For businesses running ads for enquiries', items: ['leadcrm', 'alert', 'report'] },
  { id: 'store', name: 'Store autopilot', who: 'For online stores', items: ['waorders', 'abandoned', 'invoice', 'stock'] },
  { id: 'office', name: 'Back-office autopilot', who: 'For teams buried in admin', items: ['docs', 'approval', 'sync'] },
].map((b) => {
  const value = b.items.reduce((a, id) => a + AB[id].fee, 0);
  const price = Math.round(value * (1 - BUNDLE_OFF));
  return { ...b, value, price };
});

// ================= WEBSITES DATA =================
export interface WebsiteOption {
  id: 'landing' | 'business' | 'corporate';
  name: string;
  goal: string;
  price: number;
  pages: string;
  time: string;
  maint: number;
  extra: boolean;
}

export const WEBS: WebsiteOption[] = [
  { id: 'landing', name: 'Landing page', goal: 'Turn ad traffic into enquiries', price: 12000, pages: 'One page: offer, proof, benefits, FAQs, form, thank-you page', time: '3–7 days', maint: 1500, extra: false },
  { id: 'business', name: 'Business website', goal: 'Credibility and enquiries', price: 25000, pages: 'Up to 6 pages: home, services, about, case studies, contact, blog', time: '1–3 weeks', maint: 2500, extra: true },
  { id: 'corporate', name: 'Corporate website', goal: 'Several service lines, team-managed', price: 60000, pages: 'Up to 15 pages with CMS, blog, forms and SEO foundations', time: '3–6 weeks', maint: 5000, extra: true },
];

// ================= APPS DATA =================
export interface AppOption {
  id: string;
  name: string;
  need: string;
  lo: number;
  hi: number;
  w: [number, number];
  sup: [number, number];
  soft: string;
}

export const APPS: AppOption[] = [
  ['mvp', 'MVP web app', 'Validate an idea with the core features', 75000, 250000, [3, 8], [5000, 20000], '₹0–₹8,000'],
  ['portal', 'Customer portal / dashboard', 'Customers log in to see status, documents, invoices', 150000, 400000, [5, 10], [10000, 30000], '₹2,000–₹15,000'],
  ['booking', 'Booking / appointment app', 'Slots, bookings, reminders and rescheduling', 150000, 450000, [6, 12], [10000, 35000], '₹3,000–₹20,000'],
  ['internal', 'Internal business tool', 'Replace spreadsheets and manual work', 50000, 250000, [2, 8], [5000, 25000], '₹1,000–₹12,000'],
  ['integration', 'Custom integration / API', 'Connect your business systems reliably', 50000, 300000, [2, 8], [5000, 30000], '₹1,000–₹15,000'],
  ['mobile', 'Mobile app (iOS + Android)', 'One cross-platform app with a backend', 250000, 1000000, [8, 20], [15000, 60000], '₹2,000–₹20,000'],
  ['ai', 'AI-enabled app', 'Assistant, search, extraction or copilot', 200000, 1000000, [6, 16], [15000, 75000], '₹5,000–₹50,000+'],
  ['saas', 'SaaS product', 'Software with teams, plans and billing', 300000, 1200000, [10, 20], [20000, 80000], '₹5,000–₹40,000'],
  ['marketplace', 'Marketplace / multi-vendor', 'Buyers, sellers, orders and commissions', 400000, 1500000, [12, 24], [25000, 100000], '₹8,000–₹50,000'],
].map(([id, name, need, lo, hi, w, sup, soft]) => ({
  id: id as string,
  name: name as string,
  need: need as string,
  lo: lo as number,
  hi: hi as number,
  w: w as [number, number],
  sup: sup as [number, number],
  soft: soft as string,
}));

export interface AppTierOption {
  id: 'essential' | 'standard' | 'advanced';
  name: string;
  price: number;
  weeks: string;
  sup: number;
  what: string[];
}

export function getAppTiers(app: AppOption): AppTierOption[] {
  const wm = Math.round((app.w[0] + app.w[1]) / 2);
  return [
    { id: 'essential', name: 'Essential', price: app.lo, weeks: `${app.w[0]}–${wm}`, sup: app.sup[0], what: ['Core workflow', 'One user type', 'Basic admin and analytics'] },
    { id: 'standard', name: 'Standard', price: mid(app.lo, app.hi, 5000), weeks: `${wm}–${app.w[1]}`, sup: mid(app.sup[0], app.sup[1], 500), what: ['Everything in Essential', 'User roles and notifications', 'Payments or 2 integrations, reports'] },
    { id: 'advanced', name: 'Advanced', price: app.hi, weeks: `${app.w[1]}+`, sup: app.sup[1], what: ['Everything in Standard', 'More integrations and audit logs', 'Security and performance hardening'] },
  ];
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
    why: 'Store design, products, collections and 25 tools. Plans save 15%.',
    from: PLANS[0].price,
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

export const ORDER_SERVICES: ServiceKey[] = ['shopify', 'meta', 'auto', 'web', 'app'];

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
  web: 'landing' | 'business' | 'corporate' | null;
  extraPages: number;
  webAdd: {
    tracking?: boolean;
    maint?: boolean;
  };
  // Apps
  appType: string;
  appTier: 'essential' | 'standard' | 'advanced';
  support: boolean;
  // Global / Financial
  gst: '0' | '9' | '18';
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
  gst: '18',
  currency: 'INR',
  discount: 0,
  note: '',
};

// ================= LINE ITEMS GENERATION =================
export interface QuoteLine {
  service: string;
  serviceKey: ServiceKey;
  item: string;
  detail: string;
  billing: 'One-time' | 'Monthly' | 'Setup';
  amount: number;
  quote?: boolean;
}

export function linesForService(k: ServiceKey, s: Selection): QuoteLine[] {
  const L: QuoteLine[] = [];
  const serviceName = SERVICES[k].name;

  const add = (item: string, detail: string, amount: number, billing: 'One-time' | 'Monthly' | 'Setup', quote?: boolean) => {
    L.push({ service: serviceName, serviceKey: k, item, detail, billing, amount, quote: !!quote });
  };

  if (k === 'shopify') {
    const plan = PLANS.find((p) => p.id === s.plan) || null;
    const inPlan = (id: string) => !!plan && plan.tools.includes(id);
    const bMin = plan ? plan.batches : 0;
    const cMin = plan ? plan.collections : 0;
    const eb = Math.max(0, s.batches - bMin);
    const ec = Math.max(0, s.collections - cMin);

    if (s.enterprise) {
      add('Enterprise Shopify', 'Call requested · quoted separately', 0, 'One-time', true);
    }
    if (plan) {
      add(
        plan.name + ' plan',
        DZ[plan.design].name + ', ' + plan.batches * BATCH_SIZE + ' products, ' + plan.collections + ' collections, ' + plan.tools.length + ' tools · 15% off',
        plan.price,
        'One-time'
      );
    }
    if (!plan && s.design) {
      add(DZ[s.design].name, 'Store design', DZ[s.design].fee, 'One-time');
    }
    if (eb) {
      add((plan ? 'Extra products' : 'Products') + ' (' + eb * BATCH_SIZE + ')', eb + ' × batch of 25', eb * BATCH, 'One-time');
    }
    if (ec) {
      add((plan ? 'Extra collections' : 'Collections') + ' (' + ec + ')', `₹${COLL} each`, ec * COLL, 'One-time');
    }
    TOOLS.forEach((t) => {
      if (s.tools[t.id] && !inPlan(t.id)) {
        add(t.name, 'Tool setup', t.fee, 'One-time');
      }
    });
    if (s.installs) {
      add('Extra app installs (' + s.installs + ')', `₹${INSTALL} each`, s.installs * INSTALL, 'One-time');
    }
    if (s.startPoint === 'migrate') {
      add('Store migration', 'Quoted separately after a call', 0, 'One-time', true);
    }
    SX.forEach((x) => {
      if (s.sx[x.id]) {
        add(x.name, x.fee ? 'Service' : 'Quoted separately after a call', x.fee || 0, 'One-time', !x.fee);
      }
    });
  }

  if (k === 'meta') {
    const goal = GOALS.find((x) => x.id === s.goal) || GOALS[1];
    const tiers = getTiers(goal);
    const tier = tiers.find((x) => x.id === s.tier) || tiers[0];
    const creatives = getCreatives(goal);
    const creative = creatives.find((x) => x.id === s.creative) || creatives[0];

    add('Meta Ads ' + tier.name, goal.name + ' · ad spend ' + tier.band + '/mo', tier.fee, 'Monthly');
    if (creative.fee) {
      add('Creatives: ' + creative.name, creative.what, creative.fee, 'Monthly');
    }
    add('Meta Ads setup', 'Account, pixel, events, campaigns', goal.setup, 'Setup');
  }

  if (k === 'auto') {
    const inBundle = (id: string) => BUNDLES.some((b) => s.bundles[b.id] && b.items.includes(id));
    const selAutos = AUTOS.filter((a) => s.autos[a.id] || inBundle(a.id));
    const monitorFee = selAutos.reduce((a, x) => a + x.mon, 0);

    BUNDLES.forEach((b) => {
      if (s.bundles[b.id]) {
        add(b.name + ' bundle', b.items.length + ' automations · 15% off', b.price, 'One-time');
      }
    });
    AUTOS.forEach((a) => {
      if (s.autos[a.id] && !inBundle(a.id)) {
        add(a.name, 'Automation setup', a.fee, 'One-time');
      }
    });
    if (s.monitor && monitorFee) {
      add('Monitoring & support', selAutos.length + ' automations', monitorFee, 'Monthly');
    }
  }

  if (k === 'web') {
    const web = WEBS.find((w) => w.id === s.web) || null;
    if (web) {
      add(web.name, web.time, web.price, 'One-time');
      if (s.extraPages && web.extra) {
        add('Extra pages (' + s.extraPages + ')', `₹${PAGE} each`, s.extraPages * PAGE, 'One-time');
      }
      if (s.webAdd?.tracking) {
        add('Tracking setup', 'GA4, Meta Pixel, Clarity', TRACKING, 'One-time');
      }
      if (s.webAdd?.maint) {
        add('Website care plan', 'Updates, backups, small changes', web.maint, 'Monthly');
      }
    }
  }

  if (k === 'app') {
    const app = APPS.find((a) => a.id === s.appType) || APPS[0];
    const appTiers = getAppTiers(app);
    const appT = appTiers.find((t) => t.id === s.appTier) || appTiers[1];

    add(app.name + ' · ' + appT.name, 'About ' + appT.weeks + ' weeks · confirmed on a scoping call', appT.price, 'One-time');
    if (s.support) {
      add('App support', 'Fixes, updates, backups', appT.sup, 'Monthly');
    }
  }

  return L;
}

export function buildLines(s: Selection): QuoteLine[] {
  const lines: QuoteLine[] = [];
  ORDER_SERVICES.forEach((k) => {
    if (s.cart[k]) {
      lines.push(...linesForService(k, s));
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

export function totals(lines: QuoteLine[], s: Selection): QuoteTotals {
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

  // Adjusted amounts (after discount and with GST)
  const once = onceDiscounted * gstMultiplier;
  const monthly = monthlyDiscounted * gstMultiplier;
  const setup = setupDiscounted * gstMultiplier;
  const grandTotal = once + monthly + setup;

  const gstAmt = (onceDiscounted + monthlyDiscounted + setupDiscounted) * (g / 100);

  // Due to start: 10% of one-time (after disc + gst) + first month + setup
  const dueToStart = (once * MILESTONES[0].percent) / 100 + monthly + setup;

  const milestones: MilestoneSummary[] = MILESTONES.map((m) => ({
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

export function thirdPartyCosts(s: Selection, currency: Currency = 'INR'): ThirdPartyCost[] {
  const list: ThirdPartyCost[] = [];
  const fmt = (n: number) => formatCurrency(n, currency);

  if (s.cart.shopify) {
    let a = 0;
    let b = 0;
    const plan = PLANS.find((p) => p.id === s.plan) || null;
    const inPlan = (id: string) => !!plan && plan.tools.includes(id);
    TOOLS.forEach((t) => {
      if (inPlan(t.id) || s.tools[t.id]) {
        a += t.min;
        b += t.typ;
      }
    });
    if (b) {
      list.push({ name: 'Shopify plan and apps', amount: `${fmt(a)}–${fmt(b)}` });
    }
  }

  if (s.cart.meta) {
    const goal = GOALS.find((x) => x.id === s.goal) || GOALS[1];
    const tiers = getTiers(goal);
    const tier = tiers.find((x) => x.id === s.tier) || tiers[0];
    list.push({ name: 'Meta ad spend (to Meta)', amount: tier.band });
  }

  if (s.cart.auto) {
    const inBundle = (id: string) => BUNDLES.some((b) => s.bundles[b.id] && b.items.includes(id));
    const selAutos = AUTOS.filter((a) => s.autos[a.id] || inBundle(a.id));
    if (selAutos.length) {
      list.push({ name: 'Automation tools and APIs', amount: 'varies by usage' });
    }
  }

  if (s.cart.web) {
    list.push({ name: 'Hosting and domain', amount: '₹300–₹5,000' });
  }

  if (s.cart.app) {
    const app = APPS.find((a) => a.id === s.appType) || APPS[0];
    list.push({ name: 'App hosting and services', amount: app.soft });
  }

  return list;
}

// ================= VALIDATION HELPERS =================
export function isDiscountNoteRequired(discount: number, mode: 'customer' | 'team'): boolean {
  if (mode !== 'team') return false;
  return discount > FREE_DISC;
}

export function validateQuoteDiscount(
  discount: number,
  note: string,
  mode: 'customer' | 'team'
): { ok: boolean; error?: string } {
  if (mode === 'customer' && discount > 0) {
    return { ok: false, error: 'Only the AdsPeek team can give discounts' };
  }
  if (discount < 0 || discount > 100) {
    return { ok: false, error: 'Discount must be between 0% and 100%' };
  }
  if (mode === 'team' && discount > FREE_DISC && !note.trim()) {
    return { ok: false, error: 'Discounts above 10% need a note' };
  }
  return { ok: true };
}
