'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { CtaBand } from '@/components/shared/CtaBand';
import { BrandMarquee } from '@/components/shared/BrandMarquee';
import { gsap, Flip, useGSAP } from '@/lib/motion/gsap';
import portfolioData from '@/data/portfolio.json';
import appsData from '@/data/apps.json';

interface ProjectCardItem {
  id: string;
  kind: 'shopify' | 'apps';
  name: string;
  category: string;
  role: string;
  image: string;
  url: string;
  platform: string;
  tag: string;
}

export function WorkClient() {
  const [filter, setFilter] = useState<'all' | 'shopify' | 'apps'>('all');
  const sectionRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);

  // 9 Published stores from data/portfolio.json (fixed cover images U1)
  const stores: ProjectCardItem[] = (portfolioData as any[])
    .filter((s) => s.published)
    .map((s) => ({
      id: s.id,
      kind: 'shopify',
      name: s.name,
      category: s.group || 'Shopify store',
      role: s.role || 'End-to-end: design, development, launch and growth',
      image: `/images/work/${s.id}-cover.jpg`,
      url: s.url || '#',
      platform: s.platform || 'Shopify',
      tag: 'Shopify store',
    }));

  // 5 Published apps from data/apps.json
  const apps: ProjectCardItem[] = ((appsData as any).apps || [])
    .filter((a: any) => a.published)
    .map((a: any) => ({
      id: a.id,
      kind: 'apps',
      name: a.name,
      category: a.category || 'Application',
      role: a.role || 'End-to-end: app design, development and launch',
      image: `/images/apps/${a.id}.jpg`,
      url: a.url || '#',
      platform: a.platform || 'Android',
      tag: 'Application',
    }));

  const allProjects = [...stores, ...apps];

  useGSAP(
    () => {
      // Counter roll up to 14
      const counterObj = { count: 0 };
      gsap.to(counterObj, {
        count: allProjects.length,
        duration: 0.9,
        ease: 'power3.out',
        onUpdate: () => {
          if (countRef.current) {
            countRef.current.textContent = `(${Math.round(counterObj.count)})`;
          }
        },
      });

      // Filter chips rise with stagger 0.05
      if (chipsRef.current) {
        const chips = chipsRef.current.querySelectorAll('button');
        gsap.fromTo(
          chips,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'power3.out' }
        );
      }
    },
    { scope: sectionRef }
  );

  const handleFilterChange = (newFilter: 'all' | 'shopify' | 'apps') => {
    if (newFilter === filter) return;
    if (gridRef.current) {
      const cards = gridRef.current.querySelectorAll('.work-card');
      const state = Flip.getState(cards);
      setFilter(newFilter);

      requestAnimationFrame(() => {
        if (!gridRef.current) return;
        const newCards = gridRef.current.querySelectorAll('.work-card');
        Flip.from(state, {
          duration: 0.5,
          ease: 'power3.inOut',
          stagger: 0.03,
          onEnter: (elements) =>
            gsap.fromTo(
              elements,
              { opacity: 0, scale: 0.95 },
              { opacity: 1, scale: 1, duration: 0.4 }
            ),
          onLeave: (elements) =>
            gsap.to(elements, { opacity: 0, scale: 0.95, duration: 0.3 }),
        });
      });
    } else {
      setFilter(newFilter);
    }
  };

  const filteredItems = allProjects.filter((item) => {
    if (filter === 'all') return true;
    return item.kind === filter;
  });

  return (
    <div ref={sectionRef} className="bg-paper text-ink">
      {/* 1. Header, filters and grid */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-7 lg:px-8 pt-14 pb-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-5 lg:gap-10 items-center mb-10 lg:mb-16">
          <span ref={countRef} className="lbl text-muted font-medium text-[14px] tracking-[-0.01em] self-start lg:pt-5.5 tabular-nums">
            ({allProjects.length})
          </span>
          <div>
            <h1
              data-anim="split-chars"
              className="text-[64px] sm:text-[120px] lg:text-[168px] leading-[0.86] tracking-[-0.065em] font-semibold text-ink m-0"
            >
              Work.
            </h1>
            <small className="block text-[22px] sm:text-[30px] tracking-[-0.03em] font-medium text-ink mt-3 lg:mt-4.5">
              <span className="font-serif italic font-normal tracking-[-0.01em]">stores and apps</span> · ©2026
            </small>
          </div>
          <p className="text-[15px] sm:text-[16px] leading-[1.5] text-[#5B6058] m-0 max-w-[300px] lg:justify-self-end">
            Shopify stores and applications we&apos;ve designed and built. Tap a project to see it live.
          </p>
        </div>

        {/* Filter pills */}
        <div ref={chipsRef} className="flex gap-2 flex-wrap mb-7" role="radiogroup" aria-label="Filter projects">
          <button
            type="button"
            onClick={() => handleFilterChange('all')}
            className={`inline-flex items-center gap-2 min-h-[46px] px-5 rounded-full border text-[15px] font-medium transition-colors cursor-pointer ${
              filter === 'all'
                ? 'bg-ink text-white border-ink'
                : 'bg-white text-ink border-line hover:border-ink/40'
            }`}
          >
            <span>All</span>
            <small className={`text-[12px] ${filter === 'all' ? 'text-[#9A9F96]' : 'text-muted'}`}>
              {allProjects.length}
            </small>
          </button>

          <button
            type="button"
            onClick={() => handleFilterChange('shopify')}
            className={`inline-flex items-center gap-2 min-h-[46px] px-5 rounded-full border text-[15px] font-medium transition-colors cursor-pointer ${
              filter === 'shopify'
                ? 'bg-ink text-white border-ink'
                : 'bg-white text-ink border-line hover:border-ink/40'
            }`}
          >
            <span>Shopify stores</span>
            <small className={`text-[12px] ${filter === 'shopify' ? 'text-[#9A9F96]' : 'text-muted'}`}>
              {stores.length}
            </small>
          </button>

          <button
            type="button"
            onClick={() => handleFilterChange('apps')}
            className={`inline-flex items-center gap-2 min-h-[46px] px-5 rounded-full border text-[15px] font-medium transition-colors cursor-pointer ${
              filter === 'apps'
                ? 'bg-ink text-white border-ink'
                : 'bg-white text-ink border-line hover:border-ink/40'
            }`}
          >
            <span>Applications</span>
            <small className={`text-[12px] ${filter === 'apps' ? 'text-[#9A9F96]' : 'text-muted'}`}>
              {apps.length}
            </small>
          </button>
        </div>

        {/* Projects grid */}
        <div
          ref={gridRef}
          data-anim="flip-grid"
          className="grid grid-cols-1 md:grid-cols-2 gap-3"
        >
          {filteredItems.map((item, index) => {
            const isFullSpan = filter === 'all' && index % 3 === 0;

            return (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                data-kind={item.kind}
                data-anim="card"
                data-cursor="view"
                className={`work-card group bg-white rounded-[20px] p-2 text-inherit no-underline transition-all duration-300 hover:shadow-sm hover:-translate-y-1 block ${
                  isFullSpan ? 'md:col-span-2' : ''
                }`}
              >
                <div
                  data-anim="img-reveal"
                  className={`relative rounded-[14px] overflow-hidden bg-[#E7E9E1] w-full ${
                    item.kind === 'apps'
                      ? 'aspect-[16/10] flex items-center justify-center p-3'
                      : isFullSpan
                      ? 'aspect-[16/10] md:aspect-[21/9]'
                      : 'aspect-[16/10]'
                  }`}
                >
                  {item.kind === 'apps' ? (
                    <div className="relative aspect-[9/19.5] h-full rounded-[14px] overflow-hidden bg-[#22251F] border border-[#2A2D27] shadow-lg">
                      <Image
                        src={item.image}
                        alt={`${item.name} — interface`}
                        fill
                        sizes="(max-width: 768px) 180px, 240px"
                        className="work-cover object-cover object-top"
                        loading="lazy"
                      />
                      <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-8 h-2 bg-black/60 rounded-full z-10 pointer-events-none" />
                    </div>
                  ) : (
                    <Image
                      src={item.image}
                      alt={`${item.name} — storefront`}
                      fill
                      sizes={isFullSpan ? '100vw' : '(max-width: 768px) 100vw, 50vw'}
                      className="work-cover object-cover object-top"
                      loading="lazy"
                    />
                  )}
                  <span className="absolute left-3 bottom-3 bg-white text-ink rounded-full px-3 py-1.5 text-[12px] font-semibold shadow-sm z-10 pointer-events-none">
                    {item.tag}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row justify-between sm:items-baseline gap-1 sm:gap-3 pt-3.5 px-2.5 pb-1.5 text-[13px] text-muted">
                  <span>
                    <strong className="relative inline-block text-ink font-semibold text-[15px] tracking-[-0.02em]">
                      <span className="relative z-10">{item.name}</span>
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-0 w-full h-[1.5px] bg-ink scale-x-0 origin-left transition-transform duration-300 ease-out group-hover:scale-x-100"
                      />
                    </strong>{' '}
                    · {item.category}
                  </span>
                  <span className="text-left sm:text-right truncate max-w-[340px]">
                    {item.role}
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* 2. Brand Marquee */}
      <BrandMarquee />

      {/* 3. CTA band */}
      <CtaBand
        label="(Take the first step)"
        heading={
          <>
            Want your store<br />on this page?
          </>
        }
        description="Tell us what you sell and where you want to be. We reply on WhatsApp within 12 hours with next steps."
        primaryButtonText="Start a project"
        primaryButtonHref="/contact"
        secondaryButtonText="WhatsApp us"
        secondaryButtonHref="https://wa.me/918796279223"
      />
    </div>
  );
}
