'use client';

import React, { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/motion/gsap';

interface ClientTileData {
  name: string;
  category: string;
  style: React.CSSProperties;
  className?: string;
}

const TILES: ClientTileData[] = [
  { name: 'HiHomes', category: 'Real estate', style: { fontWeight: 700, letterSpacing: '-0.04em' } },
  { name: 'Reliquary House', category: 'Fine art', style: { fontFamily: 'var(--font-serif)', fontSize: '23px', fontStyle: 'italic' } },
  { name: 'Pawnourish', category: 'Pet food', style: { fontWeight: 800, textTransform: 'lowercase', letterSpacing: '-0.05em' } },
  { name: 'Roots', category: 'Apparel', style: { fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', fontSize: '15px' } },
  { name: 'Simons', category: 'Department store', style: { fontWeight: 500, letterSpacing: '-0.02em' } },
  { name: 'Mi Amour', category: 'Lingerie', style: { fontFamily: 'var(--font-serif)', fontSize: '24px' } },
  { name: 'Stance', category: 'Activewear', style: { fontWeight: 800, textTransform: 'uppercase', letterSpacing: '-0.02em' } },
  { name: 'Yellow', category: 'Footwear', style: { fontWeight: 700, letterSpacing: '-0.03em' } },
  { name: 'Sporting Life', category: 'Sportswear', style: { fontWeight: 600, fontStyle: 'italic', letterSpacing: '-0.03em' } },
  { name: 'Mark\'s', category: 'Workwear', style: { fontWeight: 700, letterSpacing: '-0.01em' } },
  { name: 'Adaore', category: 'Home decor', style: { fontFamily: 'var(--font-serif)', fontSize: '23px', letterSpacing: '0.02em' } },
  { name: 'Articture', category: 'Lighting & decor', style: { fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.16em', fontSize: '14px' } },
];

export const ClientTiles: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = containerRef.current;
      if (!el) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;

      const tiles = el.querySelectorAll<HTMLElement>('.client-tile');

      // Stagger entrance from center
      gsap.fromTo(
        tiles,
        { scale: 0.92, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.9,
          stagger: {
            grid: 'auto',
            from: 'center',
            amount: 0.4,
          },
          ease: 'expo.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
        }
      );

      // 3D Flip on desktop hover
      if (window.matchMedia('(min-width: 1024px)').matches) {
        tiles.forEach((tile) => {
          const inner = tile.querySelector<HTMLElement>('.tile-inner');
          if (!inner) return;

          gsap.set(inner, { transformStyle: 'preserve-3d' });

          tile.addEventListener('mouseenter', () => {
            gsap.to(inner, { rotationX: 180, duration: 0.55, ease: 'power2.out' });
          });

          tile.addEventListener('mouseleave', () => {
            gsap.to(inner, { rotationX: 0, duration: 0.55, ease: 'power2.out' });
          });
        });
      }
    },
    { scope: containerRef }
  );

  return (
    <section ref={containerRef} className="wrap pt-16" data-section="clients">
      {/* Label Row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5 sm:gap-6 mb-6">
        <span className="lbl text-muted">Stores we've worked on</span>
        <span className="lbl text-muted">(13 brands &middot; rugs, fashion, footwear, pets, art)</span>
      </div>

      {/* 12 Tiles Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {TILES.map((tile, i) => (
          <div
            key={i}
            className="client-tile relative h-[92px] sm:h-[120px] bg-card rounded-[14px] sm:rounded-[16px] border border-line cursor-default select-none perspective-[1000px]"
          >
            <div className="tile-inner relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d]">
              {/* Front: Brand Name */}
              <div
                className="absolute inset-0 flex items-center justify-center p-3 text-center text-ink text-[17px] sm:text-[19px] [backface-visibility:hidden]"
                style={tile.style}
              >
                {tile.name}
              </div>

              {/* Back: Category */}
              <div
                className="absolute inset-0 flex items-center justify-center p-3 text-center bg-night text-accent text-[13px] font-medium rounded-[14px] sm:rounded-[16px] [transform:rotateX(180deg)] [backface-visibility:hidden]"
              >
                {tile.category}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ClientTiles;
