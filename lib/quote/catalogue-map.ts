import type { CatalogueData, CatalogueItem } from './catalogue-types';

// Legacy builder option IDs mapped to Google Sheet Catalogue Item IDs
export const DESIGN_ID_MAP: Record<'theme' | 'premium' | 'custom', string> = {
  theme: 'sh-design-theme',
  premium: 'sh-design-premium',
  custom: 'sh-design-custom',
};

export const PLAN_ID_MAP: Record<'launch' | 'growth' | 'scale', string> = {
  launch: 'sh-plan-launch',
  growth: 'sh-plan-growth',
  scale: 'sh-plan-scale',
};

export const SHOPIFY_QTY_IDS = {
  batches: 'sh-products',
  collections: 'sh-collections',
  installs: 'sh-install',
} as const;

// Maps old tool key -> catalogue item ID (new sh-tool-* items use their own ID as key too)
export const TOOL_ID_MAP: Record<string, string> = {
  shopify: 'sh-tool-shopify',
  domain: 'sh-tool-domain',
  razorpay: 'sh-tool-razorpay',
  shiprocket: 'sh-tool-shiprocket',
  ga4: 'sh-tool-ga4',
  pixel: 'sh-tool-pixel',
  gads: 'sh-tool-gads',
  clarity: 'sh-tool-clarity',
  looker: 'sh-tool-looker',
  judgeme: 'sh-tool-judgeme',
  reconvert: 'sh-tool-reconvert',
  inbox: 'sh-tool-inbox',
  wabiz: 'sh-tool-wabiz',
  freshdesk: 'sh-tool-freshdesk',
  fbig: 'sh-tool-fbig',
  shopemail: 'sh-tool-shopemail',
  interakt: 'sh-tool-interakt',
  klaviyo: 'sh-tool-klaviyo',
  nector: 'sh-tool-nector',
  flow: 'sh-tool-flow',
  make: 'sh-tool-make',
  codfirm: 'sh-tool-codfirm',
  returnprime: 'sh-tool-returnprime',
  zohobooks: 'sh-tool-zohobooks',
  zohoinv: 'sh-tool-zohoinv',
};

export const REVERSE_TOOL_ID_MAP: Record<string, string> = Object.fromEntries(
  Object.entries(TOOL_ID_MAP).map(([k, v]) => [v, k])
);

export const SX_ID_MAP: Record<string, string> = {
  acct: 'sh-acct',
  crm: 'sh-crm',
  api: 'sh-api',
  care: 'sh-care',
};

// Default plan includes (used when sheet plan row has empty `includes`)
export const DEFAULT_PLAN_INCLUDES: Record<'launch' | 'growth' | 'scale', { batches: number; collections: number; design: 'theme' | 'premium' | 'custom'; tools: string[] }> = {
  launch: {
    batches: 1,
    collections: 5,
    design: 'custom',
    tools: [
      'sh-tool-shiprocket',
      'sh-tool-pixel',
      'sh-tool-clarity',
      'sh-tool-judgeme',
      'sh-tool-inbox',
      'sh-tool-fbig',
      'sh-tool-wabiz',
    ],
  },
  growth: {
    batches: 4,
    collections: 10,
    design: 'custom',
    tools: [
      'sh-tool-shiprocket',
      'sh-tool-pixel',
      'sh-tool-clarity',
      'sh-tool-judgeme',
      'sh-tool-inbox',
      'sh-tool-fbig',
      'sh-tool-interakt',
      'sh-tool-klaviyo',
      'sh-tool-codfirm',
      'sh-tool-returnprime',
      'sh-tool-zohobooks',
      'sh-tool-flow',
    ],
  },
  scale: {
    batches: 12,
    collections: 20,
    design: 'custom',
    tools: [
      'sh-tool-shiprocket',
      'sh-tool-pixel',
      'sh-tool-clarity',
      'sh-tool-judgeme',
      'sh-tool-inbox',
      'sh-tool-fbig',
      'sh-tool-interakt',
      'sh-tool-klaviyo',
      'sh-tool-codfirm',
      'sh-tool-returnprime',
      'sh-tool-zohobooks',
      'sh-tool-flow',
      'sh-tool-freshdesk',
      'sh-tool-zohoinv',
      'sh-tool-nector',
      'sh-tool-reconvert',
      'sh-tool-looker',
      'sh-tool-make',
    ],
  },
};

