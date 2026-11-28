'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { SectionHead } from '@/components/shared/SectionHead';
import { CtaBand } from '@/components/shared/CtaBand';
import { ClientTiles } from '@/components/home/v2/ClientTiles';
import { gsap } from '@/lib/motion/gsap';

interface WorkItem {
  id: string;
  kind: 'shopify' | 'apps';
  title: string;
  category: string;
  platform: string;
  type: string;
  image: string;
  url: string;
  tag: string;
}

const WORK_ITEMS: WorkItem[] = [
  {
    id: 'nextzen',
    kind: 'shopify',
    title: '[Client name]',
    category: 'Streetwear store',
    platform: 'Shopify',
    type: 'Custom theme',
    image: '/images/v2/work-nextzen.jpg',
    url: '#',
    tag: 'Shopify store',
  },
  {
    id: 'reconstruction',
    kind: 'shopify',
    title: '[Client name]',
    category: 'Fashion store',
    platform: 'Shopify',
    type: 'Redesign',
    image: '/images/v2/work-reconstruction.jpg',
    url: '#',
    tag: 'Shopify store',
  },
  {
    id: 'furnizen',
    kind: 'shopify',
    title: '[Client name]',
    category: 'Furniture store',
    platform: 'Shopify',
    type: 'New store',
    image: '/images/v2/work-furnizen.jpg',
    url: '#',
    tag: 'Shopify store',
  },
  {
    id: 'turboz',
    kind: 'shopify',
    title: '[Client name]',
    category: 'Automotive store',
    platform: 'Shopify',
    type: 'Headless',
    image: '/images/v2/work-turboz.jpg',
    url: '#',
    tag: 'Shopify store',
  },
  {
    id: 'homelo',
    kind: 'apps',
    title: '[Client name]',
    category: 'Real-estate platform',
    platform: 'Web app',
    type: 'Listings',
    image: '/images/v2/work-homelo.jpg',
    url: '#',
    tag: 'Application',
  },
  {
    id: 'yoga',
    kind: 'apps',
    title: '[Client name]',
    category: 'Wellness booking app',
    platform: 'Web app',
    type: 'Bookings',
    image: '/images/v2/work-yoga.jpg',
    url: '#',
    tag: 'Application',
  },
  {
    id: 'architect',
    kind: 'apps',
    title: '[Client name]',
    category: 'Architecture studio site',
    platform: 'Website',
    type: 'CMS',
    image: '/images/v2/work-architect.jpg',
    url: '#',
    tag: 'Application',
  },
];

export function WorkClient() {
  const [filter, setFilter] = useState<'all' | 'shopify' | 'apps'>('all');
  const gridRef = useRef<HTMLDivElement>(null);

  const filteredItems = WORK_ITEMS.filter((item) => {
    if (filter === 'all') return true;
    return item.kind === filter;
  });

  const handleFilterChange = (newFilter: 'all' | 'shopify' | 'apps') => {
    if (newFilter === filter) return;
    setFilter(newFilter);
  };

  const shopifyCount = WORK_ITEMS.filter((i) => i.kind === 'shopify').length;
  const appsCount = WORK_ITEMS.filter((i) => i.kind === 'apps').length;

  return (
    <div className="bg-paper text-ink">
      {/* 1. Header, filters and grid */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-7 lg:px-8 pt-14 pb-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-5 lg:gap-10 items-center mb-10 lg:mb-16">
          <span className="lbl text-muted font-medium text-[14px] tracking-[-0.01em] self-start lg:pt-5.5">
            (7)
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
            Shopify stores and applications we've designed and built. Tap a project to see it live.
          </p>
        </div>

        {/* Filter pills */}
        <div className="flex gap-2 flex-wrap mb-7" role="radiogroup" aria-label="Filter projects">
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
              {WORK_ITEMS.length}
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
              {shopifyCount}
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
              {appsCount}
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
                target={item.url.startsWith('http') ? '_blank' : undefined}
                rel={item.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                data-kind={item.kind}
                data-anim="card"
                className={`bg-white rounded-[20px] p-2 text-inherit no-underline transition-all duration-300 hover:shadow-sm block ${
                  isFullSpan ? 'md:col-span-2' : ''
                }`}
              >
                <div
                  data-anim="img-reveal"
                  className={`relative rounded-[14px] overflow-hidden bg-[#E7E9E1] w-full ${
                    isFullSpan ? 'aspect-[16/10] md:aspect-[21/9]' : 'aspect-[16/10]'
                  }`}
                >
                  <Image
                    src={item.image}
                    alt={`${item.category} — placeholder screenshot`}
                    fill
                    sizes={isFullSpan ? '100vw' : '(max-width: 768px) 100vw, 50vw'}
                    className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
                    loading="lazy"
                  />
                  <span className="absolute left-3 bottom-3 bg-white text-ink rounded-full px-3 py-1.5 text-[12px] font-semibold shadow-sm z-10 pointer-events-none">
                    {item.tag}
                  </span>
                </div>
                <div className="flex justify-between items-baseline gap-3 pt-3.5 px-2.5 pb-1.5 text-[13px] text-muted">
                  <span>
                    <b className="text-ink font-semibold text-[15px] tracking-[-0.02em]">
                      {item.title}
                    </b>{' '}
                    · {item.category}
                  </span>
                  <span className="text-right">
                    {item.platform} · {item.type}
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* 2. Stores we've worked on */}
      <ClientTiles />

      {/* 3. CTA band */}
      <CtaBand
        label="(Take the first step)"
        heading={
          <>
            Want your store<br />on this page?
          </>
        }
        description="Tell us what you sell and where you want to be. We reply on WhatsApp within [X] hours with next steps."
        primaryButtonText="Start a project"
        primaryButtonHref="/contact"
        secondaryButtonText="WhatsApp us"
        secondaryButtonHref="https://wa.me/918796279223"
      />
    </div>
  );
}
