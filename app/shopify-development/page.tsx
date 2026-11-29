import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import Button from '@/components/shared/Button';
import BigCard from '@/components/shared/BigCard';
import FaqAccordion from '@/components/shared/FaqAccordion';
import CtaBand from '@/components/shared/CtaBand';
import ShopifyBriefBuilder from '@/components/shopify/v2/ShopifyBriefBuilder';
import ShopifyWorkGallery from '@/components/shopify/v2/ShopifyWorkGallery';
import portfolioData from '@/data/portfolio.json';

export const metadata: Metadata = {
  title: 'Shopify Store Development & Custom Themes — adspeek Gurugram',
  description:
    'Custom Shopify 2.0 & Plus theme development, migrations from WooCommerce or Magento, headless builds, speed optimization, and CRO for direct-to-consumer brands.',
  alternates: {
    canonical: 'https://www.adspeek.in/shopify-development/',
  },
};

export default function ShopifyDevelopmentPage() {
  const publishedStores = (portfolioData as Array<{
    id: string;
    name: string;
    url: string;
    platform: string;
    role: string;
    desktop: string;
    published?: boolean;
  }>).filter((s) => s.published !== false);

  const waysWeWork = [
    {
      num: '(01)',
      title: 'New store build',
      desc: 'From first design to first sale, built on Online Store 2.0 with custom sections your team can edit.',
    },
    {
      num: '(02)',
      title: 'Move to Shopify',
      desc: 'Clean migration from WooCommerce, Magento or custom setups without losing SEO rank, customer data or URL authority.',
    },
    {
      num: '(03)',
      title: 'Store redesign',
      desc: 'Improve your brand perception, mobile page speed and checkout conversion rate with a restructured user journey.',
    },
    {
      num: '(04)',
      title: 'Headless Shopify',
      desc: 'Hydrogen and Next.js frontends connected to Shopify checkout for extreme sub-second speed and global performance.',
    },
  ];

  const includes = [
    {
      title: 'Mobile-first design',
      desc: 'Designed on phone viewports first where 80%+ of direct-to-consumer traffic converts.',
    },
    {
      title: 'Core Web Vitals optimized',
      desc: 'Green scores on Google PageSpeed with optimized asset delivery and zero script bloat.',
    },
    {
      title: 'Tracking & analytics ready',
      desc: 'Meta Conversions API, Pixel, GA4 ecommerce, and WhatsApp event routing pre-wired.',
    },
    {
      title: 'Handover & video training',
      desc: 'Complete walkthrough videos and documentation so your team owns every page.',
    },
  ];

  const steps = [
    {
      step: 'Step 1',
      title: 'Discovery & Scope',
      desc: 'We map your catalogue, inventory rules, checkout flow and integrations in a fixed scope.',
    },
    {
      step: 'Step 2',
      title: 'UI Design & Wireframes',
      desc: 'Homepage, PDP, collection filters and custom cart flows designed desktop and mobile.',
    },
    {
      step: 'Step 3',
      title: 'Theme Engineering',
      desc: 'Clean Liquid 2.0 components, schema settings, dynamic blocks and third-party apps.',
    },
    {
      step: 'Step 4',
      title: 'QA & Launch Checklist',
      desc: 'Redirects, payment gateways, live tax rules, and email confirmations checked before launch.',
    },
  ];

  const faqs = [
    {
      q: 'How long does a custom Shopify store take to build?',
      a: 'A standard custom Shopify 2.0 build takes 3 to 6 weeks from discovery to launch. Headless or complex enterprise builds with custom ERP integrations take 6 to 10 weeks.',
    },
    {
      q: 'Will my team be able to edit sections without code?',
      a: 'Yes. Every section is built with Shopify Online Store 2.0 schema blocks, so you can reorder sections, change copy, swap banners, and add products directly in the visual theme editor.',
    },
    {
      q: 'Can you migrate our products, customers, and order history?',
      a: 'Yes. We migrate your product catalogue, variants, customer records, order history, and handle 301 redirects to ensure your organic Google rankings are protected.',
    },
    {
      q: 'Do you work on Shopify Plus or standard Shopify?',
      a: 'Both. We build for brands on Shopify Basic, Grow, Advanced, and Shopify Plus (including customized checkout extensions, Multipass, and B2B wholesale portals).',
    },
    {
      q: 'What happens after launch?',
      a: 'We provide 30 days of post-launch hypercare to monitor orders, tracking, and speed. After that, we offer ongoing monthly retainer support, CRO, and performance marketing.',
    },
    {
      q: 'How do you charge?',
      a: 'All project builds are scoped with fixed milestone-based pricing agreed before work begins. No hidden hourly surprises.',
    },
  ];

  return (
    <>
      {/* 1. Page Hero */}
      <div className="px-2 sm:px-3 pt-2 sm:pt-3">
        <section
          data-section="hero"
          className="relative bg-night text-white rounded-[22px] sm:rounded-[28px] p-6 sm:p-10 lg:p-12 overflow-hidden isolate grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-10 min-h-0 lg:min-h-[640px]"
        >
          <div className="flex flex-col justify-between gap-8 sm:gap-10">
            <div>
              <span className="lbl text-[#9A9F96]">(01 / Services)</span>
              <h1
                data-anim="split-lines"
                className="text-[52px] sm:text-[84px] lg:text-[112px] font-semibold leading-[0.9] tracking-[-0.055em] my-5"
              >
                Shopify stores
                <span className="serif block text-accent italic font-normal text-[0.95em]">
                  that sell.
                </span>
              </h1>
              <p className="text-[17px] sm:text-[20px] leading-[1.4] tracking-[-0.02em] text-[#B8BCB3] max-w-[500px] m-0">
                Custom themes, headless storefronts and migrations,{' '}
                <b className="text-white font-medium">built to load fast and sell.</b> Designed on
                phones first, where your shoppers actually browse.
              </p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <Button href="/contact" variant="dark" className="!bg-white !text-ink hover:!bg-[#f0f0eb]">
                Start a project
              </Button>
              <Button href="#builder" variant="ghost">
                Build your store
              </Button>
            </div>
          </div>

          {/* Right Hero Collage & Fact Tiles */}
          <div className="flex flex-col justify-between gap-6">
            <div className="relative h-[280px] sm:h-[340px] lg:h-[380px] rounded-[18px] overflow-hidden bg-white/5 border border-white/10 shadow-2xl p-3">
              <div
                data-anim="img-reveal"
                className="absolute left-0 top-[6%] w-[78%] aspect-[16/10] rounded-[12px] overflow-hidden shadow-2xl z-10 border border-white/10"
              >
                <img
                  src="/portfolio/stance-desktop.jpg"
                  alt="Stance storefront preview"
                  className="w-full h-full object-cover"
                />
              </div>
              <div
                data-anim="img-reveal"
                className="absolute right-2 bottom-[4%] w-[62%] aspect-[16/10] rounded-[12px] overflow-hidden shadow-2xl z-20 border-[4px] border-night"
              >
                <img
                  src="/portfolio/miamour-desktop.jpg"
                  alt="Mi Amour storefront preview"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <ul data-anim="stagger" className="list-none m-0 p-0 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[14px]">
              <li className="bg-white/[0.06] border border-white/10 rounded-[14px] p-4">
                <b className="block text-[17px] font-medium tracking-tight text-white mb-1">
                  2.4&times; faster
                </b>
                <span className="text-[#9A9F96] text-[13px] leading-relaxed block">
                  than off-the-shelf commercial themes
                </span>
              </li>
              <li className="bg-white/[0.06] border border-white/10 rounded-[14px] p-4">
                <b className="block text-[17px] font-medium tracking-tight text-white mb-1">
                  100% bespoke
                </b>
                <span className="text-[#9A9F96] text-[13px] leading-relaxed block">
                  Liquid 2.0 or headless Hydrogen builds
                </span>
              </li>
            </ul>
          </div>
        </section>
      </div>

      {/* 2. Four Ways We Work with 03-design-desk side image (U3) */}
      <section className="wrap py-16 sm:py-20 lg:py-28" data-section="types">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-end mb-10 lg:mb-14">
          <div>
            <span className="lbl text-muted">(How we build)</span>
            <h2 className="serif text-[36px] sm:text-[48px] lg:text-[64px] leading-[0.95] tracking-[-0.05em] font-normal text-ink mt-2 mb-0">
              Four ways we work with <em className="text-muted">Shopify.</em>
            </h2>
          </div>
          <div data-anim="img-reveal" className="relative h-[110px] rounded-[16px] overflow-hidden bg-[#E7E9E1] shadow-sm">
            <Image
              src="/images/lifestyle/03-design-desk.jpg"
              alt="Design desk with theme prototypes and responsive layouts"
              fill
              sizes="360px"
              className="object-cover"
            />
          </div>
        </div>

        <div data-anim="stagger" className="divide-y divide-line border-b border-line">
          {waysWeWork.map((way) => (
            <div
              key={way.num}
              className="grid grid-cols-1 sm:grid-cols-[120px_minmax(0,1fr)] lg:grid-cols-[200px_minmax(0,1fr)_320px] gap-2 sm:gap-6 lg:gap-8 items-start py-8 lg:py-10 border-t border-line group"
            >
              <span className="lbl text-muted pt-1">{way.num}</span>
              <h3
                data-anim="split-lines"
                className="text-[36px] sm:text-[56px] lg:text-[76px] leading-[0.92] tracking-[-0.055em] font-medium text-ink m-0 group-hover:text-forest transition-colors"
              >
                {way.title}
              </h3>
              <p className="text-[15px] sm:text-[16px] leading-[1.5] text-muted m-0 sm:col-start-2 lg:col-start-3 pt-2">
                {way.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Recent Shopify Work (Rail) */}
      <section className="wrap pb-16 sm:pb-20 lg:pb-28" data-section="stores">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 mb-8">
          <div>
            <span className="lbl text-muted">(Selected work)</span>
            <h2 className="serif text-[36px] sm:text-[48px] lg:text-[64px] leading-[0.95] tracking-[-0.05em] font-normal text-ink mt-2 mb-0">
              Recent Shopify <em className="text-muted">storefronts.</em>
            </h2>
          </div>
          <Button href="/work" variant="dark">
            All work
          </Button>
        </div>

        <ShopifyWorkGallery stores={publishedStores} />
      </section>

      {/* 4. Build Your Store (Interactive Brief Builder) */}
      <section className="wrap py-16 sm:py-20 lg:py-28" id="builder" data-section="builder">
        <div className="mb-10 lg:mb-14">
          <span className="lbl text-muted">(Brief builder)</span>
          <h2 className="serif text-[36px] sm:text-[48px] lg:text-[64px] leading-[0.95] tracking-[-0.05em] font-normal text-ink mt-2 mb-0">
            Build your store <em className="text-muted">brief.</em>
          </h2>
          <p className="text-[15px] sm:text-[16px] text-muted mt-3 mb-0 max-w-[600px]">
            Choose what you need across pages, catalogue and integrations. Send it to us in one click
            for a scope breakdown and fixed estimate.
          </p>
        </div>

        <ShopifyBriefBuilder />
      </section>

      {/* 5. Every Store Includes (Strip4) */}
      <section className="wrap py-14 lg:py-20" data-section="included">
        <span className="lbl text-muted block mb-6">(Standards)</span>
        <div data-anim="stagger" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 pt-6 border-t border-ink">
          {includes.map((inc, i) => (
            <div key={i} className="pr-4">
              <strong className="block text-[20px] sm:text-[22px] font-medium tracking-tight text-ink mb-2 leading-tight">
                {inc.title}
              </strong>
              <span className="text-[14px] leading-relaxed text-muted block">{inc.desc}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 6. From Brief to First Order (Strip4) */}
      <section className="wrap py-14 lg:py-20" data-section="process">
        <span className="lbl text-muted block mb-6">(Execution)</span>
        <div data-anim="stagger" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 pt-6 border-t border-ink">
          {steps.map((st, i) => (
            <div key={i} className="pr-4">
              <em className="lbl block not-italic text-[13px] text-muted mb-4">{st.step}</em>
              <strong className="block text-[20px] sm:text-[22px] font-medium tracking-tight text-ink mb-2 leading-tight">
                {st.title}
              </strong>
              <span className="text-[14px] leading-relaxed text-muted block">{st.desc}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 7. FAQ */}
      <section className="wrap py-16 sm:py-20 lg:py-28" data-section="faq">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-10 lg:gap-14 items-start">
          <div>
            <span className="lbl text-muted">(Questions)</span>
            <h2 className="serif text-[36px] sm:text-[48px] lg:text-[64px] leading-[0.95] tracking-[-0.05em] font-normal text-ink mt-2 mb-0">
              Frequently asked <em className="text-muted">questions.</em>
            </h2>
          </div>
          <FaqAccordion items={faqs} />
        </div>
      </section>

      {/* 8. CTA Band */}
      <CtaBand
        label="(Start a project)"
        heading={
          <>
            Ready for a store that <em className="italic">sells?</em>
          </>
        }
        description="Tell us about your brand, catalogue size and timeline. We'll reply within 12 hours with an estimate and next steps."
        primaryButtonText="Start a project"
        primaryButtonHref="/contact"
        secondaryButtonText="WhatsApp us"
        secondaryButtonHref="https://wa.me/918796279223"
      />
    </>
  );
}
