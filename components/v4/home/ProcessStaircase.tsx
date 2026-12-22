'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { Button, Container, Label, Section } from '@/components/v4/ui';
import { pushDataLayer } from '@/lib/analytics';

const STEPS = [
  {
    num: '01',
    time: 'Day 0',
    title: 'Discovery call',
    photo: '/v4/team-man.jpg',
    points: [
      '30-minute call',
      'Audit of store, ads & tracking',
      'Honest advice, even if you don’t hire us',
    ],
    offsetClass: 'desk:mt-[240px]',
  },
  {
    num: '02',
    time: 'Day 2',
    title: 'Growth plan + quote',
    photo: '/v4/designer-drawing.jpg',
    points: [
      'Written plan and scope',
      'Fixed price, no surprises',
      'Timeline with owners',
    ],
    offsetClass: 'desk:mt-[160px]',
  },
  {
    num: '03',
    time: 'Week 1–5',
    title: 'Build & launch',
    photo: '/v4/laptop-chair.jpg',
    points: [
      'Live preview link',
      'Weekly check-in call',
      'Every payment & pixel tested',
    ],
    offsetClass: 'desk:mt-[80px]',
  },
  {
    num: '04',
    time: 'Every month',
    title: 'Measure & scale',
    photo: '/v4/studio-flatlay.jpg',
    points: [
      'Weekly numbers on WhatsApp',
      'Monthly growth review',
      'Double down on winners',
    ],
    offsetClass: 'desk:mt-0',
  },
];

export function ProcessStaircase() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeDot, setActiveDot] = useState(0);

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 0) return;
    const idx = Math.round((el.scrollLeft / max) * (STEPS.length - 1));
    setActiveDot(Math.min(STEPS.length - 1, Math.max(0, idx)));
  };

  return (
    <Section bg="blue" id="process" className="overflow-hidden">
      <Container>
        <div className="flex flex-col desk:flex-row desk:items-end justify-between gap-8 mb-12 md:mb-16">
          <div className="max-w-[820px]">
            <Label tone="onBlue" className="mb-4">
              How we work
            </Label>
            <h2 className="isolate font-display uppercase text-[44px] tab:text-[64px] desk:text-[92px] leading-[0.96] text-white">
              From vision to{' '}
              <span className="inline-flex text-v4-lime" data-revenue-wipe>
                {'REVENUE.'.split('').map((ch, idx) => (
                  <span key={idx} data-rev-char className="inline-block">
                    {ch}
                  </span>
                ))}
              </span>
            </h2>
            <p className="mt-5 text-[16.5px] md:text-[18.5px] leading-[1.6] text-white/85 max-w-[600px]">
              Four steps, each one a level up. Most stores go live in 3–5 weeks and ads start in 7
              days. You always know what&apos;s happening and why.
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-3 shrink-0">
            <span className="rounded-full bg-v4-ink/40 border border-white/25 px-4 py-1.5 font-ui font-bold text-[12px] tracking-[0.12em] uppercase text-v4-lime">
              Growth, one level at a time
            </span>
            <Button
              href="/start"
              variant="lime"
              onClick={() =>
                pushDataLayer('cta_click', { location: 'process', cta: 'book_discovery' })
              }
            >
              Book the discovery call
            </Button>
          </div>
        </div>

        {/* Staircase grid + SVG stair line behind */}
        <div className="relative" data-staircase>
          <svg
            aria-hidden="true"
            viewBox="0 0 1312 640"
            preserveAspectRatio="none"
            className="hidden desk:block absolute inset-0 w-full h-full pointer-events-none overflow-visible"
          >
            <path
              d="M 0 280 L 318 280 L 318 188 L 636 188 L 636 96 L 954 96 L 954 4 L 1272 4"
              fill="none"
              stroke="rgba(255,255,255,.22)"
              strokeWidth="3"
              strokeDasharray="8 10"
            />
            <path
              data-stair-path
              pathLength={1}
              strokeDasharray="1 1"
              d="M 0 280 L 318 280 L 318 188 L 636 188 L 636 96 L 954 96 L 954 4 L 1272 4"
              fill="none"
              stroke="#D7FF3A"
              strokeWidth="4"
            />
          </svg>

          <div
            ref={scrollerRef}
            onScroll={handleScroll}
            className="v4-hs relative z-10 grid grid-cols-1 tab:grid-cols-2 desk:grid-cols-4 gap-5 items-start"
          >
            {STEPS.map((step, idx) => (
              <div
                key={step.num}
                data-stair-card
                data-stair-delay={idx * 0.08}
                className={`rounded-[24px] bg-white text-v4-ink p-5 shadow-soft flex flex-col gap-4 ${step.offsetClass}`}
              >
                <div className="relative h-[160px] rounded-[16px] overflow-hidden bg-v4-off">
                  <Image
                    src={step.photo}
                    alt={step.title}
                    fill
                    sizes="(max-width: 768px) 82vw, 300px"
                    className="object-cover"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-v4-ink text-white px-3 py-1 font-ui font-bold text-[12px]">
                    ⏱ {step.time}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display uppercase text-[28px] leading-none text-v4-ink">
                    {step.title}
                  </h3>
                  <span
                    className="font-display text-[36px] leading-none text-transparent select-none"
                    style={{ WebkitTextStroke: '1.5px #0E0F13' }}
                  >
                    {step.num}
                  </span>
                </div>

                <ul className="m-0 p-0 list-none flex flex-col gap-2 pt-2 border-t border-v4-line-light">
                  {step.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5 text-[14px] text-v4-muted">
                      <span className="w-4 h-4 rounded-full bg-v4-lime text-v4-ink font-bold text-[12px] grid place-items-center shrink-0 mt-0.5">
                        ✓
                      </span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* C4: Mobile swipe indicator dots */}
          <div className="flex tab:hidden justify-center gap-2 mt-4" aria-hidden="true">
            {STEPS.map((s, idx) => (
              <span
                key={s.num}
                className={`h-2 rounded-full transition-all ${
                  activeDot === idx ? 'w-6 bg-v4-lime' : 'w-2 bg-white/35'
                }`}
              />
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
