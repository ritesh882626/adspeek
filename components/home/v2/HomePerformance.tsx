'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import SectionHead from '@/components/shared/SectionHead';
import Button from '@/components/shared/Button';
import { useGSAP } from '@gsap/react';
import { gsap } from '@/lib/motion/gsap';

export const HomePerformance: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);

  const adRows = [
    { key: 'Meta (Instagram & Facebook)', val: 'Prospecting, catalogue sales, retargeting' },
    { key: 'Google Shopping & Search', val: 'Capturing intent from high-intent buyers' },
    { key: 'Full tracking stack', val: 'CAPI, Meta Pixel, GA4, offline conversions' },
    { key: 'Creative testing weekly', val: 'Hooks, angles, formats that find winners' },
  ];

  const creativeMockups = [
    { name: 'The Ordinary', image: '/images/creatives/the-ordinary.png' },
    { name: 'IVL', image: '/images/creatives/ivl.png' },
    { name: 'Morning Recovery', image: '/images/creatives/morning-recovery.png' },
    { name: 'Chewsy', image: '/images/creatives/chewsy.png' },
  ];

  useGSAP(
    () => {
      if (!containerRef.current) return;
      const mm = gsap.matchMedia();

      // Mobile & Tablet: deal mockups + line draw 0.9s + count up
      mm.add('(max-width: 1023px)', () => {
        const mockups = containerRef.current?.querySelectorAll<HTMLElement>('.mockup-card');
        if (mockups && mockups.length > 0) {
          gsap.fromTo(
            mockups,
            { x: 0, rotate: 0, opacity: 0.5, scale: 0.85 },
            {
              x: (i) => [-36, -12, 12, 36][i] || 0,
              rotate: (i) => [-6, -2, 2, 6][i] || 0,
              opacity: 1,
              scale: 0.92,
              duration: 0.6,
              stagger: 0.1,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: mockups[0],
                start: 'top 88%',
                once: true,
              },
            }
          );
        }

        const path = containerRef.current?.querySelector<SVGPathElement>('.perf-accent-path');
        if (path) {
          gsap.fromTo(
            path,
            { strokeDashoffset: 1000, strokeDasharray: 1000 },
            {
              strokeDashoffset: 0,
              duration: 0.9,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: path,
                start: 'top 88%',
                once: true,
              },
            }
          );
        }
      });

      // Desktop: line draw 1.6s
      mm.add('(min-width: 1024px)', () => {
        const path = containerRef.current?.querySelector<SVGPathElement>('.perf-accent-path');
        if (path) {
          gsap.from(path, {
            strokeDashoffset: 1000,
            strokeDasharray: 1000,
            duration: 1.6,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: containerRef.current,
              start: 'top 75%',
            },
          });
        }
      });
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)_minmax(0,1fr)] gap-3.5 items-stretch">
        {/* Card 1: Creative Concepts Stack with 02-studio-moodboard (U3) */}
        <div className="bg-card rounded-[20px] p-5 border border-line flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <b className="block text-[15px] font-semibold text-ink leading-tight">Creative concepts</b>
              <small className="block text-[12px] text-muted leading-tight mt-0.5">Mobile ad testing stack</small>
            </div>
            <span className="text-[11px] font-semibold tracking-wider uppercase bg-paper border border-line rounded-full px-2.5 py-1 text-muted">
              4 variants
            </span>
          </div>

          {/* Studio moodboard atmosphere banner (U3) */}
          <div className="relative h-[80px] rounded-[12px] overflow-hidden bg-[#E7E9E1] shadow-inner">
            <Image
              src="/images/lifestyle/02-studio-moodboard.jpg"
              alt="Creative studio moodboard with brand direction and visual references"
              fill
              sizes="360px"
              className="object-cover object-center"
            />
          </div>

          {/* Fanned mockups */}
          <div className="relative h-[240px] sm:h-[270px] w-full flex items-center justify-center overflow-hidden py-2" data-anim="creatives-stack">
            {creativeMockups.map((c, i) => {
              const offsets = [
                { rotate: -8, x: -45, z: 1 },
                { rotate: -3, x: -15, z: 2 },
                { rotate: 3, x: 15, z: 3 },
                { rotate: 8, x: 45, z: 4 },
              ];
              const off = offsets[i] || { rotate: 0, x: 0, z: 1 };
              return (
                <div
                  key={c.name}
                  style={{
                    transform: `translateX(${off.x}px) rotate(${off.rotate}deg)`,
                    zIndex: off.z,
                  }}
                  className="mockup-card absolute w-[110px] sm:w-[125px] aspect-[9/16] rounded-[16px] overflow-hidden bg-night shadow-xl border border-white/10 transition-transform duration-300 hover:scale-105 hover:!z-20 cursor-pointer"
                >
                  <Image
                    src={c.image}
                    alt={`${c.name} creative concept`}
                    fill
                    sizes="130px"
                    className="object-cover"
                  />
                </div>
              );
            })}
          </div>

          <div className="flex justify-between items-center bg-[#F0F1EC] rounded-[12px] p-3 text-[13px]">
            <span className="text-ink font-medium">Tested across Meta &amp; Google</span>
            <span className="text-muted text-[12px]">Updated weekly</span>
          </div>
        </div>

        {/* Card 2: Performance Chart (Pawnourish results D5) */}
        <div className="bg-ink text-white rounded-[20px] p-5 sm:p-6 flex flex-col justify-between gap-6">
          <header className="flex justify-between items-center text-[13px] text-[#8E9389]">
            <b className="text-white font-medium">Purchases from ads</b>
            <span>Last 90 days &middot; Pawnourish</span>
          </header>

          <div className="relative h-[190px] sm:h-[210px] border-b border-[#2A2D27]">
            <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden="true">
              <path
                className="perf-accent-path"
                d="M0,180 C40,176 60,160 100,150 S160,140 200,112 S270,90 300,70 S360,40 400,22"
                fill="none"
                stroke="var(--accent, #C8F03C)"
                strokeWidth="2.5"
              />
              <path
                d="M0,190 C60,186 120,178 200,170 S320,160 400,150"
                fill="none"
                stroke="#3A3E36"
                strokeWidth="2"
                strokeDasharray="5 6"
              />
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#2A2D27]">
            <div>
              <b className="block text-[24px] sm:text-[28px] font-semibold text-white tracking-tight">7.6&times;</b>
              <small className="block text-[11px] sm:text-[12px] text-[#8E9389] leading-tight">
                Return on ad spend
              </small>
            </div>
            <div>
              <b className="block text-[24px] sm:text-[28px] font-semibold text-white tracking-tight">1.5&times;</b>
              <small className="block text-[11px] sm:text-[12px] text-[#8E9389] leading-tight">
                Lower cost per order
              </small>
            </div>
            <div>
              <b className="block text-[24px] sm:text-[28px] font-semibold text-white tracking-tight">500+</b>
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
