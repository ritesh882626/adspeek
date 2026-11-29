'use client';

import React, { useRef } from 'react';
import SectionHead from '@/components/shared/SectionHead';
import Button from '@/components/shared/Button';
import StoreWindowCard from '@/components/shared/StoreWindowCard';
import { gsap, useGSAP } from '@/lib/motion/gsap';

export const HomeShopify: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  // U1: All 9 stores from data/portfolio.json with fixed cover images
  const shopifyStores = [
    {
      name: 'Simons',
      category: 'Department store · Canada',
      imageSrc: '/images/work/simons-cover.jpg',
      href: 'https://www.simons.ca/en',
    },
    {
      name: "Mark's",
      category: 'Apparel & workwear · Canada',
      imageSrc: '/images/work/marks-cover.jpg',
      href: 'https://www.marks.com/en.html',
    },
    {
      name: 'Sporting Life',
      category: 'Sportswear & outdoor · Canada',
      imageSrc: '/images/work/sportinglife-cover.jpg',
      href: 'https://www.sportinglife.ca/',
    },
    {
      name: 'Yellow',
      category: 'Footwear & fashion · Canada',
      imageSrc: '/images/work/yellow-cover.jpg',
      href: 'https://www.yellowshoes.com/',
    },
    {
      name: 'Arhan Rugs',
      category: 'Luxury handcrafted rugs · Shopify',
      imageSrc: '/images/work/arhan-rugs-cover.jpg',
      href: 'https://arhanrugs.com/',
    },
    {
      name: 'HiHomes',
      category: 'Home décor & textiles · India',
      imageSrc: '/images/work/hihomes-cover.jpg',
      href: 'https://www.hihomes.in/',
    },
    {
      name: 'Mi Amour',
      category: 'Fashion & lingerie · Canada',
      imageSrc: '/images/work/miamour-cover.jpg',
      href: 'https://miamour.ca/',
    },
    {
      name: 'Reliquary House',
      category: 'Artisanal jewellery · Headless',
      imageSrc: '/images/work/reliquary-cover.jpg',
      href: 'https://reliquaryhouse.com/pages/the-house',
    },
    {
      name: 'Pawnourish',
      category: 'Pet nutrition & wellness · India',
      imageSrc: '/images/work/pawnourish-cover.jpg',
      href: 'https://www.pawnourish.in/',
    },
  ];

  const serviceRows = [
    { key: 'Custom theme builds', val: 'Liquid · Online Store 2.0' },
    { key: 'Headless storefronts', val: 'Hydrogen · Next.js' },
    { key: 'Migrations to Shopify', val: 'WooCommerce, Wix, custom' },
    { key: 'Store redesigns', val: 'Look, structure, checkout' },
    { key: 'Speed & conversion fixes', val: 'Core Web Vitals · CRO' },
    { key: 'Apps & integrations', val: 'Payments, shipping, ERPs' },
  ];

  const facts = [
    {
      title: 'Built for phones first',
      desc: 'Most of your shoppers browse on a phone, so every section is designed there before desktop.',
    },
    {
      title: 'Fast by default',
      desc: 'Lean themes, compressed images and only the apps a store needs.',
    },
    {
      title: 'Ready for ads',
      desc: 'Pixel, Conversions API and GA4 set up before launch, not after.',
    },
    {
      title: 'Yours to run',
      desc: 'A handover walkthrough so your team can edit pages and products without us.',
    },
  ];

  useGSAP(
    () => {
      const pinEl = pinRef.current;
      const track = trackRef.current;
      if (!pinEl || !track) return;

      const mm = gsap.matchMedia();

      // Desktop pinned horizontal gallery (H1 fix)
      mm.add('(min-width: 1024px)', () => {
        const amountToScroll = track.scrollWidth - track.clientWidth;
        if (amountToScroll <= 0) return;

        gsap.to(track, {
          x: -amountToScroll,
          ease: 'none',
          scrollTrigger: {
            trigger: pinEl,
            pin: pinEl,
            pinSpacing: true,
            start: 'top top+=96',
            end: () => `+=${amountToScroll}`,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
      });

      // Mobile & Tablet swipe gallery with centered scaling, progress line, and counter
      mm.add('(max-width: 1023px)', () => {
        let ticking = false;
        const cards = track.querySelectorAll<HTMLElement>('.snap-start');

        const onScroll = () => {
          if (!ticking) {
            requestAnimationFrame(() => {
              const scrollLeft = track.scrollLeft;
              const maxScroll = track.scrollWidth - track.clientWidth;
              const ratio = maxScroll > 0 ? scrollLeft / maxScroll : 0;

              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${Math.max(0.11, ratio)})`;
              }

              const trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
              let closestIdx = 0;
              let minDiff = Infinity;

              cards.forEach((card, idx) => {
                const rect = card.getBoundingClientRect();
                const cardCenter = rect.left + rect.width / 2;
                const diff = Math.abs(trackCenter - cardCenter);
                if (diff < minDiff) {
                  minDiff = diff;
                  closestIdx = idx;
                }

                if (diff < rect.width * 0.7) {
                  const factor = Math.max(0, 1 - diff / (rect.width * 0.7));
                  const scale = 0.94 + 0.06 * factor;
                  const opacity = 0.6 + 0.4 * factor;
                  card.style.transform = `scale(${scale})`;
                  card.style.opacity = `${opacity}`;
                } else {
                  card.style.transform = 'scale(0.94)';
                  card.style.opacity = '0.6';
                }
              });

              if (counterRef.current) {
                counterRef.current.textContent = `${closestIdx + 1} / ${cards.length}`;
              }

              ticking = false;
            });
            ticking = true;
          }
        };

        track.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        // Service rows: keys slide 16px, values fade (stagger 0.04)
        const rows = sectionRef.current?.querySelectorAll<HTMLElement>('.service-row');
        if (rows && rows.length > 0) {
          gsap.fromTo(
            rows,
            { x: -16, opacity: 0 },
            {
              x: 0,
              opacity: 1,
              duration: 0.6,
              stagger: 0.04,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: rows[0],
                start: 'top 88%',
                once: true,
              },
            }
          );
        }

        // Facts strip: rule draws, items rise
        const factsStrip = sectionRef.current?.querySelector<HTMLElement>('.facts-strip');
        if (factsStrip) {
          const factItems = factsStrip.querySelectorAll('.fact-item');
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: factsStrip,
              start: 'top 88%',
              once: true,
            },
          });

          tl.fromTo(
            factsStrip,
            { borderTopColor: 'transparent' },
            { borderTopColor: 'var(--line, #E5E7EB)', duration: 0.6, ease: 'power2.out' }
          ).fromTo(
            factItems,
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: 'power3.out' },
            '-=0.3'
          );
        }

        return () => {
          track.removeEventListener('scroll', onScroll);
        };
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="wrap py-16 sm:py-20 lg:py-28 overflow-x-clip" id="shopify" data-section="shopify">
      <SectionHead
        label="(01)"
        word="Shopify."
        sub="our main craft"
        description="Most of what we do starts here. Fast, well-built stores for brands selling across India and overseas."
      />

      {/* Top summary row: craft overview + service rows */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-8 lg:gap-14 items-start mb-12">
        <div>
          <h3 className="text-[24px] sm:text-[30px] font-medium leading-[1.08] tracking-[-0.035em] mb-4">
            From a first store to a full headless rebuild.
          </h3>
          <p className="text-[15px] sm:text-[16px] leading-[1.5] text-muted max-w-[480px] mb-6">
            Nine live storefronts built for scale. Browse below to see real production work running on Shopify and Shopify Plus.
          </p>
          <Button href="/shopify-development" variant="dark">
            Shopify development
          </Button>
        </div>

        <ul className="divide-y divide-line border-t border-line list-none m-0 p-0">
          {serviceRows.map((row, i) => (
            <li
              key={i}
              className="service-row flex flex-col sm:flex-row sm:items-baseline justify-between py-3 gap-1 sm:gap-4 text-[15px]"
            >
              <span className="font-semibold text-ink text-[16px] sm:text-[17px]">{row.key}</span>
              <span className="text-muted text-[13px] sm:text-[14px] sm:text-right">{row.val}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Horizontal Gallery: all 9 stores wrapped with overflow-x-clip for pin */}
      <div ref={pinRef} className="w-full my-6 flex flex-col justify-center overflow-x-clip">
        <div className="flex items-center justify-between mb-4 px-1">
          <span className="lbl text-muted text-[13px]">
            Selected storefronts ({shopifyStores.length})
          </span>
          <span className="text-[12px] text-muted font-mono hidden sm:inline">
            Scroll or swipe to explore
          </span>
        </div>

        <div
          ref={trackRef}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory lg:overflow-visible lg:snap-none no-scrollbar pb-4 pt-1"
        >
          {shopifyStores.map((store, i) => (
            <div
              key={i}
              className="w-[280px] sm:w-[340px] lg:w-[380px] flex-shrink-0 snap-start"
            >
              <StoreWindowCard
                name={store.name}
                category={store.category}
                imageSrc={store.imageSrc}
                href={store.href}
              />
            </div>
          ))}
        </div>

        {/* Mobile progress line and counter (Section 3: Shopify Gallery) */}
        <div className="lg:hidden flex items-center justify-between gap-4 mt-3 px-1">
          <div className="flex-1 h-[2px] bg-line rounded-full overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full bg-ink origin-left transition-transform duration-100"
              style={{ transform: 'scaleX(0.11)' }}
            />
          </div>
          <span ref={counterRef} className="text-[12px] font-mono text-muted flex-shrink-0">
            1 / {shopifyStores.length}
          </span>
        </div>
      </div>

      {/* Facts Strip */}
      <div className="facts-strip grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-14 pt-10 border-t border-line">
        {facts.map((fact, i) => (
          <div key={i} className="fact-item flex flex-col gap-1.5">
            <strong className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.03em] leading-snug text-ink">
              {fact.title}
            </strong>
            <span className="text-[13px] sm:text-[14px] leading-relaxed text-muted">
              {fact.desc}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default HomeShopify;
