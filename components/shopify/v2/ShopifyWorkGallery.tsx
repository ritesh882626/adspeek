'use client';

import React, { useRef } from 'react';
import BigCard from '@/components/shared/BigCard';
import { gsap, useGSAP } from '@/lib/motion/gsap';

export interface ShopifyStoreItem {
  id: string;
  name: string;
  url: string;
  platform: string;
  role: string;
  desktop: string;
  published?: boolean;
}

export const ShopifyWorkGallery: React.FC<{ stores: ShopifyStoreItem[] }> = ({ stores }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track) return;

      const mm = gsap.matchMedia();

      // Mobile & Tablet swipe gallery with centered scaling, progress line, and counter
      mm.add('(max-width: 1023px)', () => {
        let ticking = false;
        const cards = track.querySelectorAll<HTMLElement>('.gallery-card');

        const onScroll = () => {
          if (!ticking) {
            requestAnimationFrame(() => {
              const scrollLeft = track.scrollLeft;
              const maxScroll = track.scrollWidth - track.clientWidth;
              const ratio = maxScroll > 0 ? scrollLeft / maxScroll : 0;

              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${Math.max(0.11, ratio)})`;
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
                  const opacity = 0.6 + 0.4 * factor;
                  card.style.transform = `scale(${scale})`;
                  card.style.opacity = `${opacity}`;
                } else {
                  card.style.transform = 'scale(0.94)';
                  card.style.opacity = '0.6';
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
          {stores.map((st, idx) => (
            <div
              key={st.id}
              className="gallery-card shrink-0 w-[84vw] max-w-[340px] snap-start transition-transform duration-100 ease-out will-change-transform"
            >
              <BigCard
                title={st.name}
                role={st.role}
                tag={st.platform}
                imageSrc={`/images/work/${st.id}-cover.jpg`}
                href={st.url}
              />
            </div>
          ))}
        </div>

        {/* Progress & Counter */}
        <div className="flex items-center justify-between gap-4 mt-3 px-1">
          <div className="h-[2px] flex-1 bg-ink/10 rounded-full overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full bg-ink origin-left transition-transform duration-75"
              style={{ transform: 'scaleX(0.11)' }}
            />
          </div>
          <span ref={counterRef} className="text-[12px] font-mono text-muted tabular-nums">
            1 / {stores.length}
          </span>
        </div>
      </div>

      {/* Desktop 3-column Grid */}
      <div className="hidden lg:grid grid-cols-3 gap-4">
        {stores.map((st) => (
          <BigCard
            key={st.id}
            title={st.name}
            role={st.role}
            tag={st.platform}
            imageSrc={`/images/work/${st.id}-cover.jpg`}
            href={st.url}
          />
        ))}
      </div>
    </div>
  );
};

export default ShopifyWorkGallery;
