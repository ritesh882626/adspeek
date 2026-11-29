'use client';

import React, { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/motion/gsap';

export const AutomationHeroPills: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wire1Ref = useRef<HTMLDivElement>(null);
  const wire2Ref = useRef<HTMLDivElement>(null);
  const pill1Ref = useRef<HTMLDivElement>(null);
  const pill2Ref = useRef<HTMLDivElement>(null);
  const pill3Ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top 85%',
          once: true,
        },
      });

      // 3 pills drop in with vertical wires drawing between -> result pill flashes accent once
      tl.fromTo(
        pill1Ref.current,
        { y: -20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.7)' }
      )
        .fromTo(
          wire1Ref.current,
          { scaleY: 0, transformOrigin: 'top' },
          { scaleY: 1, duration: 0.25, ease: 'power2.out' }
        )
        .fromTo(
          pill2Ref.current,
          { y: -20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.7)' }
        )
        .fromTo(
          wire2Ref.current,
          { scaleY: 0, transformOrigin: 'top' },
          { scaleY: 1, duration: 0.25, ease: 'power2.out' }
        )
        .fromTo(
          pill3Ref.current,
          { y: -20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.7)' }
        )
        .fromTo(
          pill3Ref.current,
          { backgroundColor: '#FFFFFF', color: '#11130E' },
          { backgroundColor: '#CCFF00', color: '#11130E', duration: 0.4, ease: 'power2.inOut' },
          '+=0.1'
        );
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      className="bg-white/[0.06] border border-white/10 rounded-[20px] p-6 flex flex-col gap-4 shadow-2xl"
    >
      <span className="text-[12px] font-mono text-[#A8C2B6] block">LIVE AUTOMATION SEQUENCE</span>
      <div className="flex flex-col gap-3">
        <div
          ref={pill1Ref}
          className="bg-white/10 rounded-full px-5 py-3 text-[15px] font-medium text-white flex justify-between items-center"
        >
          <span>When: COD order placed</span>
          <span className="text-accent text-[12px] font-mono uppercase">Trigger</span>
        </div>
        <div ref={wire1Ref} className="w-[1.5px] h-4 bg-white/30 ml-8 origin-top" />
        <div
          ref={pill2Ref}
          className="bg-white/10 rounded-full px-5 py-3 text-[15px] font-medium text-white flex justify-between items-center"
        >
          <span>Then: WhatsApp interactive prompt</span>
          <span className="text-[#A8C2B6] text-[12px] font-mono uppercase">Action</span>
        </div>
        <div ref={wire2Ref} className="w-[1.5px] h-4 bg-white/30 ml-8 origin-top" />
        <div
          ref={pill3Ref}
          className="bg-accent text-ink rounded-full px-5 py-3 text-[15px] font-semibold flex justify-between items-center"
        >
          <span>Result: Unconfirmed orders held</span>
          <span className="text-[#3B4A1A] text-[12px] font-mono uppercase">RTO check</span>
        </div>
      </div>
    </div>
  );
};

export default AutomationHeroPills;