// Third-party app fee metadata (not charged by adspeek)
export const TOOL_THIRD_PARTY_META: Record<string, { cat: string; min: number; typ: number }> = {
  'sh-tool-shiprocket': { cat: 'Payments & shipping', min: 0, typ: 0 },
  'sh-tool-pixel': { cat: 'Tracking & analytics', min: 0, typ: 0 },
  'sh-tool-clarity': { cat: 'Tracking & analytics', min: 0, typ: 0 },
  'sh-tool-looker': { cat: 'Tracking & analytics', min: 0, typ: 0 },
  'sh-tool-judgeme': { cat: 'Sales & conversion', min: 0, typ: 1500 },
  'sh-tool-reconvert': { cat: 'Sales & conversion', min: 0, typ: 1500 },
  'sh-tool-inbox': { cat: 'Customer chat & support', min: 0, typ: 0 },
  'sh-tool-wabiz': { cat: 'Customer chat & support', min: 0, typ: 0 },
  'sh-tool-freshdesk': { cat: 'Customer chat & support', min: 0, typ: 2500 },
  'sh-tool-fbig': { cat: 'Marketing & automation', min: 0, typ: 0 },
  'sh-tool-interakt': { cat: 'Marketing & automation', min: 999, typ: 2500 },
  'sh-tool-klaviyo': { cat: 'Marketing & automation', min: 0, typ: 3000 },
  'sh-tool-nector': { cat: 'Marketing & automation', min: 0, typ: 3000 },
  'sh-tool-flow': { cat: 'Operations', min: 0, typ: 0 },
  'sh-tool-make': { cat: 'Operations', min: 0, typ: 1000 },
  'sh-tool-codfirm': { cat: 'Operations', min: 0, typ: 2000 },
  'sh-tool-returnprime': { cat: 'Operations', min: 0, typ: 2000 },
  'sh-tool-zohobooks': { cat: 'Operations', min: 0, typ: 899 },
  'sh-tool-zohoinv': { cat: 'Operations', min: 0, typ: 1499 },
  'sh-tool-megamenu': { cat: 'Storefront & UX', min: 0, typ: 0 },
  'sh-tool-filters': { cat: 'Storefront & UX', min: 0, typ: 0 },
  'sh-tool-related': { cat: 'Storefront & UX', min: 0, typ: 0 },
  'sh-tool-recent': { cat: 'Storefront & UX', min: 0, typ: 0 },
  'sh-tool-quickadd': { cat: 'Storefront & UX', min: 0, typ: 0 },
  'sh-tool-stickyatc': { cat: 'Sales & conversion', min: 0, typ: 0 },
  'sh-tool-cartdrawer': { cat: 'Sales & conversion', min: 0, typ: 0 },
  'sh-tool-shipbar': { cat: 'Sales & conversion', min: 0, typ: 0 },
  'sh-tool-badges': { cat: 'Storefront & UX', min: 0, typ: 0 },
  'sh-tool-sizechart': { cat: 'Storefront & UX', min: 0, typ: 0 },
  'sh-tool-countdown': { cat: 'Sales & conversion', min: 0, typ: 0 },
  'sh-tool-popup': { cat: 'Marketing & automation', min: 0, typ: 0 },
  'sh-tool-whatsapp': { cat: 'Customer chat & support', min: 0, typ: 0 },
  'sh-tool-pincode': { cat: 'Payments & shipping', min: 0, typ: 0 },
  'sh-tool-restock': { cat: 'Sales & conversion', min: 0, typ: 0 },
  'sh-tool-preorder': { cat: 'Sales & conversion', min: 0, typ: 0 },
  'sh-tool-wishlist': { cat: 'Sales & conversion', min: 0, typ: 0 },
  'sh-tool-bundles': { cat: 'Sales & conversion', min: 0, typ: 0 },
  'sh-tool-tiered': { cat: 'Sales & conversion', min: 0, typ: 0 },
  'sh-tool-giftcards': { cat: 'Sales & conversion', min: 0, typ: 0 },
  'sh-tool-trust': { cat: 'Sales & conversion', min: 0, typ: 0 },
  'sh-tool-abandoned': { cat: 'Marketing & automation', min: 0, typ: 0 },
  'sh-tool-subscriptions': { cat: 'Sales & conversion', min: 0, typ: 0 },
  'sh-tool-referral': { cat: 'Marketing & automation', min: 0, typ: 0 },
  'sh-tool-fastcheckout': { cat: 'Payments & shipping', min: 0, typ: 0 },
  'sh-tool-tracking': { cat: 'Payments & shipping', min: 0, typ: 0 },
  'sh-tool-gstinvoice': { cat: 'Operations', min: 0, typ: 0 },
  'sh-tool-markets': { cat: 'Storefront & UX', min: 0, typ: 0 },
  'sh-tool-language': { cat: 'Storefront & UX', min: 0, typ: 0 },
  'sh-tool-personalise': { cat: 'Storefront & UX', min: 0, typ: 0 },
  'sh-tool-b2b': { cat: 'Operations', min: 0, typ: 0 },
  'sh-tool-marketplace': { cat: 'Operations', min: 0, typ: 0 },
  'sh-tool-booking': { cat: 'Operations', min: 0, typ: 0 },
  'sh-tool-checkout': { cat: 'Payments & shipping', min: 0, typ: 0 },
  'sh-tool-speed': { cat: 'Storefront & UX', min: 0, typ: 0 },
  'sh-tool-pos': { cat: 'Operations', min: 0, typ: 0 },
};

