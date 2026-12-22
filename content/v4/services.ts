import type { ServiceIconName, SafeIconName } from '@/components/icons';
import type { CollagePhoto, FaqItem } from '@/components/v4/ui';

export type ServiceKey = 'shopify' | 'apps' | 'marketing' | 'automation';

export type ServiceSpec = {
  key: ServiceKey;
  num: string;
  route: string;
  name: string;
  short: string;
  eyebrow: string;
  h1Lead: string;
  h1Highlight: string;
  sub: string;
  heroImages: [CollagePhoto, CollagePhoto, CollagePhoto];
  chips: string[];
  photo: string;
  icon: ServiceIconName;
  who: { title: string; text: string }[];
  gets: { title: string; text: string; icon: SafeIconName }[];
  steps: { title: string; text: string }[];
  faqs: FaqItem[];
  relatedKeys: ServiceKey[];
  seoTitle: string;
  seoDescription: string;
};

export const SERVICES_V4: Record<ServiceKey, ServiceSpec> = {
  shopify: {
    key: 'shopify',
    num: '01',
    route: '/shopify-development',
    name: 'Shopify stores',
    short: 'High-converting Shopify stores built for speed, UPI/COD and growth.',
    eyebrow: 'Shopify Store Development',
    h1Lead: 'Shopify stores built to',
    h1Highlight: 'sell.',
    sub: 'Design, setup and launch of Shopify stores that load fast, look like your brand and make buying easy. Built for Indian D2C with COD, UPI and shipping done right, and for global brands too.',
    heroImages: [
      { src: '/v4/sofa-laptops.jpg', alt: 'Shopify storefront design in progress' },
      { src: '/v4/laptop-chair.jpg', alt: 'Shopify theme build and mobile testing' },
      { src: '/v4/swatches.jpg', alt: 'Brand colour and visual swatches' },
    ],
    chips: [
      'Store design',
      'Theme setup',
      'Products & collections',
      'Payments & COD',
      'Shipping & taxes',
    ],
    photo: '/v4/sofa-laptops.jpg',
    icon: 'store',
    who: [
      {
        title: 'New brands',
        text: 'Launching your first store and want it right the first time.',
      },
      {
        title: 'Marketplace sellers',
        text: 'Selling on Amazon or Flipkart and ready to own your customers.',
      },
      {
        title: 'Growing stores',
        text: 'Your current store is slow, dated or hard to manage.',
      },
    ],
    gets: [
      {
        title: 'Store design',
        text: 'Home, collection and product pages designed around your brand.',
        icon: 'eye',
      },
      {
        title: 'Theme setup',
        text: 'A proven theme customised, or a fully custom build when needed.',
        icon: 'scope',
      },
      {
        title: 'Products & collections',
        text: 'Products, variants, images and collections loaded and organised.',
        icon: 'plan',
      },
      {
        title: 'Payments & COD',
        text: 'Razorpay, UPI, cards and COD rules set up and tested.',
        icon: 'gate',
      },
      {
        title: 'Shipping & taxes',
        text: 'Shipping zones, rates and GST configured correctly.',
        icon: 'check',
      },
      {
        title: 'Speed & SEO basics',
        text: 'Fast pages, clean URLs, meta tags and redirects.',
        icon: 'watch',
      },
      {
        title: 'Apps that matter',
        text: 'Reviews, WhatsApp, upsells: only what you need.',
        icon: 'chat',
      },
      {
        title: 'Handover & training',
        text: 'A recorded walkthrough so your team can run the store.',
        icon: 'key',
      },
    ],
    steps: [
      {
        title: 'Discovery',
        text: 'We look at your products, brand and current store, then agree the scope in writing.',
      },
      {
        title: 'Design',
        text: 'Key pages designed and shared on a preview link for your feedback.',
      },
      {
        title: 'Build',
        text: 'Theme, products, payments, shipping and apps set up on a private store.',
      },
      {
        title: 'Launch',
        text: 'Launch checklist run on real phones, then we go live together.',
      },
    ],
    faqs: [
      {
        q: 'Can you move my store from WooCommerce or another platform?',
        a: 'Yes. We move products, customers and order history where possible, and set up redirects so you keep your search traffic.',
      },
      {
        q: 'Do I need a custom theme?',
        a: 'Usually not. A well-customised proven theme is faster and easier to maintain. We suggest custom work only where it clearly helps sales.',
      },
      {
        q: 'Will I be able to edit the store myself?',
        a: 'Yes. Everything is built so you can change text, images and products yourself, and we record a walkthrough for your team.',
      },
      {
        q: 'Do you set up COD and shipping for India?',
        a: 'Yes: COD rules, pin-code checks, shipping partners and GST, all tested before launch.',
      },
    ],
    relatedKeys: ['apps', 'marketing', 'automation'],
    seoTitle: 'Shopify Store Development Agency in India | adspeek',
    seoDescription:
      'Design, setup and launch of Shopify stores that load fast, look like your brand and handle Indian UPI, COD, shipping and GST cleanly.',
  },
  apps: {
    key: 'apps',
    num: '02',
    route: '/applications',
    name: 'App development',
    short: 'Android and iOS apps your customers keep, linked to your store.',
    eyebrow: 'App Development',
    h1Lead: 'Apps people',
    h1Highlight: 'keep.',
    sub: 'Android and iOS apps for brands and businesses, designed before a line of code is written, and connected to your store, CRM and WhatsApp.',
    heroImages: [
      { src: '/v4/app-hand.jpg', alt: 'Mobile app interface in hand' },
      { src: '/v4/designer-drawing.jpg', alt: 'Clickable prototype sketching' },
      { src: '/v4/team-man.jpg', alt: 'App architecture planning' },
    ],
    chips: [
      'Screens designed first',
      'Android & iOS',
      'Store connection',
      'Push notifications',
      'Logins & payments',
    ],
    photo: '/v4/app-hand.jpg',
    icon: 'app',
    who: [
      {
        title: 'D2C brands',
        text: 'Repeat customers who would order more with an app on their phone.',
      },
      {
        title: 'Service businesses',
        text: 'Bookings, orders or customer accounts that outgrew a website.',
      },
      {
        title: 'Founders with an idea',
        text: 'A first version to test with real users quickly.',
      },
    ],
    gets: [
      {
        title: 'Screens designed first',
        text: 'Every screen designed and clickable before development starts.',
        icon: 'eye',
      },
      {
        title: 'Android & iOS',
        text: 'One codebase for both platforms with React Native.',
        icon: 'scope',
      },
      {
        title: 'Store connection',
        text: 'Products, cart and orders synced with Shopify.',
        icon: 'plan',
      },
      {
        title: 'Push notifications',
        text: 'Order updates, offers and reminders that bring people back.',
        icon: 'chat',
      },
      {
        title: 'Logins & payments',
        text: 'Phone OTP logins, UPI and card payments.',
        icon: 'gate',
      },
      {
        title: 'Admin panel',
        text: 'A simple panel to manage content and orders.',
        icon: 'check',
      },
      {
        title: 'Store listing',
        text: 'App Store and Play Store listing, screenshots and review.',
        icon: 'watch',
      },
      {
        title: 'Aftercare',
        text: 'Fixes and updates after launch.',
        icon: 'key',
      },
    ],
    steps: [
      {
        title: 'Discovery',
        text: 'We agree the users, the must-have features and what can wait.',
      },
      {
        title: 'Design',
        text: 'A clickable prototype you can try on your own phone.',
      },
      {
        title: 'Build',
        text: 'Built in short rounds, each one testable on your phone.',
      },
      {
        title: 'Launch',
        text: 'Store listing, review and a watched release.',
      },
    ],
    faqs: [
      {
        q: 'Should I build an app or improve my website first?',
        a: 'If most of your sales come from first-time buyers, start with the website. Apps pay off when you have repeat customers. We will tell you honestly which fits.',
      },
      {
        q: 'Android, iOS or both?',
        a: 'Both, from one codebase, so you do not pay twice.',
      },
      {
        q: 'Can the app work with my Shopify store?',
        a: 'Yes. Products, cart, checkout and orders stay in sync with Shopify.',
      },
      {
        q: 'Who publishes the app?',
        a: 'We prepare everything and publish under your own developer accounts, so the app is yours.',
      },
    ],
    relatedKeys: ['shopify', 'marketing', 'automation'],
    seoTitle: 'Mobile App Development (iOS & Android) for Brands | adspeek',
    seoDescription:
      'Android and iOS apps for D2C brands and service businesses, prototyped first and connected directly to Shopify, CRM and WhatsApp.',
  },
  marketing: {
    key: 'marketing',
    num: '03',
    route: '/performance-marketing',
    name: 'Performance marketing',
    short: 'Meta and Google campaigns with creatives made in-house.',
    eyebrow: 'Performance Marketing',
    h1Lead: 'Ads that earn their',
    h1Highlight: 'keep.',
    sub: 'Meta and Google campaigns with creatives made in-house, careful testing, and weekly reporting you can actually read.',
    heroImages: [
      { src: '/v4/shoot-tees.jpg', alt: 'Product ad creative shoot' },
      { src: '/v4/create.jpg', alt: 'Ad creative design session' },
      { src: '/v4/wall-lime.jpg', alt: 'High contrast brand campaign' },
    ],
    chips: [
      'Account setup & audit',
      'Creative every month',
      'Meta campaigns',
      'Google campaigns',
      'Testing plan',
    ],
    photo: '/v4/shoot-tees.jpg',
    icon: 'ads',
    who: [
      {
        title: 'New stores',
        text: 'Ready to get first customers without burning budget.',
      },
      {
        title: 'Brands with ads that stalled',
        text: 'Costs went up and nobody can explain why.',
      },
      {
        title: 'Teams without creatives',
        text: 'You need fresh ads every month, not one shoot a year.',
      },
    ],
    gets: [
      {
        title: 'Account setup & audit',
        text: 'Pixel, catalog and account structure checked and fixed first.',
        icon: 'scope',
      },
      {
        title: 'Creative every month',
        text: 'Statics, short videos and UGC-style ads made in-house.',
        icon: 'eye',
      },
      {
        title: 'Meta campaigns',
        text: 'Prospecting and retargeting built to test, then scale.',
        icon: 'plan',
      },
      {
        title: 'Google campaigns',
        text: 'Search, Shopping and Performance Max where they fit.',
        icon: 'gate',
      },
      {
        title: 'Testing plan',
        text: 'Small, clear tests so every rupee teaches us something.',
        icon: 'check',
      },
      {
        title: 'Landing page advice',
        text: 'Fixes on the pages your ads send people to.',
        icon: 'watch',
      },
      {
        title: 'Weekly report',
        text: 'Spend, sales and next steps on one page, in plain words.',
        icon: 'chat',
      },
      {
        title: 'Monthly review',
        text: 'A call to decide what to scale and what to stop.',
        icon: 'key',
      },
    ],
    steps: [
      {
        title: 'Audit',
        text: 'We check tracking, past ads and your store before spending anything.',
      },
      {
        title: 'Plan',
        text: 'Audiences, offers and the first creatives, agreed with you.',
      },
      {
        title: 'Test',
        text: 'Small budgets on several ideas to find what works.',
      },
      {
        title: 'Scale',
        text: 'More budget on winners, new creatives every month.',
      },
    ],
    faqs: [
      {
        q: 'Who pays for the ads?',
        a: 'You pay Meta and Google directly from your own accounts. Our fee is separate and fixed, so we never gain from you spending more.',
      },
      {
        q: 'Do you make the ad creatives?',
        a: 'Yes. Statics, short videos and UGC-style ads are part of the service.',
      },
      {
        q: 'How soon can ads go live?',
        a: 'Usually within a week of getting access to your accounts.',
      },
      {
        q: 'Is there a minimum contract?',
        a: 'No. Marketing runs month to month.',
      },
    ],
    relatedKeys: ['shopify', 'apps', 'automation'],
    seoTitle: 'Performance Marketing & Paid Social Agency | adspeek',
    seoDescription:
      'Meta and Google ad campaigns with in-house static & video creatives, structured testing, and plain-language weekly reporting.',
  },
  automation: {
    key: 'automation',
    num: '04',
    route: '/automation',
    name: 'Automation & tracking',
    short: 'Tracking that agrees with your sales, plus automations that save hours.',
    eyebrow: 'Automation & Tracking',
    h1Lead: 'Numbers you can',
    h1Highlight: 'trust.',
    sub: 'Tracking that agrees with your real sales, and automations that take repetitive work off your team: WhatsApp, CRM, sheets and dashboards.',
    heroImages: [
      { src: '/v4/studio-flatlay.jpg', alt: 'Analytics and tracking workstation' },
      { src: '/v4/laptop-chair.jpg', alt: 'Server-side tracking setup' },
      { src: '/v4/team-man.jpg', alt: 'Attribution audit review' },
    ],
    chips: [
      'Pixel & CAPI',
      'GA4 & GTM',
      'Server-side tracking',
      'WhatsApp flows',
      'Dashboards',
    ],
    photo: '/v4/studio-flatlay.jpg',
    icon: 'auto',
    who: [
      {
        title: 'Brands running ads',
        text: 'Meta, Google and Shopify all show different sales.',
      },
      {
        title: 'Busy teams',
        text: 'Hours lost copying orders, leads and messages by hand.',
      },
      {
        title: 'Founders',
        text: 'No single place to see how the business is doing.',
      },
    ],
    gets: [
      {
        title: 'Pixel & CAPI',
        text: 'Meta pixel and Conversions API set up and deduplicated.',
        icon: 'scope',
      },
      {
        title: 'GA4 & GTM',
        text: 'Clean events, ecommerce tracking and consent mode.',
        icon: 'plan',
      },
      {
        title: 'Server-side tracking',
        text: 'More accurate data that survives ad blockers.',
        icon: 'eye',
      },
      {
        title: 'Sales match check',
        text: 'We compare tracked sales with real orders and fix the gaps.',
        icon: 'gate',
      },
      {
        title: 'WhatsApp flows',
        text: 'Order updates, abandoned carts and COD confirmation.',
        icon: 'chat',
      },
      {
        title: 'CRM & sheets',
        text: 'Leads and orders sent where your team works.',
        icon: 'check',
      },
      {
        title: 'Dashboards',
        text: 'One page with the numbers that matter.',
        icon: 'watch',
      },
      {
        title: 'Documentation',
        text: 'Every setup written down so nothing lives in one head.',
        icon: 'key',
      },
    ],
    steps: [
      {
        title: 'Audit',
        text: 'We map what is tracked today and where the data breaks.',
      },
      {
        title: 'Plan',
        text: 'A list of fixes and automations, agreed with you.',
      },
      {
        title: 'Set up',
        text: 'Built on a test setup first, then switched on.',
      },
      {
        title: 'Verify',
        text: 'Tracked numbers checked against real orders.',
      },
    ],
    faqs: [
      {
        q: 'Why do Meta and Shopify show different sales?',
        a: 'Different counting rules, blocked browsers and missing server events. We set things up so the numbers line up as closely as possible and explain any gap.',
      },
      {
        q: 'Do I need server-side tracking?',
        a: 'If you spend meaningfully on ads, usually yes. It makes the data ads learn from more accurate.',
      },
      {
        q: 'Which tools do you automate with?',
        a: 'Shopify Flow, WhatsApp Business API, Google Sheets, Zapier, Make and custom scripts.',
      },
      {
        q: 'Will it break when we change things?',
        a: 'We document every setup and test it, and you can call us when something changes.',
      },
    ],
    relatedKeys: ['shopify', 'apps', 'marketing'],
    seoTitle: 'Server-Side Tracking, Meta CAPI & WhatsApp Automation | adspeek',
    seoDescription:
      'Meta Pixel & CAPI deduplication, GA4 enhanced ecommerce, WhatsApp COD/cart automation, and founder dashboards.',
  },
};

export const SERVICES_LIST: ServiceSpec[] = [
  SERVICES_V4.shopify,
  SERVICES_V4.apps,
  SERVICES_V4.marketing,
  SERVICES_V4.automation,
];
