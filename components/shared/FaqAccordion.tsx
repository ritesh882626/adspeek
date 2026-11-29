'use client';

import React, { useRef } from 'react';
import { gsap, SplitText } from '@/lib/motion/gsap';

export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqAccordionProps {
  items: FaqItem[];
  className?: string;
}

export const FaqAccordion: React.FC<FaqAccordionProps> = ({ items, className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleToggle = (e: React.SyntheticEvent<HTMLDetailsElement>) => {
    const details = e.currentTarget;
    const qText = details.querySelector<HTMLElement>('summary span:first-child');
    const answerContainer = details.querySelector<HTMLElement>('.faq-answer');

    if (!qText || !answerContainer) return;

    if (details.open) {
      // Close other open details so only one item is open at a time
      if (containerRef.current) {
        const allDetails = containerRef.current.querySelectorAll('details');
        allDetails.forEach((d) => {
          if (d !== details && d.open) {
            d.open = false;
            const otherQ = d.querySelector<HTMLElement>('summary span:first-child');
            if (otherQ) gsap.to(otherQ, { x: 0, duration: 0.25, ease: 'power2.out' });
          }
        });
      }

      // Question text shifts x: 8
      gsap.to(qText, { x: 8, duration: 0.3, ease: 'power2.out' });

      // Answer lines reveal with stagger 0.04
      const p = answerContainer.querySelector('p');
      if (p) {
        try {
          const split = new SplitText(p, { type: 'lines', linesClass: 'line-child overflow-hidden' });
          gsap.fromTo(
            split.lines,
            { yPercent: 100, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: 'power2.out' }
          );
        } catch {
          gsap.fromTo(
            p,
            { y: 8, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out' }
          );
        }
      }
    } else {
      gsap.to(qText, { x: 0, duration: 0.25, ease: 'power2.out' });
    }
  };

  return (
    <div ref={containerRef} className={`divide-y divide-line border-y border-line ${className}`}>
      {items.map((item, idx) => (
        <details
          key={idx}
          className="group py-6 sm:py-7 cursor-pointer list-none [&::-webkit-details-marker]:hidden"
          open={idx === 0}
          onToggle={handleToggle}
        >
          <summary className="flex items-center justify-between gap-6 text-[18px] sm:text-[22px] font-medium text-ink tracking-[-0.02em] select-none">
            <span className="transition-colors duration-200 group-hover:text-ink">{item.q}</span>
            <span
              aria-hidden="true"
              className="relative flex items-center justify-center w-7 h-7 rounded-full border border-line text-muted flex-shrink-0 transition-transform duration-300 group-open:rotate-45"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="stroke-current stroke-[1.5]">
                <line x1="6" y1="1" x2="6" y2="11" />
                <line x1="1" y1="6" x2="11" y2="6" />
              </svg>
            </span>
          </summary>
          <div className="faq-answer pt-4 pr-12 text-[15px] sm:text-[16px] leading-[1.6] text-muted overflow-hidden">
            <p className="m-0 whitespace-pre-line">{item.a}</p>
          </div>
        </details>
      ))}
    </div>
  );
};

export default FaqAccordion;
