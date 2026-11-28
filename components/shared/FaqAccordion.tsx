'use client';

import React from 'react';

export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqAccordionProps {
  items: FaqItem[];
  className?: string;
}

export const FaqAccordion: React.FC<FaqAccordionProps> = ({ items, className = '' }) => {
  return (
    <div className={`divide-y divide-line border-y border-line ${className}`}>
      {items.map((item, idx) => (
        <details
          key={idx}
          className="group py-6 sm:py-7 cursor-pointer list-none [&::-webkit-details-marker]:hidden"
          open={idx === 0}
        >
          <summary className="flex items-center justify-between gap-6 text-[18px] sm:text-[22px] font-medium text-ink tracking-[-0.02em] select-none">
            <span>{item.q}</span>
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
          <div className="pt-4 pr-12 text-[15px] sm:text-[16px] leading-[1.6] text-muted">
            <p className="m-0 whitespace-pre-line">{item.a}</p>
          </div>
        </details>
      ))}
    </div>
  );
};

export default FaqAccordion;
