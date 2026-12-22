'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { Spark } from '@/components/icons';
import { Button, Container, Highlight, Label, Section } from '@/components/v4/ui';
import { pushDataLayer } from '@/lib/analytics';

const PRINCIPLES = [
  {
    title: 'Plan first',
    desc: 'We study your store, ads and data before we touch anything.',
  },
  {
    title: 'Ship carefully',
    desc: 'Every stage is previewed, checked and approved by you.',
  },
  {
    title: 'Explain plainly',
    desc: 'Weekly updates in simple words, never jargon.',
  },
];

const FAN_PHOTOS = [
  { src: '/v4/team-man.jpg', alt: 'adspeek strategist', rot: '-8deg', tx: '-18%', ty: '8%' },
  { src: '/v4/designer-drawing.jpg', alt: 'UI & brand design', rot: '-3deg', tx: '-6%', ty: '-4%' },
  { src: '/v4/swatches.jpg', alt: 'Visual identity swatches', rot: '2deg', tx: '6%', ty: '4%' },
  { src: '/v4/laptop-chair.jpg', alt: 'Shopify storefront build', rot: '7deg', tx: '16%', ty: '-2%' },
  { src: '/v4/sofa-laptops.jpg', alt: 'Studio team session', rot: '11deg', tx: '24%', ty: '10%' },
];

const CATEGORIES = [
  { name: 'Fashion', photo: '/v4/shoot-tees.jpg' },
  { name: 'Beauty', photo: '/v4/swatches.jpg' },
  { name: 'Food & drink', photo: '/v4/create.jpg' },
  { name: 'Home', photo: '/v4/laptop-chair.jpg' },
  { name: 'Tech', photo: '/v4/app-hand.jpg' },
  { name: 'Streetwear', photo: '/v4/wall-lime.jpg' },
];

export function WhoWeAre() {
  const [catIdx, setCatIdx] = useState(0);
  const [displayIdx, setDisplayIdx] = useState(0);

  // A9: Preload all ticker images on mount
  useEffect(() => {
    CATEGORIES.forEach((c) => {
      const img = new window.Image();
      img.src = c.photo;
    });
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;
    const id = setInterval(() => {
      setCatIdx((i) => (i + 1) % CATEGORIES.length);
    }, 2000);
    return () => clearInterval(id);
  }, []);

  // A9: Decode next image before swapping displayIdx so thumbnail never shows a blank frame
  useEffect(() => {
    if (catIdx === displayIdx) return;
    let cancelled = false;
    const nextPhoto = CATEGORIES[catIdx].photo;
    const img = new window.Image();
    img.src = nextPhoto;
    const finish = () => {
      if (!cancelled) setDisplayIdx(catIdx);
    };
    if (typeof img.decode === 'function') {
      img.decode().then(finish).catch(finish);
    } else {
      img.onload = finish;
      img.onerror = finish;
    }
    return () => {
      cancelled = true;
    };
  }, [catIdx, displayIdx]);

  const activeCat = CATEGORIES[displayIdx];

  return (
    <Section bg="off" id="who-we-are">
      <Container>
        <div className="grid grid-cols-1 desk:grid-cols-12 gap-12 items-start">
          {/* Left column */}
          <div className="desk:col-span-6">
            <Label tone="onLight" className="mb-4">
              Who we are
            </Label>

            <h2 className="isolate font-display uppercase text-[42px] tab:text-[64px] desk:text-[82px] leading-[0.98] text-v4-ink mb-6">
              Strategy first.
              <br />
              Creative that{' '}
              <span className="inline-block overflow-hidden h-[0.92em] leading-[0.92] align-bottom">
                <span className="inline-flex flex-col v4-roll leading-[0.92]">
                  <Highlight className="mx-0 px-[0.14em] leading-[0.92]">Sells.</Highlight>
                  <Highlight className="mx-0 px-[0.14em] leading-[0.92]">Converts.</Highlight>
                  <Highlight className="mx-0 px-[0.14em] leading-[0.92]">Scales.</Highlight>
                  <Highlight className="mx-0 px-[0.14em] leading-[0.92]">Retains.</Highlight>
                </span>
              </span>
            </h2>

            <p className="text-[16.5px] md:text-[18.5px] leading-[1.65] text-v4-muted max-w-[560px] mb-8">
              We plan from your numbers, build what moves them, and report back in plain language
              every week.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8 pt-6 border-t border-v4-line-light">
              {PRINCIPLES.map((p) => (
                <div key={p.title}>
                  <h3 className="font-ui font-extrabold text-[17px] text-v4-ink mb-1">
                    {p.title}
                  </h3>
                  <p className="text-[14px] leading-[1.55] text-v4-muted">{p.desc}</p>
                </div>
              ))}
            </div>

            <Button
              href="/about"
              variant="ink"
              onClick={() => pushDataLayer('cta_click', { location: 'who_we_are', cta: 'about' })}
            >
              About us
            </Button>
          </div>

          {/* Right column: Photo fan + Brands ticker card */}
          <div className="desk:col-span-6 flex flex-col gap-6 max-w-[560px] mx-auto w-full desk:max-w-none">
            {/* Photo fan */}
            <div
              data-photo-fan
              className="relative h-[300px] sm:h-[360px] flex items-center justify-center overflow-hidden rounded-[26px] bg-white border border-v4-line-light p-6"
            >
              {FAN_PHOTOS.map((ph, idx) => (
                <div
                  key={ph.src}
                  data-fan-card
                  data-rot={ph.rot}
                  data-tx={ph.tx}
                  data-ty={ph.ty}
                  style={{
                    transform: `translate(${ph.tx}, ${ph.ty}) rotate(${ph.rot})`,
                    zIndex: idx + 1,
                  }}
                  className="absolute w-[140px] sm:w-[170px] aspect-[3/4] rounded-[18px] overflow-hidden border-[5px] border-white shadow-soft bg-v4-card"
                >
                  <Image
                    src={ph.src}
                    alt={ph.alt}
                    fill
                    sizes="180px"
                    className="object-cover"
                  />
                </div>
              ))}

              {/* Made in India badge */}
              <div className="absolute right-4 bottom-4 z-20 rounded-full bg-v4-blue text-white px-4 py-2 font-ui font-extrabold text-[12px] tracking-[0.12em] uppercase inline-flex items-center gap-2 shadow-soft">
                <Spark size={14} color="#D7FF3A" />
                <span>Made in India</span>
              </div>
            </div>

            {/* Brands we grow in ticker card */}
            <div className="rounded-[24px] bg-white border border-v4-line-light p-5 flex items-center justify-between gap-4">
              <div>
                <div className="font-ui font-bold text-[12px] tracking-[0.14em] uppercase text-v4-blue mb-1">
                  Brands we grow in
                </div>
                <div className="font-display uppercase text-[32px] md:text-[40px] leading-none text-v4-ink">
                  {activeCat.name}
                </div>
                <div className="text-[13.5px] text-v4-muted mt-1.5">
                  and more, across India and abroad
                </div>
              </div>

              <div className="relative w-24 h-24 rounded-[16px] overflow-hidden shrink-0 border border-v4-line-light bg-v4-off">
                {CATEGORIES.map((c, idx) => (
                  <Image
                    key={c.photo}
                    src={c.photo}
                    alt={c.name}
                    fill
                    sizes="96px"
                    className={`object-cover transition-opacity duration-300 ${
                      idx === displayIdx ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
