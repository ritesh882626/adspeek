'use client';

import React, { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/motion/gsap';
import SectionHead from '@/components/shared/SectionHead';
import Button from '@/components/shared/Button';

export const HomeAutomation: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);

  const flows = [
    {
      num: '01',
      when: 'COD order placed',
      then: 'WhatsApp confirmation sent',
      result: 'Unconfirmed orders held, fewer returns',
    },
    {
      num: '02',
      when: 'Cart abandoned',
      then: 'WhatsApp + email reminder',
      result: 'Checkout recovered',
    },
    {
      num: '03',
      when: 'Stock runs low',
      then: 'Team alerted on WhatsApp',
      result: 'Reorder sheet updated',
    },
    {
      num: '04',
      when: 'New lead submitted',
      then: 'Scored and routed',
      result: 'Quote sent from Sheets',
    },
  ];

  const tools = ['WhatsApp Business API', 'Shopify Flow', 'Google Sheets', 'Apps Script', 'Webhooks'];

  useGSAP(
    () => {
      const el = containerRef.current;
      if (!el) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;

      const flowRows = el.querySelectorAll<HTMLElement>('.flow-row');

      if (window.matchMedia('(min-width: 1024px)').matches) {
        // Desktop pinned flow sequence
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top 70%',
            once: true,
          },
        });

        tl.fromTo(
          flowRows,
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, stagger: 0.15, ease: 'expo.out' }
        );
      }
    },
    { scope: containerRef }
  );

  return (
    <section ref={containerRef} className="wrap py-16 sm:py-20 lg:py-28" id="automation" data-section="automation">
      <div className="bg-forest text-white rounded-[22px] sm:rounded-[28px] p-6 sm:p-10 lg:p-14">
        <SectionHead
          label="(03)"
          word="Automate."
          sub="the work nobody should do by hand"
          description="Order confirmations, cart reminders, stock alerts and lead follow-ups that run on their own."
          className="!border-white/10 [&_.lbl]:!text-[#A8C2B6] [&_.sh-word]:!text-white [&_.serif]:!text-[#A8C2B6] [&_p]:!text-[#A8C2B6]"
        />

        {/* 4 Flow Rows */}
        <div className="flex flex-col gap-3 my-8">
          {flows.map((flow) => (
            <div
              key={flow.num}
              className="flow-row grid grid-cols-1 lg:grid-cols-[50px_minmax(0,1fr)_60px_minmax(0,1fr)_60px_minmax(0,1.2fr)] items-center bg-white/[0.06] border border-white/10 rounded-[16px] p-4 lg:px-6 lg:py-3.5 gap-3 lg:gap-0"
            >
              <span className="text-[13px] font-mono text-[#A8C2B6]">{flow.num}</span>

              {/* When Pill */}
              <div className="bg-white/[0.08] rounded-full py-3 px-5 text-center text-[15px] sm:text-[17px] font-medium tracking-tight">
                <small className="block text-[11px] uppercase tracking-wider text-[#A8C2B6] font-medium mb-0.5">
                  When
                </small>
                <span>{flow.when}</span>
              </div>

              {/* Wire 1 */}
              <div className="hidden lg:flex items-center justify-center px-1">
                <span className="relative w-full h-[1px] bg-white/35 block">
                  <span className="absolute right-0 top-[-3px] w-1.5 h-1.5 rounded-full bg-white block" />
                </span>
              </div>

              {/* Then Pill */}
              <div className="bg-white/[0.08] rounded-full py-3 px-5 text-center text-[15px] sm:text-[17px] font-medium tracking-tight">
                <small className="block text-[11px] uppercase tracking-wider text-[#A8C2B6] font-medium mb-0.5">
                  Then
                </small>
                <span>{flow.then}</span>
              </div>

              {/* Wire 2 */}
              <div className="hidden lg:flex items-center justify-center px-1">
                <span className="relative w-full h-[1px] bg-white/35 block">
                  <span className="absolute right-0 top-[-3px] w-1.5 h-1.5 rounded-full bg-white block" />
                </span>
              </div>

              {/* Result Pill */}
              <div className="bg-accent text-ink rounded-full py-3 px-5 text-center text-[15px] sm:text-[17px] font-medium tracking-tight">
                <small className="block text-[11px] uppercase tracking-wider text-[#3B4A1A] font-semibold mb-0.5">
                  Result
                </small>
                <span>{flow.result}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Tools Chips & CTA */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mt-10 pt-8 border-t border-white/10">
          <div className="flex flex-wrap gap-2">
            {tools.map((t, idx) => (
              <span
                key={idx}
                className="border border-white/20 rounded-full px-3.5 py-2 text-[13px] text-[#DCE7E1]"
              >
                {t}
              </span>
            ))}
          </div>
          <Button href="/contact" variant="light" className="self-start sm:self-auto">
            Automate my store
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HomeAutomation;
