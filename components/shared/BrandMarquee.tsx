'use client';

import React from 'react';
import Image from 'next/image';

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
  return (
    <section className="w-full overflow-hidden py-10 sm:py-14 border-y border-line/60 bg-white/40 select-none">
      <div className="wrap mb-6 flex justify-between items-center">
        <span className="lbl text-muted text-[13px] font-medium tracking-tight">
          Brands and products we&apos;ve built and scaled
        </span>
        <span className="text-[12px] text-muted font-mono">14 brands</span>
      </div>

      <div className="relative w-full overflow-hidden">
        <div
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
