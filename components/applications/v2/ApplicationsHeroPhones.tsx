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

export const ApplicationsHeroPhones: React.FC<{ apps: AppItem[] }> = ({ apps }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const phones = container.querySelectorAll<HTMLElement>('.hero-phone');
      if (phones.length === 0) return;

      const mm = gsap.matchMedia();

      // Mobile & Tablet: phones rise and fan (-4deg, 0, 4deg -> 0)
      mm.add('(max-width: 1023px)', () => {
        const angles = [-4, 0, 4];
        phones.forEach((phone, idx) => {
          gsap.fromTo(
            phone,
            { y: 40, rotation: angles[idx % angles.length] || 0, opacity: 0 },
            {
              y: 0,
              rotation: 0,
              opacity: 1,
              duration: 0.8,
              delay: 0.2 + idx * 0.1,
              ease: 'power3.out',
            }
          );
        });
      });

      // Desktop: rise and subtle fan
      mm.add('(min-width: 1024px)', () => {
        gsap.fromTo(
          phones,
          { y: 50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            delay: 0.3,
          }
        );
      });
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="grid grid-cols-3 gap-3">
      {apps.map((app) => (
        <a
          key={app.id}
          href={app.url}
          target="_blank"
          rel="noopener noreferrer"
          className="hero-phone group flex flex-col bg-[#1A1D18] rounded-[20px] p-2 border border-[#2A2D27] hover:border-accent/40 transition-all no-underline text-inherit"
        >
          <div className="relative aspect-[9/19.5] rounded-[18px] overflow-hidden bg-[#22251F] border border-[#2A2D27]">
            <Image
              src={app.image}
              alt={app.name}
              fill
              sizes="20vw"
              className="work-cover object-cover object-top"
            />
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-10 h-2 bg-black/60 rounded-full z-10 pointer-events-none" />
          </div>
          <div className="pt-2 px-1">
            <strong className="block text-[13px] font-semibold text-white truncate">
              {app.name}
            </strong>
            <span className="block text-[11px] text-[#8E9389] truncate">
              {app.category}
            </span>
          </div>
        </a>
      ))}
    </div>
  );
};

export default ApplicationsHeroPhones;
