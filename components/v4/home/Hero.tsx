'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { SafeIcon } from '@/components/icons';
import { Button, Container } from '@/components/v4/ui';
import { pushDataLayer } from '@/lib/analytics';

const PROMISES = [
  {
    icon: 'scope' as const,
    title: 'Fixed scope',
    desc: 'In writing, before we start',
  },
  {
    icon: 'chat' as const,
    title: 'One project lead',
    desc: 'On your WhatsApp group',
  },
  {
    icon: 'key' as const,
    title: 'You own it all',
    desc: 'Accounts, code and files',
  },
];

const RIBBON_ITEMS = [
  'Shopify Stores',
  'App Development',
  'Performance Ads',
  'Ad Creatives',
  'Automation',
  'Tracking & Analytics',
];

export function Hero() {
  return (
    <section className="relative bg-v4-blue text-white v4-dots overflow-hidden pt-[92px] md:pt-[104px] pb-0 flex flex-col justify-between">
      <Container className="relative z-10 flex-1 flex flex-col justify-between pt-2 md:pt-4">
        <div className="relative flex flex-col lg:grid lg:grid-cols-12 gap-5 lg:gap-8 items-start">
          {/* B1: Giant display heading fitted cleanly above 800px desktop fold */}
          <div className="order-1 lg:col-span-12 relative w-full">
            <h1
              data-hero-title
              className="font-display uppercase text-v4-lime leading-[0.86] tracking-[-0.02em] text-[74px] xs:text-[86px] sm:text-[104px] lg:text-[clamp(96px,13vh,168px)] select-none"
            >
              Growth
              <br />
              Studio
            </h1>
          </div>

          {/* Left column: subhead + 3 promises (on mobile: subhead is order-2, promises order-4) */}
          <div className="contents lg:flex lg:flex-col lg:col-span-4 lg:gap-5 z-20 lg:-mt-2">
            <p className="order-2 lg:order-none font-ui font-bold text-[19px] md:text-[22px] leading-[1.25] text-white">
              Stores, apps, ads &amp; tracking{' '}
              <span className="text-v4-lime">for growing brands</span>
            </p>

            <div className="order-4 lg:order-none flex flex-col gap-3.5">
              {PROMISES.map((p) => (
                <div key={p.title} className="flex items-center gap-3.5">
                  <span className="w-11 h-11 rounded-[12px] bg-white grid place-items-center shrink-0">
                    <SafeIcon name={p.icon} size={28} color="#0E0F13" />
                  </span>
                  <div>
                    <div className="font-ui font-bold text-[15px] text-white">
                      {p.title}
                    </div>
                    <div className="text-[13.5px] text-white/75">{p.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Center Cut-out (order-5 on mobile, center column on desktop, zero empty gap) */}
          <div className="order-5 lg:order-none lg:col-span-4 relative flex justify-center items-end w-full min-h-0 lg:min-h-[380px] lg:-mt-16 pointer-events-none z-10">
            <div
              data-hero-cutout
              className="relative w-[240px] sm:w-[280px] lg:w-[370px] aspect-[3/4]"
            >
              <Image
                src="/v4/hero-cutout.webp"
                alt="adspeek creative strategist"
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 768px) 280px, 420px"
                className="object-contain object-bottom"
              />
            </div>
          </div>

          {/* Right column: paragraph + CTA (order-3 on mobile so CTA sits above fold) */}
          <div className="order-3 lg:order-none lg:col-span-4 flex flex-col items-start gap-5 z-20 lg:-mt-2">
            <Link
              href="/start?service=audit"
              onClick={() => pushDataLayer('cta_click', { cta: 'audit_badge', location: 'hero' })}
              aria-label="Start with a free audit"
              className="hidden lg:grid group relative w-[108px] h-[108px] place-items-center"
            >
              <svg viewBox="0 0 132 132" width="108" height="108" className="v4-spin">
                <defs>
                  <path
                    id="hero-audit-path"
                    d="M66 66 m-52 0 a52 52 0 1 1 104 0 a52 52 0 1 1 -104 0"
                  />
                </defs>
                <circle cx="66" cy="66" r="65" fill="#0E0F13" />
                <text
                  fill="#FFFFFF"
                  style={{
                    fontFamily: 'var(--font-ui), Inter Tight, sans-serif',
                    fontSize: '11.5px',
                    fontWeight: 800,
                    letterSpacing: '0.2em',
                  }}
                >
                  <textPath href="#hero-audit-path">
                    START WITH A FREE AUDIT ✦ START WITH A FREE AUDIT ✦
                  </textPath>
                </text>
              </svg>
              <span className="absolute w-9 h-9 rounded-full bg-v4-lime grid place-items-center text-v4-ink font-ui font-bold text-[16px] transition-transform group-hover:scale-110">
                ↗
              </span>
            </Link>

            <p className="text-[15.5px] md:text-[17.5px] leading-[1.55] text-white/90 max-w-[380px]">
              We build Shopify stores and apps, run performance ads, and wire up tracking, with a
              process built so nothing slips, breaks or surprises you.
            </p>

            <Button
              href="/start"
              variant="lime"
              onClick={() => pushDataLayer('cta_click', { cta: 'start_project', location: 'hero' })}
            >
              Start a project
            </Button>
          </div>
        </div>
      </Container>

      {/* Two tilted ribbons at the bottom */}
      <div className="relative mt-4 md:mt-6 pb-5 select-none overflow-hidden" aria-hidden="true">
        <div
          data-ribbon="left"
          className="bg-v4-ink text-white py-3 whitespace-nowrap font-display uppercase text-[20px] md:text-[26px] tracking-[0.04em] -rotate-2 scale-105 border-y border-white/10"
        >
          {[...Array(4)].map((_, r) => (
            <span key={r} className="inline-flex items-center">
              {RIBBON_ITEMS.map((item, idx) => (
                <span key={`${r}-${idx}`} className="inline-flex items-center">
                  <span className="mx-5">{item}</span>
                  <span className="text-v4-lime">✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
        <div
          data-ribbon="right"
          className="bg-v4-lime text-v4-ink py-3 whitespace-nowrap font-display uppercase text-[20px] md:text-[26px] tracking-[0.04em] rotate-1 scale-105 -mt-2 border-y border-v4-ink/15"
        >
          {[...Array(4)].map((_, r) => (
            <span key={r} className="inline-flex items-center">
              {RIBBON_ITEMS.map((item, idx) => (
                <span key={`${r}-${idx}`} className="inline-flex items-center">
                  <span className="mx-5">{item}</span>
                  <span className="text-v4-blue">✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
