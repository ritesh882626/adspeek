import React from 'react';
import { Container, Label } from '@/components/v4/ui';

const WORDS =
  'We are builders, marketers and analysts. We make stores that load fast, ads that stop the scroll, and dashboards that tell the truth.'.split(
    ' '
  );

export function Manifesto() {
  return (
    <section
      id="manifesto"
      className="relative bg-v4-ink text-white pt-[48px] md:pt-[64px] pb-[64px] md:pb-[120px]"
    >
      <Container>
        <Label tone="onDark" className="mb-8">
          Our promise
        </Label>

        <div className="flex flex-col md:flex-row gap-6 md:gap-12 items-start">
          <svg
            width="64"
            height="48"
            viewBox="0 0 44 34"
            aria-hidden="true"
            className="shrink-0 mt-2"
          >
            <path
              d="M2 34 V20 C 2 8, 8 2, 18 0 L19 6 C 13 8, 10 12, 10 18 H18 V34 Z M26 34 V20 C 26 8, 32 2, 42 0 L43 6 C 37 8, 34 12, 34 18 H42 V34 Z"
              fill="#D7FF3A"
            />
          </svg>

          <p
            data-manifesto
            className="font-display uppercase text-[34px] sm:text-[48px] md:text-[72px] leading-[0.98] tracking-[-0.01em] text-white"
          >
            {WORDS.map((w, i) => (
              <span key={i} data-manifesto-word className="inline-block mr-[0.22em]">
                {w}
              </span>
            ))}
          </p>
        </div>
      </Container>
    </section>
  );
}