export const META_GOAL_DISPLAY: Record<string, { name: string; kpi: string }> = {
  ecom: { name: 'Sell products online', kpi: 'purchases and ROAS' },
  leads: { name: 'Enquiries & quote requests', kpi: 'qualified leads' },
  whatsapp: { name: 'WhatsApp conversations', kpi: 'qualified chats' },
  local: { name: 'Local calls & visits', kpi: 'calls and enquiries' },
  brand: { name: 'Brand launch & awareness', kpi: 'reach and video views' },
  traffic: { name: 'Website traffic', kpi: 'engaged visits' },
  app: { name: 'App installs', kpi: 'activated users' },
  event: { name: 'Event & webinar sign-ups', kpi: 'registrations' },
  hiring: { name: 'Hiring & applications', kpi: 'qualified applicants' },
  consult: { name: 'High-ticket consultations', kpi: 'booked appointments' },
};

export const AUTO_DISPLAY_META: Record<string, { cat: string; level: string; soft: string }> = {
  'a-leadcrm': { cat: 'Leads & sales', level: 'Low', soft: '₹0–₹3,000' },
  'a-alert': { cat: 'Leads & sales', level: 'Low', soft: '₹0–₹2,500' },
  'a-report': { cat: 'Leads & sales', level: 'Medium', soft: '₹0–₹5,000' },
  'a-waorders': { cat: 'Online store', level: 'Medium', soft: '₹1,000–₹5,000+' },
  'a-abandoned': { cat: 'Online store', level: 'Medium', soft: '₹0–₹5,000+' },
  'a-invoice': { cat: 'Online store', level: 'Medium', soft: '₹500–₹3,000' },
  'a-stock': { cat: 'Online store', level: 'Low', soft: '₹0–₹2,000' },
  'a-booking': { cat: 'Operations', level: 'Medium', soft: '₹500–₹4,000' },
  'a-docs': { cat: 'Operations', level: 'Medium', soft: '₹0–₹3,000' },
  'a-approval': { cat: 'Operations', level: 'Medium', soft: '₹1,000–₹5,000' },
  'a-sync': { cat: 'Operations', level: 'High', soft: '₹1,000–₹10,000+' },
  'a-ai': { cat: 'Operations', level: 'High', soft: '₹2,000–₹15,000+' },
};

export const WEB_DISPLAY_META: Record<string, { goal: string; pages: string; time: string; extra: boolean }> = {
  'w-landing': { goal: 'Turn ad traffic into enquiries', pages: 'One page: offer, proof, benefits, FAQs, form, thank-you page', time: '3–7 days', extra: false },
  'w-business': { goal: 'Credibility and enquiries', pages: 'Up to 6 pages: home, services, about, case studies, contact, blog', time: '1–3 weeks', extra: true },
  'w-corporate': { goal: 'Several service lines, team-managed', pages: 'Up to 15 pages with CMS, blog, forms and SEO foundations', time: '3–6 weeks', extra: true },
};

export const APP_DISPLAY_META: Record<string, { w: [number, number]; soft: string }> = {
  mvp: { w: [3, 8], soft: '₹0–₹8,000' },
  portal: { w: [5, 10], soft: '₹2,000–₹15,000' },
  booking: { w: [6, 12], soft: '₹3,000–₹20,000' },
  internal: { w: [2, 8], soft: '₹1,000–₹12,000' },
  integration: { w: [2, 8], soft: '₹1,000–₹15,000' },
  mobile: { w: [8, 20], soft: '₹2,000–₹20,000' },
  ai: { w: [6, 16], soft: '₹5,000–₹50,000+' },
  saas: { w: [10, 20], soft: '₹5,000–₹40,000' },
  marketplace: { w: [12, 24], soft: '₹8,000–₹50,000' },
};

export function catalogueById(catalogue: CatalogueData): Record<string, CatalogueItem> {
  const map: Record<string, CatalogueItem> = {};
  for (const item of catalogue.items) {
    map[item.id] = item;
  }
  return map;
}

export function extractAfterDot(name: string): string {
  const idx = name.indexOf('·');
  if (idx === -1) return name.trim();
  return name.slice(idx + 1).trim();
}
