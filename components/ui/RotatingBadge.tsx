'use client';

import React, { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP, GSAP_MM_CONDITIONS } from '@/lib/gsap';

interface RotatingBadgeProps {
  text?: string;
  size?: number;
  className?: string;
  centerColor?: string;
  textColor?: string;
}

export function RotatingBadge({
  text = 'thumb-stopping • scroll-stopping • ',
  size = 112,
  className = '',
  centerColor = '#D7F75B',
  textColor = '#0B1533',
}: RotatingBadgeProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const wrap = wrapRef.current;
      const ring = ringRef.current;
      if (!wrap || !ring) return;

      const mm = gsap.matchMedia();
      mm.add(GSAP_MM_CONDITIONS, (ctx) => {
        if (ctx.conditions?.reduce) return;

        const tween = gsap.to(ring, {
          rotation: 360,
          duration: 16,
          ease: 'none',
          repeat: -1,
          paused: true,
        });

        const st = ScrollTrigger.create({
          trigger: wrap,
          start: 'top bottom',
          end: 'bottom top',
          onEnter: () => tween.play(),
          onEnterBack: () => tween.play(),
          onLeave: () => tween.pause(),
          onLeaveBack: () => tween.pause(),
        });

        const onVis = () => {
          if (document.hidden) tween.pause();
          else if (st.isActive) tween.play();
        };
        document.addEventListener('visibilitychange', onVis);

        return () => {
          document.removeEventListener('visibilitychange', onVis);
          st.kill();
          tween.kill();
        };
      });
    },
    { scope: wrapRef }
  );

  const id = `badge-circle-${text.length}-${size}`;

  return (
    <div
      ref={wrapRef}
      className={`relative inline-grid place-items-center rounded-full border-2 border-brand-navy select-none ${className}`}
      style={{ width: size, height: size, backgroundColor: centerColor }}
      aria-hidden="true"
    >
      <svg ref={ringRef} viewBox="0 0 120 120" className="w-full h-full">
        <defs>
          <path
            id={id}
            d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
          />
        </defs>
        <text
          fill={textColor}
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="1.6"
          className="font-display uppercase"
        >
          <textPath href={`#${id}`}>{text}</textPath>
        </text>
      </svg>
      <span className="absolute w-3 h-3 rounded-full bg-brand-navy" />
    </div>
  );
}

export default RotatingBadge;
