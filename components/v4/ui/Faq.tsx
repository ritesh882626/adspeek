'use client';

import React, { useState } from 'react';
import { pushDataLayer } from '@/lib/analytics';

export type FaqItem = {
  q: string;
  a: string;
};

type Props = {
  items: FaqItem[];
  heading?: React.ReactNode;
  label?: string;
  tone?: 'onLight' | 'onDark';
  emitSchema?: boolean;
};

export function Faq({
  items,
  heading,
  label = 'Questions',
  tone = 'onLight',
  emitSchema = true,
}: Props) {
  const [openIndexes, setOpenIndexes] = useState<Record<number, boolean>>({ 0: true });

  const toggle = (idx: number, q: string) => {
    setOpenIndexes((prev) => {
      const nextOpen = !prev[idx];
      if (nextOpen) {
        pushDataLayer('faq_open', { question: q });
      }
      return { ...prev, [idx]: nextOpen };
    });
  };

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  const cardBg =
    tone === 'onDark'
      ? 'bg-v4-card border-v4-line-dark text-white'
      : 'bg-white border-v4-line-light text-v4-ink';
  const ansCls =
    tone === 'onDark' ? 'text-white/75' : 'text-v4-muted';

  return (
    <div className="w-full">
      {emitSchema && items.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      )}
      {heading && (
        <div className="mb-8 md:mb-12">
          {label && (
            <p className="font-ui font-bold text-[11px] md:text-[13px] tracking-[0.16em] uppercase text-v4-blue mb-3">
              {label}
            </p>
          )}
          <h2 className="font-display uppercase text-[42px] md:text-[80px] leading-[0.95]">
            {heading}
          </h2>
        </div>
      )}
      <div className="flex flex-col gap-3">
        {items.map((item, idx) => {
          const isOpen = !!openIndexes[idx];
          return (
            <div
              key={item.q}
              className={`rounded-[22px] border transition-colors ${cardBg}`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggle(idx, item.q)}
                className="w-full text-left px-6 py-5 md:px-8 md:py-6 flex items-center justify-between gap-4 font-ui font-bold text-[17px] md:text-[20px] leading-[1.3] cursor-pointer"
              >
                <span>{item.q}</span>
                <span
                  aria-hidden="true"
                  className={`w-10 h-10 rounded-full grid place-items-center shrink-0 transition-all duration-300 font-ui text-[22px] leading-none ${
                    isOpen
                      ? 'bg-v4-lime text-v4-ink rotate-45'
                      : tone === 'onDark'
                        ? 'bg-white/10 text-white'
                        : 'bg-v4-off text-v4-ink'
                  }`}
                >
                  +
                </span>
              </button>
              <div
                className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                  isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                }`}
              >
                <div className="overflow-hidden">
                  <p
                    className={`px-6 pb-6 md:px-8 md:pb-7 text-[15.5px] md:text-[17px] leading-[1.65] max-w-[720px] ${ansCls}`}
                  >
                    {item.a}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
