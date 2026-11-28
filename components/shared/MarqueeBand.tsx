'use client';

import React, { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/motion/gsap';
import { horizontalLoop } from '@/lib/motion/horizontalLoop';

export interface MarqueeBandProps {
  items: string[];
  separator?: string;
  speed?: number;
  className?: string;
  textClassName?: string;
}

export const MarqueeBand: React.FC<MarqueeBandProps> = ({
  items,
  separator = '✱',
  speed = 1,
  className = '',
  textClassName = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const track = container.querySelector<HTMLElement>('.marquee-track');
      if (!track) return;

      const children = Array.from(track.children) as HTMLElement[];
      if (!children.length) return;

      const loop = horizontalLoop(children, {
        speed,
        repeat: -1,
        paddingRight: 32,
      });

      if (!loop) return;

      // Scroll-velocity reaction on desktop
      const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (isDesktop && !reduced) {
        const skewTo = gsap.quickTo(children, 'skewX', { duration: 0.8, ease: 'power3' });
        const scaleTo = gsap.quickTo(loop, 'timeScale', { duration: 0.8, ease: 'power3' });

        ScrollTrigger.create({
          onUpdate: (self) => {
            const v = self.getVelocity();
            if (Math.abs(v) > 200) {
              const clampedSkew = gsap.utils.clamp(-8, 8, v / -250);
              const clampedScale = gsap.utils.clamp(0.5, 4, Math.abs(v / 400));
              skewTo(clampedSkew);
              scaleTo(self.direction === -1 ? -clampedScale : clampedScale);
            } else {
              skewTo(0);
              scaleTo(1);
            }
          },
        });
      }
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden select-none py-5 bg-night text-white ${className}`}
    >
      <div className="marquee-track flex whitespace-nowrap">
        {/* Render items twice to ensure unbroken loop */}
        {[...items, ...items].map((item, idx) => (
          <div
            key={idx}
            className={`inline-flex items-center gap-6 px-4 text-[24px] sm:text-[30px] font-medium tracking-tight ${textClassName}`}
          >
            <span>{item}</span>
            <span aria-hidden="true" className="text-accent text-[18px]">
              {separator}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarqueeBand;
