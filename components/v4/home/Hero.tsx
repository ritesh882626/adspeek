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
    <section className="relative bg-v4-blue text-white v4-dots overflow-hidden pt-[104px] md:pt-[120px] pb-[64px] md:pb-0 md:min-h-[960px] flex flex-col justify-between">
      <Container className="relative z-10 flex-1 flex flex-col justify-between pt-4 md:pt-8">
        {/* Top / Main Grid */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Giant display heading behind/around cutout */}
          <div className="lg:col-span-12 relative">
            <h1
              data-hero-title
              className="font-display uppercase text-v4-lime leading-[0.86] tracking-[-0.02em] text-[84px] xs:text-[100px] sm:text-[116px] md:text-[180px] xl:text-[220px] select-none"
            >
              Growth
              <br />
              Studio
            </h1>
          </div>

          {/* Left column: tagline + 3 promises */}
          <div className="lg:col-span-4 flex flex-col gap-6 z-20 lg:-mt-8">
            <p className="font-ui font-bold text-[20px] md:text-[24px] leading-[1.25] text-white">
              Stores, apps, ads &amp; tracking{' '}
              <span className="text-v4-lime">for growing brands</span>
            </p>

            <div className="flex flex-col gap-4">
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

          {/* Center Cut-out */}
          <div className="lg:col-span-4 relative flex justify-center items-end min-h-[320px] md:min-h-[460px] lg:-mt-28 pointer-events-none z-10">
            <div data-hero-cutout className="relative w-[280px] sm:w-[340px] md:w-[420px] aspect-[3/4]">
              <Image
                src="/v4/hero-cutout.png"
                alt="adspeek creative strategist"
                fill
                priority
                sizes="(max-width: 768px) 320px, 420px"
                className="object-contain object-bottom"
              />
            </div>
          </div>

          {/* Right column: spinning audit badge + paragraph + CTA */}
          <div className="lg:col-span-4 flex flex-col items-start gap-6 z-20 lg:-mt-8">
            <Link
              href="/start?service=audit"
              onClick={() => pushDataLayer('cta_click', { cta: 'audit_badge', location: 'hero' })}
              aria-label="Start with a free audit"
              className="group relative w-[122px] h-[122px] grid place-items-center"
            >
              <svg viewBox="0 0 132 132" width="122" height="122" className="v4-spin">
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
              <span className="absolute w-10 h-10 rounded-full bg-v4-lime grid place-items-center text-v4-ink font-ui font-bold text-[18px] transition-transform group-hover:scale-110">
                ↗
              </span>
            </Link>

            <p className="text-[16px] md:text-[18px] leading-[1.6] text-white/90 max-w-[380px]">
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
      <div className="relative mt-10 md:mt-12 pb-6 select-none overflow-hidden" aria-hidden="true">
        <div
          data-ribbon="left"
          className="bg-v4-ink text-white py-3.5 whitespace-nowrap font-display uppercase text-[22px] md:text-[28px] tracking-[0.04em] -rotate-2 scale-105 border-y border-white/10"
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
          className="bg-v4-lime text-v4-ink py-3.5 whitespace-nowrap font-display uppercase text-[22px] md:text-[28px] tracking-[0.04em] rotate-1 scale-105 -mt-2 border-y border-v4-ink/15"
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
