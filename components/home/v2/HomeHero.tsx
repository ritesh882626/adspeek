'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { gsap, SplitText, useGSAP } from '@/lib/motion/gsap';
import Button from '@/components/shared/Button';

export const HomeHero: React.FC = () => {
  const heroRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const hero = heroRef.current;
      if (!hero) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;

      const mm = gsap.matchMedia();

      // Mobile & Tablet timeline (Section 3: Home Hero <= 1.1s)
      mm.add('(max-width: 1023px)', () => {
        const tl = gsap.timeline({ delay: 0.1 });

        tl.fromTo(hero, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out' });

        const h1 = hero.querySelector('h1');
        if (h1) {
          (SplitText as any).create(h1, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            linesClass: 'line-child',
            onSplit(self: any) {
              tl.from(
                self.lines,
                { yPercent: 100, duration: 0.7, stagger: 0.07, ease: 'power3.out' },
                0.2
              );
            },
          });

          const sellWord = h1.querySelector('.hero-sell');
          const underline = hero.querySelector('.hero-underline');

          if (sellWord) {
            tl.fromTo(
              sellWord,
              { clipPath: 'inset(0% 100% 0% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.5, ease: 'power2.out' },
              0.45
            );
          }

          if (underline) {
            tl.fromTo(
              underline,
              { scaleX: 0, opacity: 1 },
              { scaleX: 1, duration: 0.4, ease: 'power3.out' },
              0.6
            ).to(underline, { opacity: 0, duration: 0.5, ease: 'power1.out' }, '+=0.2');
          }
        }

        const svcRows = hero.querySelectorAll('ul li');
        if (svcRows.length > 0) {
          tl.fromTo(
            svcRows,
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'power3.out' },
            0.55
          );
        }

        const launchCard = hero.querySelector('.hero-launch');
        if (launchCard) {
          tl.fromTo(
            launchCard,
            { y: 20, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' },
            0.7
          );
          const launchImg = launchCard.querySelector('img');
          if (launchImg) {
            gsap.fromTo(
              launchImg,
              { scale: 1.06 },
              { scale: 1, duration: 4, ease: 'power1.out' }
            );
          }
        }
      });

      // Desktop timeline (M1, M4, U4)
      mm.add('(min-width: 1024px)', () => {
        const tl = gsap.timeline({ delay: 0.15 });

        tl.fromTo(
          hero.querySelector('.hero-noise'),
          { opacity: 0 },
          { opacity: 0.22, duration: 1, ease: 'power2.out' }
        )
          .fromTo(
            hero.querySelectorAll('.hero-plus span'),
            { rotate: 90, opacity: 0 },
            { rotate: 0, opacity: 0.5, stagger: 0.08, duration: 0.8, ease: 'expo.out' },
            '-=0.6'
          )
          .fromTo(
            hero.querySelector('.hero-launch'),
            { y: 40, opacity: 0 },
            { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out' },
            '-=0.5'
          );

        const h1 = hero.querySelector('h1');
        if (h1) {
          (SplitText as any).create(h1, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            linesClass: 'line-child',
            onSplit(self: any) {
              tl.from(
                self.lines,
                {
                  yPercent: 110,
                  duration: 1.2,
                  stagger: 0.08,
                  ease: 'expo.out',
                },
                0.1
              );
            },
          });

          const sellWord = h1.querySelector('.hero-sell');
          const underline = hero.querySelector('.hero-underline');

          if (sellWord) {
            tl.fromTo(
              sellWord,
              { clipPath: 'inset(0% 100% 0% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power2.out' },
              0.5
            );
          }

          if (underline) {
            tl.fromTo(
              underline,
              { scaleX: 0, opacity: 1 },
              { scaleX: 1, duration: 0.6, ease: 'expo.out' },
              0.7
            ).to(underline, { opacity: 0, duration: 0.8, ease: 'power1.out' }, '+=0.3');
          }

          // Desktop scroll scrub: H1 moves yPercent: -20 and letter-spacing tightens
          gsap.to(h1, {
            yPercent: -20,
            letterSpacing: '-0.065em',
            ease: 'none',
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }

        // Desktop scroll scale & radius
        gsap.to(hero, {
          scale: 0.94,
          borderRadius: 40,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    },
    { scope: heroRef }
  );

  return (
    <div className="px-2 sm:px-3 pt-2 sm:pt-3" id="top">
      <section
        ref={heroRef}
        data-section="hero"
        aria-label="Introduction"
        className="relative bg-night text-white rounded-[22px] sm:rounded-[28px] min-h-0 sm:min-h-[760px] lg:min-h-[780px] p-5 sm:p-8 lg:p-11 lg:pb-11 flex flex-col justify-between overflow-hidden isolate"
      >
        {/* Glow & Noise overlays */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 opacity-50 pointer-events-none"
          style={{
            background:
              'radial-gradient(60% 50% at 75% 15%, rgba(200, 240, 60, 0.10), transparent 70%), radial-gradient(50% 60% at 10% 100%, rgba(255, 255, 255, 0.06), transparent 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="hero-noise absolute inset-0 -z-10 opacity-20 mix-blend-overlay pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Top Row: H1 & Service list */}
        <div className="flex flex-col lg:flex-row justify-between items-start gap-8 lg:gap-10">
          <h1
            data-anim="split-lines"
            className="text-[58px] sm:text-[92px] lg:text-[136px] font-semibold leading-[0.92] lg:leading-[0.9] tracking-[-0.055em] m-0"
          >
            Shopify stores
            <span className="block lg:pl-[1.1em]">
              built to{' '}
              <span className="relative inline-block">
                <span className="hero-sell serif text-accent italic font-normal inline-block">sell.</span>
                <span
                  aria-hidden="true"
                  className="hero-underline absolute -bottom-1 left-0 w-full h-[6px] bg-accent rounded-full origin-left pointer-events-none"
                />
              </span>
            </span>
          </h1>

          <ul
            aria-label="What we do"
            className="list-none m-0 p-0 grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-col gap-3 lg:gap-2.5 text-[15px] sm:text-[16px] font-medium"
          >
            {[
              { num: '01', title: 'Shopify development', href: '/shopify-development' },
              { num: '02', title: 'Custom applications', href: '/applications' },
              { num: '03', title: 'Automation', href: '/automation' },
              { num: '04', title: 'Performance marketing', href: '/performance-marketing' },
            ].map((svc) => (
              <li key={svc.num}>
                <Link
                  href={svc.href}
                  className="inline-flex items-center gap-3 text-white/80 hover:text-white transition-colors group py-2.5 min-h-[44px]"
                >
                  <span className="text-[12px] font-mono text-muted group-hover:text-accent transition-colors">
                    {svc.num}
                  </span>
                  <span>{svc.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Middle: 4 "+" markers (hidden on mobile) */}
        <div
          aria-hidden="true"
          className="hero-plus hidden sm:flex justify-between items-center py-8 lg:py-12 text-white/40 text-[18px] font-light select-none"
        >
          <span>+</span>
          <span>+</span>
          <span>+</span>
          <span>+</span>
        </div>

        {/* Bottom Row: 3 cols -> 2 tablet -> 1 mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_auto_auto] items-end justify-between gap-8 pt-8 border-t border-white/10 lg:border-t-0">
          {/* Statement */}
          <p
            data-anim="fade-up"
            className="text-[18px] sm:text-[20px] leading-[1.35] tracking-[-0.02em] max-w-[500px] m-0"
          >
            <b className="font-semibold text-white">No templates dressed up as stores.</b>{' '}
            <b className="font-semibold text-white">No vague growth promises.</b>{' '}
            <span className="text-[#9A9F96]">Just Shopify builds, apps and ads that move real orders.</span>
          </p>

          {/* Copyright location tag: hidden tablet & mobile */}
          <span className="hidden lg:block text-[13px] text-[#9A9F96] tracking-tight">
            &copy; 2026 adspeek &middot; Gurugram, India
          </span>

          {/* Latest launch card */}
          <div className="hero-launch flex items-center gap-4 bg-white/5 border border-white/10 rounded-[18px] p-2 sm:p-2.5 max-w-full sm:max-w-[340px]">
            <div className="w-[100px] sm:w-[116px] aspect-[16/11] rounded-[10px] overflow-hidden bg-white/10 flex-shrink-0 relative">
              <Image
                src="/images/work/arhan-rugs-cover.jpg"
                alt="Arhan Rugs preview"
                fill
                sizes="132px"
                className="w-full h-full object-cover"
                priority
              />
            </div>
            <div className="flex flex-col justify-between py-1 gap-2 flex-1 min-w-0">
              <div>
                <small className="block text-[12px] text-[#9A9F96] uppercase tracking-wider">
                  Latest launch
                </small>
                <strong className="block text-[15px] font-semibold text-white truncate">
                  Arhan Rugs
                </strong>
                <p className="text-[12px] text-muted m-0 truncate">Luxury handcrafted rugs &middot; Shopify</p>
              </div>
              <Button href="https://arhanrugs.com/" target="_blank" variant="dark" className="!min-h-[36px] !text-[13px] !pl-3.5 !pr-1.5 self-start">
                See the store
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomeHero;
