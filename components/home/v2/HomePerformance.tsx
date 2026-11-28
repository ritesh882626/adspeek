'use client';

import React, { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import SectionHead from '@/components/shared/SectionHead';
import Button from '@/components/shared/Button';

export const HomePerformance: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);

  const adRows = [
    { key: 'Meta Ads', val: 'Facebook · Instagram · Advantage+' },
    { key: 'Google Ads', val: 'Search · Shopping · Performance Max' },
    { key: 'Creative testing', val: 'Statics, UGC, video hooks' },
    { key: 'Tracking', val: 'Pixel · Conversions API · GA4' },
    { key: 'Reporting', val: 'Weekly, in plain language' },
  ];

  useGSAP(
    () => {
      const el = containerRef.current;
      if (!el) return;

      const path = el.querySelector<SVGPathElement>('.perf-accent-path');
      if (!path) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;

      gsap.fromTo(
        path,
        { drawSVG: '0%' },
        {
          drawSVG: '100%',
          duration: 1.6,
          ease: 'power2.inOut',
          scrollTrigger: {
            trigger: el,
            start: 'top 75%',
            once: true,
          },
        }
      );
    },
    { scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      className="wrap pb-16 sm:pb-20 lg:pb-28"
      id="performance"
      data-section="performance"
    >
      <SectionHead
        label="(04)"
        word="Ads."
        sub="performance marketing"
        description="Meta and Google ads run by the same team that built your store, so tracking, pages and ads all line up."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)_minmax(0,1fr)] gap-3.5 items-stretch">
        {/* Card 1: Sample Ad Layout */}
        <div className="bg-card rounded-[20px] p-4 sm:p-5 border border-line flex flex-col justify-between gap-3.5">
          <div className="flex items-center gap-2.5">
            <i className="w-8 h-8 rounded-full bg-ink block flex-shrink-0" aria-hidden="true" />
            <div>
              <b className="block text-[14px] font-semibold text-ink leading-tight">[Brand name]</b>
              <small className="block text-[12px] text-muted leading-tight">Sponsored</small>
            </div>
          </div>

          <div className="flex-1 min-h-[220px] sm:min-h-[260px] rounded-[14px] overflow-hidden bg-gradient-to-br from-[#D9C7B3] to-[#8C5A3C] p-4 flex items-end">
            <span className="bg-white/95 rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-ink shadow-sm">
              [Ad creative]
            </span>
          </div>

          <div className="flex justify-between items-center bg-[#F0F1EC] rounded-[10px] p-3 text-[14px]">
            <span className="text-ink font-medium">[Offer line]</span>
            <b className="bg-ink text-white rounded-full px-3 py-1.5 text-[12px] font-semibold">
              Shop now
            </b>
          </div>
        </div>

        {/* Card 2: Performance Chart */}
        <div className="bg-ink text-white rounded-[20px] p-5 sm:p-6 flex flex-col justify-between gap-6">
          <header className="flex justify-between items-center text-[13px] text-[#8E9389]">
            <b className="text-white font-medium">Purchases from ads</b>
            <span>Last 90 days &middot; [client]</span>
          </header>

          <div className="relative h-[200px] sm:h-[220px] border-b border-[#2A2D27]">
            <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden="true">
              <path
                className="perf-accent-path"
                d="M0,180 C40,176 60,160 100,150 S160,140 200,112 S270,90 300,70 S360,40 400,22"
                fill="none"
                stroke="var(--accent, #C8F03C)"
                strokeWidth="2.5"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d="M0,190 C60,186 120,178 200,170 S320,160 400,150"
                fill="none"
                stroke="#3A3E36"
                strokeWidth="2"
                strokeDasharray="5 6"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#2A2D27]">
            <div>
              <b className="block text-[24px] sm:text-[28px] font-semibold text-white tracking-tight">[X]&times;</b>
              <small className="block text-[11px] sm:text-[12px] text-[#8E9389] leading-tight">
                Return on ad spend
              </small>
            </div>
            <div>
              <b className="block text-[24px] sm:text-[28px] font-semibold text-white tracking-tight">[X]%</b>
              <small className="block text-[11px] sm:text-[12px] text-[#8E9389] leading-tight">
                Lower cost per order
              </small>
            </div>
            <div>
              <b className="block text-[24px] sm:text-[28px] font-semibold text-white tracking-tight">[X]</b>
              <small className="block text-[11px] sm:text-[12px] text-[#8E9389] leading-tight">
                Orders from ads
              </small>
            </div>
          </div>
        </div>

        {/* Card 3: Rows & Plan my ads CTA */}
        <div className="md:col-span-2 lg:col-span-1 bg-card rounded-[20px] p-5 sm:p-6 border border-line flex flex-col justify-between gap-6">
          <ul className="divide-y divide-line list-none m-0 p-0">
            {adRows.map((row, i) => (
              <li key={i} className="py-3 flex flex-col gap-0.5">
                <span className="font-semibold text-ink text-[16px] sm:text-[17px]">{row.key}</span>
                <span className="text-muted text-[13px]">{row.val}</span>
              </li>
            ))}
          </ul>

          <Button href="/contact" variant="dark" className="self-start">
            Plan my ads
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HomePerformance;
