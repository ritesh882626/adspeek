'use client';

import React, { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/motion/gsap';

export const PerformanceResultsCard: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const dashedRef = useRef<SVGPathElement>(null);
  const roasRef = useRef<HTMLElement>(null);
  const cpoRef = useRef<HTMLElement>(null);
  const ordersRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      const path = pathRef.current;
      const dashed = dashedRef.current;
      if (!container || !path) return;

      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      if (dashed) {
        gsap.set(dashed, { opacity: 0 });
      }

      const roasObj = { val: 1.0 };
      const cpoObj = { val: 1.0 };
      const ordersObj = { val: 50 };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top 85%',
          once: true,
        },
      });

      // Chart line draws (1s) -> baseline dashes -> numbers count up
      tl.to(path, { strokeDashoffset: 0, duration: 1.0, ease: 'power2.out' })
        .to(dashed, { opacity: 1, duration: 0.3 }, '-=0.3')
        .to(
          roasObj,
          {
            val: 7.6,
            duration: 0.8,
            ease: 'power3.out',
            onUpdate: () => {
              if (roasRef.current) roasRef.current.textContent = `${roasObj.val.toFixed(1)}×`;
            },
          },
          '-=0.4'
        )
        .to(
          cpoObj,
          {
            val: 1.5,
            duration: 0.8,
            ease: 'power3.out',
            onUpdate: () => {
              if (cpoRef.current) cpoRef.current.textContent = `${cpoObj.val.toFixed(1)}×`;
            },
          },
          '<0.05'
        )
        .to(
          ordersObj,
          {
            val: 500,
            duration: 0.8,
            ease: 'power3.out',
            onUpdate: () => {
              if (ordersRef.current) ordersRef.current.textContent = `${Math.round(ordersObj.val)}+`;
            },
          },
          '<0.05'
        );
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      className="bg-ink rounded-[20px] p-6 border border-white/10 shadow-2xl flex flex-col justify-between gap-6"
    >
      <header className="flex justify-between items-center text-[13px] text-[#8E9389]">
        <b className="text-white font-medium">Purchases from ads</b>
        <span>Pawnourish &middot; Meta ads</span>
      </header>

      <div className="relative h-[180px] border-b border-[#2A2D27]">
        <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="w-full h-full" aria-hidden="true">
          <path
            ref={pathRef}
            d="M0,180 C40,176 60,160 100,150 S160,140 200,112 S270,90 300,70 S360,40 400,22"
            fill="none"
            stroke="var(--accent, #C8F03C)"
            strokeWidth="2.5"
          />
          <path
            ref={dashedRef}
            d="M0,190 C60,186 120,178 200,170 S320,160 400,150"
            fill="none"
            stroke="#3A3E36"
            strokeWidth="2"
            strokeDasharray="5 6"
          />
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <b ref={roasRef} className="block text-[24px] font-semibold text-white tabular-nums">
            7.6&times;
          </b>
          <small className="block text-[11px] text-[#8E9389]">ROAS</small>
        </div>
        <div>
          <b ref={cpoRef} className="block text-[24px] font-semibold text-white tabular-nums">
            1.5&times;
          </b>
          <small className="block text-[11px] text-[#8E9389]">Lower CPO</small>
        </div>
        <div>
          <b ref={ordersRef} className="block text-[24px] font-semibold text-accent tabular-nums">
            500+
          </b>
          <small className="block text-[11px] text-[#8E9389]">Orders scaled</small>
        </div>
      </div>
    </div>
  );
};

export default PerformanceResultsCard;
