'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { gsap, useGSAP } from '@/lib/motion/gsap';

export interface AppItem {
  id: string;
  name: string;
  category: string;
  image: string;
  url: string;
  platform?: string;
  role?: string;
  description?: string;
}

export const ShippedAppsGallery: React.FC<{ apps: AppItem[] }> = ({ apps }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track) return;

      const mm = gsap.matchMedia();

      // Mobile & Tablet swipe gallery with centered scaling, glow, progress line, and counter
      mm.add('(max-width: 1023px)', () => {
        let ticking = false;
        const cards = track.querySelectorAll<HTMLElement>('.app-card');

        // Initial entrance on scroll
        gsap.fromTo(
          cards,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: track,
              start: 'top 85%',
              once: true,
            },
          }
        );

        const onScroll = () => {
          if (!ticking) {
            requestAnimationFrame(() => {
              const scrollLeft = track.scrollLeft;
              const maxScroll = track.scrollWidth - track.clientWidth;
              const ratio = maxScroll > 0 ? scrollLeft / maxScroll : 0;

              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${Math.max(0.2, ratio)})`;
              }

              const trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
              let closestIdx = 0;
              let minDiff = Infinity;

              cards.forEach((card, idx) => {
                const rect = card.getBoundingClientRect();
                const cardCenter = rect.left + rect.width / 2;
                const diff = Math.abs(trackCenter - cardCenter);
                if (diff < minDiff) {
                  minDiff = diff;
                  closestIdx = idx;
                }

                if (diff < rect.width * 0.7) {
                  const factor = Math.max(0, 1 - diff / (rect.width * 0.7));
                  const scale = 0.94 + 0.06 * factor;
                  const opacity = 0.7 + 0.3 * factor;
                  card.style.transform = `scale(${scale})`;
                  card.style.opacity = `${opacity}`;
                } else {
                  card.style.transform = 'scale(0.94)';
                  card.style.opacity = '0.7';
                }
              });

              if (counterRef.current) {
                counterRef.current.textContent = `${closestIdx + 1} / ${cards.length}`;
              }

              ticking = false;
            });
            ticking = true;
          }
        };

        track.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        return () => {
          track.removeEventListener('scroll', onScroll);
        };
      });
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="w-full">
      {/* Mobile/Tablet Swipe Track */}
      <div className="lg:hidden">
        <div
          ref={trackRef}
          className="flex gap-4 overflow-x-auto pb-4 pt-2 -mx-4 px-4 snap-x snap-mandatory scrollbar-none [scroll-behavior:smooth] focus:outline-none"
        >
          {apps.map((app) => (
            <a
              key={app.id}
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              className="app-card shrink-0 w-[78vw] max-w-[280px] snap-start group bg-white rounded-[22px] p-3 border border-line transition-transform duration-100 ease-out will-change-transform no-underline text-inherit flex flex-col justify-between"
            >
              <div className="relative aspect-[9/19.5] rounded-[18px] overflow-hidden bg-[#22251F] border border-[#2A2D27] mb-3">
                <Image
                  src={app.image}
                  alt={app.name}
                  fill
                  sizes="280px"
                  className="work-cover object-cover object-top"
                />
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-10 h-2 bg-black/60 rounded-full z-10 pointer-events-none" />
                <span className="absolute left-2.5 bottom-2.5 bg-white text-ink rounded-full px-2.5 py-0.5 text-[10px] font-semibold shadow-sm z-10">
                  {app.platform || 'Google Play'}
                </span>
              </div>
              <div className="px-1 pb-1">
                <div className="flex justify-between items-baseline gap-2">
                  <strong className="block text-[15px] font-semibold text-ink truncate">
                    {app.name}
                  </strong>
                  <span className="text-[11px] text-muted flex-none">Google Play</span>
                </div>
                <p className="text-[12px] text-muted mt-1 mb-2 line-clamp-2">
                  {app.description || app.category}
                </p>
                <div className="pt-2 border-t border-line/60 flex justify-between items-center text-[12px] text-muted">
                  <span className="truncate">{app.role || 'Design & dev'}</span>
                  <span className="text-ink font-semibold group-hover:underline flex-none ml-2">Open</span>
                </div>
              </div>
            </a>
          ))}
        </div>

        {/* Progress & Counter */}
        <div className="flex items-center justify-between gap-4 mt-3 px-1">
          <div className="h-[2px] flex-1 bg-ink/10 rounded-full overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full bg-ink origin-left transition-transform duration-75"
              style={{ transform: 'scaleX(0.2)' }}
            />
          </div>
          <span ref={counterRef} className="text-[12px] font-mono text-muted tabular-nums">
            1 / {apps.length}
          </span>
        </div>
      </div>

      {/* Desktop 5-column Grid */}
      <div className="hidden lg:grid grid-cols-5 gap-4">
        {apps.map((app) => (
          <a
            key={app.id}
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="view"
            className="group bg-white rounded-[22px] p-3 border border-line hover:border-ink/40 hover:-translate-y-1 transition-all duration-300 no-underline text-inherit flex flex-col justify-between"
          >
            <div className="relative aspect-[9/19.5] rounded-[18px] overflow-hidden bg-[#22251F] border border-[#2A2D27] mb-3">
              <Image
                src={app.image}
                alt={app.name}
                fill
                sizes="240px"
                className="work-cover object-cover object-top"
              />
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-10 h-2 bg-black/60 rounded-full z-10 pointer-events-none" />
              <span className="absolute left-2.5 bottom-2.5 bg-white text-ink rounded-full px-2.5 py-0.5 text-[10px] font-semibold shadow-sm z-10">
                {app.platform || 'Google Play'}
              </span>
            </div>
            <div className="px-1 pb-1">
              <div className="flex justify-between items-baseline gap-2">
                <strong className="relative inline-block text-[15px] font-semibold text-ink truncate">
                  <span className="relative z-10">{app.name}</span>
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 w-full h-[1.5px] bg-ink scale-x-0 origin-left transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                </strong>
                <span className="text-[11px] text-muted flex-none">Google Play</span>
              </div>
              <p className="text-[12px] text-muted mt-1 mb-2 line-clamp-2">
                {app.description || app.category}
              </p>
              <div className="pt-2 border-t border-line/60 flex justify-between items-center text-[12px] text-muted">
                <span className="truncate">{app.role || 'Design & dev'}</span>
                <span className="text-ink font-semibold group-hover:underline flex-none ml-2">View</span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};

export default ShippedAppsGallery;
