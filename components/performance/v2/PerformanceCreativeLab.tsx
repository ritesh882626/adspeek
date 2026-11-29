'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { gsap, useGSAP } from '@/lib/motion/gsap';

export interface CreativeTestItem {
  title: string;
  image: string;
  hook: string;
  roas: string;
  percent: string;
  isWinner: boolean;
}

export const PerformanceCreativeLab: React.FC<{ items: CreativeTestItem[] }> = ({ items }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const winnerBadgeRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const cards = container.querySelectorAll<HTMLElement>('.creative-card');
      const bars = container.querySelectorAll<HTMLElement>('.result-bar');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top 85%',
          once: true,
        },
      });

      // Deal-in on enter
      tl.fromTo(
        cards,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out' }
      );

      // Result bars fill one by one (0.6s each)
      bars.forEach((bar, idx) => {
        const targetWidth = bar.dataset.width || '50%';
        tl.fromTo(
          bar,
          { width: '0%' },
          { width: targetWidth, duration: 0.6, ease: 'power2.out' },
          idx === 0 ? '-=0.2' : '>-0.2'
        );
      });

      // Winner badge scramble/flash
      if (winnerBadgeRef.current) {
        tl.fromTo(
          winnerBadgeRef.current,
          { scale: 0.8, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2)' },
          '-=0.4'
        );
      }
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="w-full">
      {/* Mobile Swipe Rail / Desktop Grid */}
      <div className="flex lg:grid lg:grid-cols-3 gap-4 overflow-x-auto lg:overflow-visible pb-4 lg:pb-0 -mx-4 lg:mx-0 px-4 lg:px-0 snap-x snap-mandatory scrollbar-none">
        {items.map((t, idx) => (
          <div
            key={idx}
            className={`creative-card shrink-0 w-[80vw] max-w-[320px] lg:w-auto snap-start bg-card rounded-[20px] p-3 border transition-all ${
              t.isWinner ? 'border-ink shadow-md relative ring-2 ring-accent' : 'border-line'
            }`}
          >
            <div className="relative aspect-[4/5] rounded-[14px] overflow-hidden bg-[#EFEEE9] mb-3">
              <Image
                src={t.image}
                alt={t.title}
                fill
                sizes="(max-width: 768px) 80vw, 33vw"
                className="object-cover"
              />
              {t.isWinner && (
                <span
                  ref={winnerBadgeRef}
                  className="absolute top-3 left-3 bg-accent text-ink rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider z-10"
                >
                  Winner &middot; Scaling
                </span>
              )}
            </div>
            <div className="px-2 pb-2">
              <div className="flex justify-between items-center text-[14px] mb-1.5">
                <span className="font-semibold text-ink">{t.title}</span>
                <span className="font-mono text-muted text-[13px]">{t.roas}</span>
              </div>
              <p className="text-[13px] text-muted m-0 line-clamp-2 italic mb-3">{t.hook}</p>
              <div className="h-1.5 rounded-full bg-[#E4E5DF] overflow-hidden">
                <span
                  data-width={t.percent}
                  className={`result-bar block h-full rounded-full ${
                    t.isWinner ? 'bg-accent' : 'bg-ink'
                  }`}
                  style={{ width: '0%' }}
                />
              </div>
            </div>
          </div>
        ))}

        {/* Video / Audio Hook Accent Card with 08-audio-session (U3) */}
        <div className="creative-card shrink-0 w-[80vw] max-w-[320px] lg:w-auto snap-start bg-card rounded-[20px] p-3 border border-line flex flex-col justify-between">
          <div className="relative aspect-[4/5] rounded-[14px] overflow-hidden bg-[#EFEEE9] mb-3">
            <Image
              src="/images/lifestyle/08-audio-session.jpg"
              alt="Sound studio audio engineering and voiceover hook testing"
              fill
              sizes="(max-width: 768px) 80vw, 33vw"
              className="object-cover"
            />
            <span className="absolute top-3 left-3 bg-night text-white rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider z-10">
              Audio Hook Lab
            </span>
          </div>
          <div className="px-2 pb-2">
            <div className="flex justify-between items-center text-[14px] mb-1.5">
              <span className="font-semibold text-ink">3-Second Audio Hooks</span>
              <span className="font-mono text-muted text-[13px]">Sound-On Ads</span>
            </div>
            <p className="text-[13px] text-muted m-0 italic mb-3">
              Paced voiceovers, licensed audio cues and rhythm matching for Reels &amp; TikTok.
            </p>
            <div className="h-1.5 rounded-full bg-[#E4E5DF] overflow-hidden">
              <span
                data-width="88%"
                className="result-bar block h-full rounded-full bg-accent"
                style={{ width: '0%' }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceCreativeLab;
