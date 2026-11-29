'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/shared/Button';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/motion/gsap';

export interface BriefState {
  type: string;
  catalogue: string;
  pages: string[];
  integrations: string[];
  automations: string[];
}

export const ShopifyBriefBuilder: React.FC = () => {
  const router = useRouter();
  const builderRef = useRef<HTMLDivElement>(null);
  const mobileBarRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  const [brief, setBrief] = useState<BriefState>({
    type: 'New store build',
    catalogue: '20–100 products',
    pages: ['Homepage', 'Product page', 'Collection page', 'Cart & checkout'],
    integrations: ['Payment gateways', 'Shipping & logistics'],
    automations: ['Abandoned cart recovery', 'COD confirmation'],
  });

  const totalSelected =
    1 + 1 + brief.pages.length + brief.integrations.length + brief.automations.length;
  const prevCount = useRef(totalSelected);

  React.useEffect(() => {
    if (countRef.current && prevCount.current !== totalSelected) {
      gsap.fromTo(countRef.current, { y: -10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25, ease: 'back.out(2)' });
      prevCount.current = totalSelected;
    }
  }, [totalSelected]);

  useGSAP(
    () => {
      const builder = builderRef.current;
      const bar = mobileBarRef.current;
      if (!builder) return;

      const mm = gsap.matchMedia();

      // Mobile: steps stagger in + sticky bar slides in/out on viewport enter/leave
      mm.add('(max-width: 1023px)', () => {
        const stepCards = builder.querySelectorAll<HTMLElement>('.brief-step');
        if (stepCards.length > 0) {
          gsap.fromTo(
            stepCards,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              stagger: 0.08,
              ease: 'power3.out',
              immediateRender: false,
              scrollTrigger: {
                trigger: builder,
                start: 'top 85%',
                once: true,
              },
            }
          );
        }

        if (bar) {
          ScrollTrigger.create({
            trigger: builder,
            start: 'top 80%',
            end: 'bottom 20%',
            onEnter: () => gsap.to(bar, { yPercent: 0, duration: 0.35, ease: 'power3.out' }),
            onLeave: () => gsap.to(bar, { yPercent: 120, duration: 0.3, ease: 'power2.in' }),
            onEnterBack: () => gsap.to(bar, { yPercent: 0, duration: 0.35, ease: 'power3.out' }),
            onLeaveBack: () => gsap.to(bar, { yPercent: 120, duration: 0.3, ease: 'power2.in' }),
          });
        }
      });
    },
    { scope: builderRef }
  );

  const types = [
    { title: 'New store build', desc: 'From first design to first sale on OS 2.0' },
    { title: 'Store redesign', desc: 'Improve look, speed and checkout flow' },
    { title: 'Platform migration', desc: 'Move from WooCommerce, Magento or Wix' },
    { title: 'Headless build', desc: 'Custom Hydrogen / Next.js frontend' },
  ];

  const catalogues = ['1–20 products', '20–100 products', '100–500 products', '500+ products'];

  const pagesList = [
    'Homepage',
    'Product page',
    'Collection page',
    'Cart & checkout',
    'About & story',
    'Custom landing pages',
  ];

  const integrationsList = [
    'Payment gateways',
    'Shipping & logistics',
    'ERP / Inventory',
    'Reviews & UGC',
    'WhatsApp notifications',
    'Multi-currency',
  ];

  const automationsList = [
    'Abandoned cart recovery',
    'COD confirmation',
    'Low-stock alerts',
    'Order status updates',
  ];

  const toggleArrayItem = (category: 'pages' | 'integrations' | 'automations', item: string) => {
    setBrief((prev) => {
      const exists = prev[category].includes(item);
      return {
        ...prev,
        [category]: exists
          ? prev[category].filter((x) => x !== item)
          : [...prev[category], item],
      };
    });
  };

  const handleSendBrief = () => {
    const summaryText = `Brief Summary:
- Type: ${brief.type}
- Catalogue: ${brief.catalogue}
- Pages (${brief.pages.length}): ${brief.pages.join(', ')}
- Integrations (${brief.integrations.length}): ${brief.integrations.join(', ')}
- Automations (${brief.automations.length}): ${brief.automations.join(', ')}`;

    const encoded = encodeURIComponent(summaryText);
    router.push(`/contact?brief=${encoded}`);
  };

  return (
    <div ref={builderRef} className="relative grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-8 items-start">
      {/* 5 Steps Left Column */}
      <div className="flex flex-col gap-3.5">
        {/* Step 1 */}
        <div className="brief-step bg-white rounded-[20px] p-6 sm:p-7 border border-line">
          <header className="flex justify-between items-baseline gap-4 mb-4">
            <h3 className="text-[22px] sm:text-[24px] font-medium tracking-tight text-ink m-0">
              1. What are we building?
            </h3>
            <span className="text-[13px] text-muted">Single choice</span>
          </header>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {types.map((t) => {
              const selected = brief.type === t.title;
              return (
                <button
                  type="button"
                  key={t.title}
                  onClick={() => setBrief((prev) => ({ ...prev, type: t.title }))}
                  className={`text-left p-4 rounded-[14px] border transition-all cursor-pointer ${
                    selected
                      ? 'bg-ink text-white border-ink'
                      : 'bg-paper text-ink border-line hover:border-ink/40'
                  }`}
                >
                  <span className="block text-[15px] font-semibold">{t.title}</span>
                  <small className={`block text-[12px] mt-1 ${selected ? 'text-[#9A9F96]' : 'text-muted'}`}>
                    {t.desc}
                  </small>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2 */}
        <div className="brief-step bg-white rounded-[20px] p-6 sm:p-7 border border-line">
          <header className="flex justify-between items-baseline gap-4 mb-4">
            <h3 className="text-[22px] sm:text-[24px] font-medium tracking-tight text-ink m-0">
              2. Catalogue size
            </h3>
            <span className="text-[13px] text-muted">Single choice</span>
          </header>
          <div className="flex flex-wrap gap-2">
            {catalogues.map((cat) => {
              const selected = brief.catalogue === cat;
              return (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setBrief((prev) => ({ ...prev, catalogue: cat }))}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full text-[14px] font-medium border transition-all cursor-pointer ${
                    selected
                      ? 'bg-ink text-white border-ink'
                      : 'bg-paper text-ink border-line hover:border-ink/40'
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full border ${
                      selected ? 'bg-accent border-accent' : 'border-muted bg-transparent'
                    }`}
                  />
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3 */}
        <div className="brief-step bg-white rounded-[20px] p-6 sm:p-7 border border-line">
          <header className="flex justify-between items-baseline gap-4 mb-4">
            <h3 className="text-[22px] sm:text-[24px] font-medium tracking-tight text-ink m-0">
              3. Store pages
            </h3>
            <span className="text-[13px] text-muted">Multi-choice</span>
          </header>
          <div className="flex flex-wrap gap-2">
            {pagesList.map((pg) => {
              const selected = brief.pages.includes(pg);
              return (
                <button
                  type="button"
                  key={pg}
                  onClick={() => toggleArrayItem('pages', pg)}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-[18px] rounded-full text-[14px] font-medium border transition-all cursor-pointer ${
                    selected
                      ? 'bg-ink text-white border-ink'
                      : 'bg-paper text-ink border-line hover:border-ink/40'
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full border ${
                      selected ? 'bg-accent border-accent' : 'border-muted bg-transparent'
                    }`}
                  />
                  <span>{pg}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 4 */}
        <div className="brief-step bg-white rounded-[20px] p-6 sm:p-7 border border-line">
          <header className="flex justify-between items-baseline gap-4 mb-4">
            <h3 className="text-[22px] sm:text-[24px] font-medium tracking-tight text-ink m-0">
              4. Key integrations
            </h3>
            <span className="text-[13px] text-muted">Multi-choice</span>
          </header>
          <div className="flex flex-wrap gap-2">
            {integrationsList.map((ig) => {
              const selected = brief.integrations.includes(ig);
              return (
                <button
                  type="button"
                  key={ig}
                  onClick={() => toggleArrayItem('integrations', ig)}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-[18px] rounded-full text-[14px] font-medium border transition-all cursor-pointer ${
                    selected
                      ? 'bg-ink text-white border-ink'
                      : 'bg-paper text-ink border-line hover:border-ink/40'
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full border ${
                      selected ? 'bg-accent border-accent' : 'border-muted bg-transparent'
                    }`}
                  />
                  <span>{ig}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 5 */}
        <div className="brief-step bg-white rounded-[20px] p-6 sm:p-7 border border-line">
          <header className="flex justify-between items-baseline gap-4 mb-4">
            <h3 className="text-[22px] sm:text-[24px] font-medium tracking-tight text-ink m-0">
              5. Automated flows
            </h3>
            <span className="text-[13px] text-muted">Multi-choice</span>
          </header>
          <div className="flex flex-wrap gap-2">
            {automationsList.map((at) => {
              const selected = brief.automations.includes(at);
              return (
                <button
                  type="button"
                  key={at}
                  onClick={() => toggleArrayItem('automations', at)}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-[18px] rounded-full text-[14px] font-medium border transition-all cursor-pointer ${
                    selected
                      ? 'bg-ink text-white border-ink'
                      : 'bg-paper text-ink border-line hover:border-ink/40'
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full border ${
                      selected ? 'bg-accent border-accent' : 'border-muted bg-transparent'
                    }`}
                  />
                  <span>{at}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sticky Summary Panel (Right Column) */}
      <div className="lg:sticky lg:top-[96px] bg-ink text-white rounded-[20px] p-6 sm:p-7 flex flex-col gap-5 border border-white/10 shadow-xl">
        <h3 className="text-[24px] font-medium tracking-tight m-0 text-white">Your store brief</h3>

        <dl className="m-0 divide-y divide-[#2A2D27] text-[15px]">
          <div className="flex justify-between py-3">
            <dt className="text-[#9A9F96]">Type</dt>
            <dd className="m-0 font-semibold text-right">{brief.type}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-[#9A9F96]">Catalogue</dt>
            <dd className="m-0 font-semibold text-right">{brief.catalogue}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-[#9A9F96]">Pages</dt>
            <dd className="m-0 font-semibold">{brief.pages.length} selected</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-[#9A9F96]">Integrations</dt>
            <dd className="m-0 font-semibold">{brief.integrations.length} selected</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-[#9A9F96]">Automations</dt>
            <dd className="m-0 font-semibold">{brief.automations.length} selected</dd>
          </div>
        </dl>

        <p className="m-0 text-[13px] leading-relaxed text-[#9A9F96]">
          No pricing shown here. We review every brief individually and reply within 24 hours with a scope &amp; fixed estimate.
        </p>

        <Button onClick={handleSendBrief} variant="light" className="w-full justify-between mt-2">
          Send my brief
        </Button>
      </div>

      {/* Mobile Sticky Bar */}
      <div
        ref={mobileBarRef}
        className="lg:hidden fixed bottom-4 left-4 right-4 z-40 bg-ink text-white rounded-full p-2 pl-5 pr-2 flex items-center justify-between shadow-2xl border border-white/20 translate-y-[120%]"
      >
        <span className="text-[14px] font-medium flex items-center gap-1.5 overflow-hidden">
          <span ref={countRef} className="inline-block tabular-nums font-semibold text-accent">
            {totalSelected}
          </span>
          <span>selected</span>
        </span>
        <Button onClick={handleSendBrief} variant="light" className="!min-h-[40px] !text-[13px] !px-4">
          Send my brief
        </Button>
      </div>
    </div>
  );
};

export default ShopifyBriefBuilder;
