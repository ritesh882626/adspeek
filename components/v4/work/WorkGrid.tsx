'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDiag } from '@/components/icons';
import { Chip } from '@/components/v4/ui';
import { getWhatsAppUrl } from '@/content/site';
import { pushDataLayer } from '@/lib/analytics';
import { gsap, Flip } from '@/lib/gsap';

export type CaseStudyItem = {
  slug: string;
  client: string;
  service: string;
  serviceKey: string;
  what: string;
  image: string;
  featured: boolean;
  year: string;
  brief: string;
  built: string[];
  howItRan: string[];
  next: string;
  gallery: string[];
  published: boolean;
};

const FILTERS = [
  { key: 'all', label: 'All work' },
  { key: 'shopify', label: 'Shopify stores' },
  { key: 'apps', label: 'App development' },
  { key: 'marketing', label: 'Performance marketing' },
  { key: 'automation', label: 'Automation & tracking' },
];

export function WorkGrid({ items }: { items: CaseStudyItem[] }) {
  const [filter, setFilter] = useState('all');
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const s = sp.get('service');
    if (s && FILTERS.some((f) => f.key === s)) {
      setFilter(s);
    }
  }, []);

  const handleFilter = (nextKey: string) => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const state =
      !prefersReduced && gridRef.current
        ? Flip.getState(gridRef.current.querySelectorAll('[data-work-card]'))
        : null;

    setFilter(nextKey);
    pushDataLayer('work_filter', { service: nextKey });

    const url = new URL(window.location.href);
    if (nextKey === 'all') {
      url.searchParams.delete('service');
    } else {
      url.searchParams.set('service', nextKey);
    }
    window.history.replaceState({}, '', url.toString());

    if (state) {
      requestAnimationFrame(() => {
        Flip.from(state, {
          duration: 0.25,
          ease: 'power2.out',
          absolute: false,
          onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.25 }),
          onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.96, duration: 0.2 }),
        });
      });
    }
  };

  const visible =
    filter === 'all' ? items : items.filter((i) => i.serviceKey === filter);

  return (
    <div>
      {/* Filter chips */}
      <div className="flex flex-wrap gap-2.5 mb-10">
        {FILTERS.map((f) => (
          <Chip
            key={f.key}
            active={filter === f.key}
            onClick={() => handleFilter(f.key)}
          >
            {f.label}
          </Chip>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-[24px] bg-white border border-v4-line-light p-10 text-center">
          <p className="font-ui font-bold text-[18px] text-v4-ink mb-3">
            No projects here yet — ask us about it.
          </p>
          <a
            href={getWhatsAppUrl("Hi adspeek, I'd like to ask about recent projects.")}
            target="_blank"
            rel="noopener noreferrer"
            className="font-ui font-bold text-v4-blue underline"
          >
            WhatsApp us →
          </a>
        </div>
      ) : (
        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visible.map((item, idx) => {
            // Items 1 and 6 span 2 columns in desktop grid when viewing all
            const spanTwo = filter === 'all' && (idx === 0 || idx === 5);
            const href = item.published ? `/work/${item.slug}` : '/work';
            return (
              <Link
                key={item.slug}
                href={href}
                data-work-card
                onClick={() => pushDataLayer('work_click', { slug: item.slug })}
                className={`v4-cardx group rounded-[24px] overflow-hidden bg-white border border-v4-line-light flex flex-col justify-between ${
                  spanTwo ? 'md:col-span-2' : ''
                }`}
              >
                <div className={`relative w-full overflow-hidden ${spanTwo ? 'h-[320px] md:h-[380px]' : 'h-[280px]'}`}>
                  <Image
                    src={item.image}
                    alt={`${item.client} — ${item.what}`}
                    fill
                    sizes={spanTwo ? '(max-width: 768px) 92vw, 66vw' : '(max-width: 768px) 92vw, 33vw'}
                    className="object-cover"
                  />
                  <span className="absolute top-4 left-4 rounded-full bg-v4-ink/85 text-white px-3.5 py-1.5 font-ui font-bold text-[11.5px] uppercase tracking-[0.08em]">
                    {item.service}
                  </span>
                </div>

                <div className="p-6 flex items-center justify-between gap-4">
                  <div>
                    <div className="font-ui font-extrabold text-[19px] text-v4-ink">
                      {item.client}
                    </div>
                    <div className="text-[14px] text-v4-muted mt-0.5">{item.what}</div>
                  </div>
                  <span className="v4-ar w-11 h-11 rounded-full bg-v4-off border border-v4-line-light grid place-items-center shrink-0">
                    <ArrowDiag size={17} color="#0E0F13" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <p className="mt-8 text-[14px] text-v4-muted">
        Placeholder projects. Real client work will be added from the projects sheet.
      </p>
    </div>
  );
}
