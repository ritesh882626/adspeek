'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ServiceIcon, ArrowDiag, type ServiceIconName } from '@/components/icons';
import { Button, Container, Label, Section } from '@/components/v4/ui';
import { pushDataLayer } from '@/lib/analytics';

type PanelItem = {
  num: string;
  key: string;
  title: string;
  href: string;
  icon: ServiceIconName;
  photo: string;
  desc: string;
  tags: string[];
  timeline: string;
};

const PANELS: PanelItem[] = [
  {
    num: '01',
    key: 'shopify',
    title: 'Shopify Stores',
    href: '/shopify-development',
    icon: 'store',
    photo: '/v4/sofa-laptops.jpg',
    desc: 'High-converting Shopify stores: design, setup, payments, COD, speed and SEO.',
    tags: ['Custom themes', 'Store migration', 'CRO audits'],
    timeline: '3–5 weeks',
  },
  {
    num: '02',
    key: 'apps',
    title: 'App Development',
    href: '/applications',
    icon: 'app',
    photo: '/v4/app-hand.jpg',
    desc: 'Android and iOS apps your customers keep, linked to your store, CRM and WhatsApp.',
    tags: ['React Native', 'Shopify apps', 'Store listing'],
    timeline: '6–12 weeks',
  },
  {
    num: '03',
    key: 'marketing',
    title: 'Performance Marketing',
    href: '/performance-marketing',
    icon: 'ads',
    photo: '/v4/billboard-green.jpg',
    desc: 'Meta and Google campaigns with creatives made in-house and refreshed every week.',
    tags: ['Meta & Google', 'UGC & statics', 'Weekly reporting'],
    timeline: 'Live in 7 days',
  },
  {
    num: '04',
    key: 'automation',
    title: 'Automation & Tracking',
    href: '/automation',
    icon: 'auto',
    photo: '/v4/studio-flatlay.jpg',
    desc: 'Pixel, CAPI and GA4 that agree with your sales, plus automations that save hours.',
    tags: ['Server-side tracking', 'WhatsApp flows', 'Dashboards'],
    timeline: '1–3 weeks',
  },
];

export function ServicesPanels() {
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <Section bg="dark" id="services">
      <Container>
        <div className="flex flex-col desk:flex-row desk:items-end justify-between gap-6 mb-10 md:mb-14">
          <div className="max-w-[780px]">
            <Label tone="onDark" className="mb-4">
              What we do
            </Label>
            <h2 className="isolate font-display uppercase text-[42px] tab:text-[64px] desk:text-[88px] leading-[0.98] text-white">
              Four services. <span className="text-v4-lime">One goal:</span> more profitable sales.
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden desk:inline font-ui text-[13px] font-bold tracking-[0.06em] uppercase text-white/60">
              Hover a service to open it →
            </span>
            <Button href="/services" variant="lime" size="md">
              All services
            </Button>
          </div>
        </div>

        {/* Desktop Expanding Panels (>=1100px) */}
        <div className="hidden desk:flex v4-acc">
          {PANELS.map((p, idx) => (
            <Link
              key={p.key}
              href={p.href}
              data-active={activeIdx === idx ? 'true' : 'false'}
              onMouseEnter={() => setActiveIdx(idx)}
              onFocus={() => setActiveIdx(idx)}
              onClick={() => pushDataLayer('service_click', { service: p.key })}
              className="v4-pn bg-v4-card border border-v4-line-dark group"
            >
              <Image
                src={p.photo}
                alt={p.title}
                fill
                sizes="(max-width: 1200px) 40vw, 560px"
                className="object-cover opacity-50 group-hover:opacity-65 transition-opacity"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(14,15,19,0.25) 0%, rgba(14,15,19,0.9) 100%)',
                }}
              />

              {/* Top row */}
              <div className="relative z-10 p-6 flex items-center justify-between">
                <span className="font-display text-[24px] text-v4-lime">{p.num}</span>
                <span className="v4-ar w-10 h-10 rounded-full bg-white/15 grid place-items-center">
                  <ArrowDiag size={18} color="#FFFFFF" />
                </span>
              </div>

              {/* Vertical title when collapsed */}
              <div className="v4-pn-vt absolute left-6 bottom-8 z-10 origin-bottom-left -rotate-90 translate-x-6 whitespace-nowrap font-display uppercase text-[26px] tracking-wide text-white">
                {p.title}
              </div>

              {/* Expanded content */}
              <div className="v4-pn-full absolute inset-x-0 bottom-0 p-7 z-10 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <span className="w-12 h-12 rounded-[14px] bg-v4-ink/80 border border-white/20 grid place-items-center">
                    <ServiceIcon name={p.icon} size={32} />
                  </span>
                  <span className="font-ui font-bold text-[12px] tracking-[0.14em] uppercase text-v4-lime">
                    Service {p.num} / 04
                  </span>
                </div>

                <h3 className="font-display uppercase text-[38px] leading-[0.95] text-white">
                  {p.title}
                </h3>

                <p className="text-[15.5px] leading-[1.6] text-white/85 max-w-[440px]">
                  {p.desc}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/15">
                  <div className="flex flex-wrap gap-2">
                    {p.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-white/15 px-3 py-1 font-ui font-bold text-[12px] text-white"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <span className="font-ui font-bold text-[13px] text-v4-lime">
                    ⏱ {p.timeline}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Mobile (stacked) & Tablet (2x2 grid) Open Cards */}
        <div className="desk:hidden grid grid-cols-1 tab:grid-cols-2 gap-4 tab:gap-5">
          {PANELS.map((p) => (
            <Link
              key={p.key}
              href={p.href}
              onClick={() => pushDataLayer('service_click', { service: p.key })}
              className="relative h-[300px] tab:h-[360px] rounded-[24px] overflow-hidden border border-v4-line-dark bg-v4-card p-6 flex flex-col justify-between"
            >
              <Image
                src={p.photo}
                alt={p.title}
                fill
                sizes="(max-width: 768px) 92vw, 400px"
                className="object-cover opacity-45"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(14,15,19,0.2) 0%, rgba(14,15,19,0.92) 100%)',
                }}
              />

              <div className="relative z-10 flex items-center justify-between">
                <span className="font-display text-[22px] text-v4-lime">{p.num}</span>
                <span className="w-10 h-10 rounded-full bg-white/15 grid place-items-center">
                  <ArrowDiag size={16} color="#FFFFFF" />
                </span>
              </div>

              <div className="relative z-10">
                <h3 className="font-display uppercase text-[28px] leading-none text-white mb-2">
                  {p.title}
                </h3>
                <p className="text-[14px] leading-[1.5] text-white/85 mb-3">
                  {p.desc}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {p.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-white/15 px-2.5 py-1 font-ui font-bold text-[11px] text-white"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </Section>
  );
}
