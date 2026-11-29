'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import Button from '@/components/shared/Button';
import { gsap, useGSAP } from '@/lib/motion/gsap';

export const HomeAbout: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add('(max-width: 1023px)', () => {
        const rules = section.querySelectorAll<HTMLElement>('.wwd-rule');
        const items = section.querySelectorAll<HTMLElement>('.wwd-content');

        rules.forEach((rule, idx) => {
          const item = items[idx];
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: rule,
              start: 'top 88%',
              once: true,
            },
          });

          tl.fromTo(
            rule,
            { scaleX: 0 },
            { scaleX: 1, duration: 0.4, ease: 'power2.out' }
          );

          if (item) {
            tl.fromTo(
              item,
              { y: 16, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' },
              '-=0.1'
            );
          }
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="wrap py-16 sm:py-20 lg:py-28" data-section="about">
      {/* Top 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-8 lg:gap-14 pb-12 lg:pb-16 border-b border-line">
        {/* Left Column: Statement */}
        <div className="lg:pr-12 lg:border-r lg:border-line">
          <span className="lbl text-muted block mb-4">(About adspeek)</span>
          <p
            data-anim="words"
            className="text-[31px] sm:text-[40px] lg:text-[50px] leading-[1.08] lg:leading-[1.04] font-medium tracking-[-0.045em] text-ink m-0"
          >
            A Shopify-first studio in Gurugram.{' '}
            <span className="text-dim">We design and build stores,</span> the apps around them,{' '}
            <span className="text-dim">and the automations and ads that</span> keep orders coming in.
          </p>
        </div>

        {/* Right Column: How we work & About Button */}
        <div className="flex flex-col justify-between gap-8">
          <div>
            <span className="lbl text-muted block mb-4">(How we work)</span>
            <p className="text-[17px] sm:text-[19px] leading-[1.5] text-ink/80 m-0 max-w-[480px]">
              One team from first sketch to first sale. The people who design your store also build it,
              and stay on to grow it.
            </p>
          </div>
          <Button href="/about" variant="plain" className="!bg-white !text-ink border border-ink self-start hover:!bg-paper">
            About us
          </Button>
        </div>
      </div>

      {/* Bottom: (What we do) 2x2 grid */}
      <div className="pt-12 sm:pt-16">
        <span className="lbl text-muted block mb-8">(What we do)</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x sm:divide-line sm:border-y sm:border-line">
          {[
            {
              num: '01',
              title: 'Shopify development',
              desc: 'Custom themes, headless storefronts and migrations, built to load fast and sell.',
              href: '/shopify-development',
            },
            {
              num: '02',
              title: 'Custom applications',
              desc: "Web apps, dashboards and internal tools for when off-the-shelf won't do.",
              href: '/applications',
            },
            {
              num: '03',
              title: 'Automation',
              desc: 'WhatsApp, inventory and order flows that run while your team sleeps.',
              href: '/automation',
            },
            {
              num: '04',
              title: 'Performance marketing',
              desc: 'Meta and Google ads, tracked properly, tied to orders rather than clicks.',
              href: '/performance-marketing',
            },
          ].map((item, idx) => (
            <Link
              key={item.num}
              href={item.href}
              className={`group relative block p-6 sm:p-8 lg:p-10 transition-colors hover:bg-white/50 ${
                idx >= 2 ? 'sm:border-t sm:border-line' : ''
              }`}
            >
              <div
                aria-hidden="true"
                className="wwd-rule lg:hidden absolute top-0 left-0 w-full h-[1px] bg-line origin-left"
              />
              <div className="wwd-content">
                <h3 className="flex items-baseline gap-3 text-[22px] sm:text-[26px] font-medium tracking-tight text-ink group-hover:text-forest transition-colors m-0">
                  <span className="text-[13px] font-mono text-muted group-hover:text-accent transition-colors">
                    {item.num}
                  </span>
                  <span>{item.title}</span>
                </h3>
                <p className="text-[15px] sm:text-[16px] text-muted leading-relaxed mt-2.5 mb-0 max-w-[420px]">
                  {item.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HomeAbout;
