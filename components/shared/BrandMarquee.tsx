'use client';

import React, { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/motion/gsap';

interface Brand {
  id: string;
  name: string;
  logo?: string;
  serif?: boolean;
}

const BRANDS: Brand[] = [
  { id: 'simons', name: 'Simons' },
  { id: 'marks', name: "Mark's" },
  { id: 'sportinglife', name: 'Sporting Life' },
  { id: 'yellow', name: 'Yellow' },
  { id: 'arhan-rugs', name: 'Arhan Rugs', serif: true },
  { id: 'hihomes', name: 'HiHomes' },
  { id: 'miamour', name: 'Mi Amour', serif: true },
  { id: 'reliquary', name: 'Reliquary House', serif: true },
  { id: 'pawnourish', name: 'Pawnourish' },
  { id: 'sathee', name: 'Sathee' },
  { id: 'diagnostick', name: 'Diagnostick' },
  { id: 'worth-network', name: 'WORTH Network' },
  { id: 'main-street-media', name: 'Main Street Media' },
  { id: 'trop-cest-trop', name: "Trop c'est trop" },
];

export const BrandMarquee: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const marquee = marqueeRef.current;
      if (!marquee) return;

      const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!reduced) {
        // Mobile touch swipe acceleration
        if (!isDesktop) {
          let touchStartX = 0;
          let lastTouchX = 0;
          let touchTime = 0;

          marquee.addEventListener(
            'touchstart',
            (e) => {
              touchStartX = e.touches[0].clientX;
              lastTouchX = touchStartX;
              touchTime = Date.now();
            },
            { passive: true }
          );

          marquee.addEventListener(
            'touchmove',
            (e) => {
              lastTouchX = e.touches[0].clientX;
            },
            { passive: true }
          );

          marquee.addEventListener(
            'touchend',
            () => {
              const dt = Math.max(Date.now() - touchTime, 1);
              const dx = lastTouchX - touchStartX;
              const velocity = Math.abs(dx / dt);
              if (velocity > 0.3) {
                const boost = Math.min(velocity * 2.5, 3);
                gsap.to(marquee, {
                  playbackRate: boost,
                  duration: 0.2,
                  onUpdate: () => {
                    marquee.style.animationDuration = `${32 / boost}s`;
                  },
                  onComplete: () => {
                    gsap.to(marquee, {
                      duration: 0.8,
                      ease: 'power2.out',
                      onComplete: () => {
                        marquee.style.animationDuration = '';
                      },
                    });
                  },
                });
              }
            },
            { passive: true }
          );
        }

        ScrollTrigger.create({
          trigger: marquee,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            // Direction flip on scroll up
            if (self.direction === -1) {
              marquee.style.animationDirection = 'reverse';
            } else if (self.direction === 1) {
              marquee.style.animationDirection = 'normal';
            }

            if (isDesktop) {
              const v = self.getVelocity();
              if (Math.abs(v) > 200) {
                const skew = gsap.utils.clamp(-6, 6, v / -300);
                gsap.to(marquee, { skewX: skew, duration: 0.4, ease: 'power2.out', overwrite: 'auto' });
              } else {
                gsap.to(marquee, { skewX: 0, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
              }
            }
          },
        });
      }
    },
    { scope: containerRef }
  );

  return (
    <section ref={containerRef} className="w-full overflow-hidden py-10 sm:py-14 border-y border-line/60 bg-white/40 select-none">
      <div className="wrap mb-6 flex justify-between items-center">
        <span className="lbl text-muted text-[13px] font-medium tracking-tight">
          Brands and products we&apos;ve built and scaled
        </span>
        <span className="text-[12px] text-muted font-mono">14 brands</span>
      </div>

      <div className="relative w-full overflow-hidden">
        <div
          ref={marqueeRef}
          data-anim="brand-marquee"
          className="flex items-center gap-4 sm:gap-6 w-max animate-marquee hover:[animation-play-state:paused]"
        >
          {/* First loop */}
          <ul className="flex items-center gap-4 sm:gap-6 list-none m-0 p-0">
            {BRANDS.map((brand) => (
              <li
                key={brand.id}
                className="flex items-center justify-center min-w-[150px] sm:min-w-[220px] h-[88px] sm:h-[120px] px-6 bg-paper/60 rounded-[14px] border border-line/60 text-ink/55 hover:text-ink hover:border-ink/40 transition-all duration-300"
              >
                <span
                  className={`text-[20px] sm:text-[24px] font-bold tracking-[-0.04em] ${
                    brand.serif ? 'font-serif italic font-normal text-[24px] sm:text-[28px]' : 'font-sans'
                  }`}
                >
                  {brand.name}
                </span>
              </li>
            ))}
          </ul>

          {/* Seamless duplicate loop for screen-looping */}
          <ul aria-hidden="true" className="flex items-center gap-4 sm:gap-6 list-none m-0 p-0">
            {BRANDS.map((brand) => (
              <li
                key={`dup-${brand.id}`}
                className="flex items-center justify-center min-w-[150px] sm:min-w-[220px] h-[88px] sm:h-[120px] px-6 bg-paper/60 rounded-[14px] border border-line/60 text-ink/55 hover:text-ink hover:border-ink/40 transition-all duration-300"
              >
                <span
                  className={`text-[20px] sm:text-[24px] font-bold tracking-[-0.04em] ${
                    brand.serif ? 'font-serif italic font-normal text-[24px] sm:text-[28px]' : 'font-sans'
                  }`}
                >
                  {brand.name}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default BrandMarquee;
