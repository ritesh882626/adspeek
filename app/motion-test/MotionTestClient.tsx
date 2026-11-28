'use client';

import React, { useRef } from 'react';
import useAnimPrimitives from '@/components/motion/useAnimPrimitives';
import Button from '@/components/shared/Button';
import MarqueeBand from '@/components/shared/MarqueeBand';

export default function MotionTestClient() {
  const containerRef = useRef<HTMLDivElement>(null);
  useAnimPrimitives(containerRef);

  return (
    <div ref={containerRef} className="py-20 bg-paper text-ink space-y-28">
      {/* Test Section 1: SplitText Lines & Chars */}
      <section className="wrap">
        <span className="lbl text-muted">(01 / Type Reveals)</span>
        <div className="mt-6 space-y-8">
          <h1
            data-anim="split-lines"
            className="text-[48px] sm:text-[84px] lg:text-[112px] font-semibold leading-[0.9] tracking-[-0.055em]"
          >
            Shopify stores <br />
            <span className="serif italic text-accent">built to sell.</span>
          </h1>

          <div
            data-anim="split-chars"
            className="text-[60px] sm:text-[90px] font-semibold tracking-[-0.06em] text-ink"
          >
            Award-Level Motion.
          </div>

          <h2 data-anim="split" className="text-[32px] sm:text-[48px] font-medium tracking-tight">
            Masked word reveals arriving dynamically with <em className="serif italic">precision.</em>
          </h2>
        </div>
      </section>

      {/* Test Section 2: Reading Highlight Words Scrub */}
      <section className="wrap">
        <span className="lbl text-muted">(02 / Reading Highlight Scrub)</span>
        <div className="mt-6 max-w-[800px]">
          <p
            data-anim="words"
            className="text-[28px] sm:text-[40px] leading-[1.2] font-medium tracking-[-0.02em] text-dim"
          >
            We don't build generic brochure sites. We craft bespoke Shopify Plus storefronts, custom
            high-converting applications, and automated operations that compound your revenue over time.
          </p>
        </div>
      </section>

      {/* Test Section 3: Stagger, Cards & 3D Tilt */}
      <section className="wrap">
        <span className="lbl text-muted">(03 / Cards &amp; 3D Hover Tilt)</span>
        <div data-anim="stagger" className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { title: 'Custom Theme Architecture', desc: 'Built clean from scratch in Liquid.' },
            { title: 'Checkout & CRO Optimization', desc: 'Removing friction at every click.' },
            { title: 'Custom Automation Flows', desc: 'Automating WhatsApp, ERP, & orders.' },
          ].map((item, i) => (
            <div
              key={i}
              data-anim="card"
              className="bg-card rounded-[20px] p-8 border border-line shadow-sm cursor-pointer"
            >
              <span className="lbl text-muted">0{i + 1}</span>
              <h3 className="text-[22px] font-semibold text-ink mt-3 mb-2">{item.title}</h3>
              <p className="text-[15px] text-muted leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Test Section 4: Image Reveal & Parallax */}
      <section className="wrap">
        <span className="lbl text-muted">(04 / Clip-Path Image Reveal)</span>
        <div className="mt-8 max-w-[900px]">
          <div
            data-anim="img-reveal"
            className="relative aspect-[16/9] rounded-[20px] overflow-hidden bg-line"
          >
            <img
              src="/images/v2/brand-card.jpg"
              alt="Brand Card Test"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Test Section 5: Number Count Tween */}
      <section className="wrap">
        <span className="lbl text-muted">(05 / Number Count Tween)</span>
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-6">
          {[
            { num: '14+', label: 'Shopify Stores' },
            { num: '99%', label: 'CSAT Rating' },
            { num: '4x', label: 'Speed Increase' },
            { num: '24h', label: 'Support Response' },
          ].map((stat, i) => (
            <div
              key={i}
              data-anim="count"
              className="bg-card rounded-[16px] p-6 border border-line text-center"
            >
              <b className="block text-[44px] font-bold text-ink leading-tight">{stat.num}</b>
              <span className="lbl text-muted mt-1 block">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Test Section 6: Velocity Marquee */}
      <div>
        <div className="wrap mb-4">
          <span className="lbl text-muted">(06 / Continuous Velocity Marquee)</span>
        </div>
        <MarqueeBand
          items={[
            'Shopify 2.0 & Plus',
            'Full Custom Builds',
            'Theme Migrations',
            'Performance Marketing',
            'Internal Tools & Web Apps',
          ]}
        />
      </div>

      {/* Test Section 7: Buttons & UI Controls */}
      <section className="wrap pb-20">
        <span className="lbl text-muted">(07 / Buttons &amp; Dot Design)</span>
        <div className="mt-6 flex flex-wrap gap-4 items-center">
          <Button variant="dark">Dark Button</Button>
          <Button variant="light">Light Button</Button>
          <Button variant="ghost" className="bg-ink !text-white">
            Ghost Button
          </Button>
          <Button variant="plain">Plain Button</Button>
        </div>
      </section>
    </div>
  );
}
