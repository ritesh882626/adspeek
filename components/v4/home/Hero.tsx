'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDiag } from '@/components/icons';
import { pushDataLayer } from '@/lib/analytics';

const PROMISES = [
  {
    title: 'Fixed scope',
    desc: 'In writing, before we start',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" aria-hidden="true">
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M8.5 8h7M8.5 12h7M8.5 16h4" />
      </svg>
    ),
  },
  {
    title: 'One project lead',
    desc: 'On your WhatsApp group',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" aria-hidden="true">
        <path d="M4 5h16v11H9l-5 4z" />
        <path d="M8 9.5h8M8 12.5h5" />
      </svg>
    ),
  },
  {
    title: 'You own it all',
    desc: 'Accounts, code and files',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" aria-hidden="true">
        <circle cx="9" cy="14" r="4" />
        <path d="M12.5 11.5L20 4M17 7l3 3" />
      </svg>
    ),
  },
];

const LETTERS = ['G', 'r', 'o', 'w', 't', 'h'];

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMobile, setIsMobile] = useState<boolean | null>(null);
  const [reducedOrSaveData, setReducedOrSaveData] = useState(false);

  // Pick desktop vs mobile video cleanly via matchMedia('(max-width:700px)')
  useEffect(() => {
    const mqMobile = window.matchMedia('(max-width: 700px)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;

    const sync = () => {
      setIsMobile(mqMobile.matches);
      setReducedOrSaveData(mqReduced.matches || !!conn?.saveData);
    };
    sync();

    mqMobile.addEventListener('change', sync);
    mqReduced.addEventListener('change', sync);
    return () => {
      mqMobile.removeEventListener('change', sync);
      mqReduced.removeEventListener('change', sync);
    };
  }, []);

  // Load & play only matching source, pause when hero is off-screen
  useEffect(() => {
    const v = videoRef.current;
    const hero = heroRef.current;
    if (!v || !hero || isMobile === null) return;

    const src = isMobile ? '/v4/hero/hero-mobile.mp4' : '/v4/hero/hero-desktop.mp4';
    if (reducedOrSaveData) {
      v.removeAttribute('src');
      v.pause();
      return;
    }

    if (v.getAttribute('data-src') !== src) {
      v.setAttribute('data-src', src);
      v.src = src;
      v.load();
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            v.play().catch(() => {});
          } else {
            v.pause();
          }
        }
      },
      { threshold: 0.05 }
    );
    io.observe(hero);

    return () => io.disconnect();
  }, [isMobile, reducedOrSaveData]);

  const poster =
    isMobile === true
      ? '/v4/hero/hero-mobile-poster.jpg'
      : '/v4/hero/hero-desktop-poster.jpg';

  return (
    <section
      ref={heroRef}
      id="hero"
      data-v5-hero
      className="v5-hero relative h-[100svh] min-h-[600px] tab:min-h-[640px] max-h-none tab:max-h-[1000px] overflow-hidden isolate text-white"
    >
      {/* Video layer */}
      <div className="v5-vwrap absolute inset-0 -z-20 flex justify-center pointer-events-none">
        <video
          ref={videoRef}
          data-v5-video
          muted
          playsInline
          loop
          autoPlay={!reducedOrSaveData}
          preload="metadata"
          poster={poster}
          className="h-full w-full tab:w-auto tab:aspect-[544/720] object-cover origin-[50%_40%]"
        />
      </div>

      {/* Top/bottom shade + film grain + scroll dark layer */}
      <div className="v5-shade absolute inset-0 -z-10 pointer-events-none" />
      <div className="v5-grain absolute -inset-1/2 -z-10 pointer-events-none opacity-[0.09] mix-blend-overlay" />
      <div
        data-v5-dark
        className="absolute inset-0 -z-10 bg-v4-ink opacity-0 pointer-events-none"
      />

      {/* Desktop extras (>=1100px) */}
      <div
        className="hidden desk:flex items-center gap-3 absolute left-[40px] top-1/2 font-ui font-bold text-[11px] tracking-[0.24em] uppercase opacity-65 select-none pointer-events-none"
        style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        aria-hidden="true"
      >
        <span className="v5-scrollline" />
        <span>Scroll</span>
      </div>
      <div
        className="hidden desk:block absolute right-[40px] top-1/2 -translate-y-1/2 font-ui font-bold text-[11px] tracking-[0.24em] uppercase opacity-65 select-none pointer-events-none"
        style={{ writingMode: 'vertical-rl' }}
        aria-hidden="true"
      >
        India · Abroad
      </div>

      {/* Content stage */}
      <div className="relative h-full flex flex-col items-center justify-end px-[20px] tab:px-[32px] desk:px-[40px] pb-[24px] tab:pb-[32px] desk:pb-[34px]">
        <p
          data-v5-fade
          data-fade-delay="0.55"
          className="font-ui font-semibold text-[11px] tab:text-[13px] tracking-[0.14em] tab:tracking-[0.16em] uppercase text-center mb-1.5 opacity-95"
        >
          <span className="hidden tab:inline">Shopify </span>stores{' '}
          <b className="text-v4-lime font-bold">·</b> Apps{' '}
          <b className="text-v4-lime font-bold">·</b>{' '}
          <span className="hidden tab:inline">Performance </span>ads{' '}
          <b className="text-v4-lime font-bold">·</b> Tracking
        </p>

        <h1
          data-v5-word
          aria-label="Growth studio"
          className="relative w-full text-center font-display uppercase text-v4-lime leading-[0.8] tracking-[-0.005em] whitespace-nowrap select-none text-[29.5vw] tab:text-[min(30vw,36vh)] desk:text-[min(31.5vw,40vh)]"
        >
          {LETTERS.map((ch, idx) => (
            <span
              key={idx}
              className="inline-block overflow-hidden align-bottom pt-[0.04em]"
            >
              <span data-v5-letter className="inline-block will-change-transform">
                {ch}
              </span>
            </span>
          ))}
          <span
            data-v5-script
            aria-hidden="true"
            className="font-script normal-case text-white tracking-normal whitespace-nowrap absolute left-1/2 top-1/2 leading-none text-[0.5em] tab:text-[0.42em]"
            style={{
              transform: 'translate(-45%, -34%) rotate(-8deg)',
              textShadow: '0 6px 30px rgba(0,0,0,0.35)',
            }}
          >
            Studio
          </span>
        </h1>

        <p
          data-v5-fade
          data-fade-delay="0.7"
          className="font-ui font-semibold text-[11px] tab:text-[13px] tracking-[0.14em] tab:tracking-[0.16em] uppercase text-center mt-3.5 opacity-95"
        >
          For growing brands in India and abroad
        </p>

        {/* Bottom row */}
        <div
          data-v5-fade
          data-fade-delay="0.9"
          className="w-full flex flex-col desk:flex-row desk:items-end justify-between gap-[18px] tab:gap-[22px] desk:gap-[24px] mt-[20px] desk:mt-[26px]"
        >
          {/* 3 Promises */}
          <div className="flex items-start tab:items-center justify-between desk:justify-start gap-2 tab:gap-[26px]">
            {PROMISES.map((pm) => (
              <div
                key={pm.title}
                className="flex flex-col tab:flex-row items-start tab:items-center gap-1.5 tab:gap-2.5"
              >
                <span className="w-[34px] h-[34px] rounded-[10px] bg-white/12 border border-white/18 grid place-items-center backdrop-blur-sm shrink-0">
                  {pm.icon}
                </span>
                <div>
                  <b className="block font-ui font-bold text-[12px] tab:text-[13.5px] leading-tight">
                    {pm.title}
                  </b>
                  <span className="hidden tab:block text-[12px] text-white/70 leading-tight">
                    {pm.desc}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Badge + CTAs */}
          <div className="flex items-center justify-between desk:justify-end gap-2.5 tab:gap-3">
            <Link
              href="/start?service=audit"
              onClick={() => pushDataLayer('cta_click', { cta: 'audit_badge', location: 'hero' })}
              aria-label="Start with a free audit"
              className="hidden tab:grid place-items-center relative w-[88px] h-[88px] desk:w-[96px] desk:h-[96px] shrink-0 order-3 desk:order-none ml-auto desk:ml-0 group"
            >
              <svg viewBox="0 0 132 132" width="100%" height="100%" className="v4-spin">
                <defs>
                  <path
                    id="v5-audit-path"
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
                  <textPath href="#v5-audit-path">
                    START WITH A FREE AUDIT ✦ START WITH A FREE AUDIT ✦
                  </textPath>
                </text>
              </svg>
              <span className="absolute w-[34px] h-[34px] rounded-full bg-v4-lime grid place-items-center text-v4-ink transition-transform group-hover:scale-110">
                <ArrowDiag size={15} color="#0E0F13" />
              </span>
            </Link>

            <Link
              href="/work"
              onClick={() => pushDataLayer('cta_click', { cta: 'see_work', location: 'hero' })}
              className="v4-btn flex-1 tab:flex-none inline-flex items-center justify-between gap-3 rounded-full border-[1.5px] border-white/40 bg-v4-ink/20 backdrop-blur-sm text-white font-ui font-extrabold text-[13.5px] tab:text-[14px] pl-[18px] tab:pl-[22px] pr-[7px] py-[7px] whitespace-nowrap"
            >
              <span>See our work</span>
              <span className="v4-ar w-[36px] h-[36px] tab:w-[38px] tab:h-[38px] rounded-full bg-white/15 grid place-items-center shrink-0">
                <ArrowDiag size={15} color="#FFFFFF" />
              </span>
            </Link>

            <Link
              href="/start"
              onClick={() => pushDataLayer('cta_click', { cta: 'start_project', location: 'hero' })}
              className="v4-btn flex-1 tab:flex-none inline-flex items-center justify-between gap-3 rounded-full bg-v4-lime text-v4-ink font-ui font-extrabold text-[13.5px] tab:text-[14px] pl-[18px] tab:pl-[22px] pr-[7px] py-[7px] whitespace-nowrap"
            >
              <span>Start a project</span>
              <span className="v4-ar w-[36px] h-[36px] tab:w-[38px] tab:h-[38px] rounded-full bg-v4-ink grid place-items-center shrink-0">
                <ArrowDiag size={15} color="#D7FF3A" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
