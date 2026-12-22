'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { gsap, ScrollTrigger, useGSAP, GSAP_MM_CONDITIONS } from '@/lib/gsap';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services/' },
  { label: 'Free tools', href: '/tools/' },
  { label: 'About us', href: '/about/' },
  { label: 'Blog', href: '/blog/' },
  { label: 'Contact', href: '/contact/' },
];

export function Nav() {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);

  // Hide site nav on /quote* (QuoteHeader owns /quote)
  const isQuote = pathname.startsWith('/quote');

  // Close mobile menu on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Body scroll lock, Esc key, focus trap, and resize > 900px close
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        burgerRef.current?.focus();
      }
      if (e.key === 'Tab' && sheetRef.current) {
        const focusables = sheetRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const onResize = () => {
      if (window.innerWidth > 900) setOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);

    // Move focus into menu
    const firstLink = sheetRef.current?.querySelector<HTMLElement>('a[href]');
    firstLink?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  // Scroll hide/show & blur backdrop
  useGSAP(
    () => {
      if (isQuote || !navRef.current) return;
      const navEl = navRef.current;

      const mm = gsap.matchMedia();
      mm.add(GSAP_MM_CONDITIONS, (ctx) => {
        const reduce = ctx.conditions?.reduce;

        const st = ScrollTrigger.create({
          start: 'top top',
          end: 'max',
          onUpdate: (self) => {
            const y = self.scroll();
            setScrolled(y > 40);
            if (reduce || open) return;
            if (y > 80 && self.direction === 1) {
              gsap.to(navEl, { yPercent: -110, duration: 0.28, ease: 'power2.out', overwrite: true });
            } else if (self.direction === -1 || y <= 80) {
              gsap.to(navEl, { yPercent: 0, duration: 0.28, ease: 'power2.out', overwrite: true });
            }
          },
        });

        return () => st.kill();
      });
    },
    { scope: navRef, dependencies: [isQuote, open] }
  );

  // Mobile sheet entrance GSAP
  useGSAP(
    () => {
      if (!open || !sheetRef.current) return;
      const sheet = sheetRef.current;
      const items = sheet.querySelectorAll('.mob-nav-item');

      const mm = gsap.matchMedia();
      mm.add(GSAP_MM_CONDITIONS, (ctx) => {
        if (ctx.conditions?.reduce) {
          gsap.fromTo(sheet, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
          return;
        }
        gsap.fromTo(
          sheet,
          { clipPath: 'inset(0% 0% 100% 0% round 24px)', autoAlpha: 0.9 },
          { clipPath: 'inset(0% 0% 0% 0% round 24px)', autoAlpha: 1, duration: 0.36, ease: 'power3.out' }
        );
        gsap.fromTo(
          items,
          { y: 24, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.32, stagger: 0.05, ease: 'power3.out', delay: 0.08 }
        );
      });
    },
    { dependencies: [open] }
  );

  if (isQuote) return null;

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header
      ref={navRef}
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled ? 'bg-brand-ground/90 backdrop-blur-md border-b border-brand-border/60' : 'bg-transparent'
      }`}
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <nav
        aria-label="Primary"
        className="max-w-[1392px] mx-auto px-4 sm:px-5 py-2.5 min-[901px]:py-4 flex items-center justify-between gap-3"
      >
        {/* Wordmark */}
        <Link
          href="/"
          className="inline-flex items-baseline font-display text-[22px] font-bold tracking-[-0.04em] text-brand-navy min-h-[44px] items-center shrink-0"
        >
          adspeek
          <span className="w-[7px] h-[7px] rounded-full bg-brand-blue ml-0.5 inline-block" aria-hidden="true" />
        </Link>

        {/* Desktop Pill Nav (> 900px) */}
        <div className="hidden min-[901px]:flex items-center gap-1 bg-white border border-brand-border rounded-pill p-1.5">
          {NAV_LINKS.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? 'page' : undefined}
                className={`text-[14px] font-medium px-4 py-2 rounded-pill transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-brand-blue-tint text-brand-blue-dark font-semibold'
                    : 'text-brand-navy hover:bg-brand-ground'
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        {/* Desktop CTA (> 900px) */}
        <Link
          href="/start/"
          className="hidden min-[901px]:inline-flex items-center gap-2 bg-brand-navy text-white font-display font-semibold text-[14px] px-5 h-[46px] rounded-pill hover:bg-brand-navy-800 transition-colors shrink-0"
        >
          Start a project
          <span className="w-2 h-2 rounded-full bg-brand-lime" aria-hidden="true" />
        </Link>

        {/* Mobile Sticky Actions (<= 900px) */}
        <div className="flex min-[901px]:hidden items-center gap-2">
          <Link
            href="/start/"
            className="inline-flex items-center gap-1.5 bg-brand-navy text-white font-display font-semibold text-[13px] px-3.5 min-h-[44px] rounded-pill whitespace-nowrap"
          >
            Start a project
            <span className="w-1.5 h-1.5 rounded-full bg-brand-lime" aria-hidden="true" />
          </Link>

          <button
            ref={burgerRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav-sheet"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="w-[46px] h-[46px] rounded-full bg-brand-navy text-white grid place-items-center cursor-pointer border-0 shrink-0"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h10'} />
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile Full-Width Sheet */}
      {open && (
        <div
          id="mobile-nav-sheet"
          ref={sheetRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="min-[901px]:hidden fixed inset-x-3 top-[68px] z-50 bg-brand-navy text-white rounded-[24px] p-4 flex flex-col gap-1 shadow-[0_24px_50px_rgba(11,21,51,0.35)] border-2 border-brand-navy-line"
        >
          {NAV_LINKS.map((l) => {
            const active = isActive(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`mob-nav-item font-display text-[22px] font-semibold px-4 py-3 rounded-[14px] min-h-[48px] flex items-center ${
                  active ? 'bg-brand-navy-800 text-brand-lime' : 'text-white hover:bg-brand-navy-800'
                }`}
              >
                {l.label}
              </Link>
            );
          })}
          <Link
            href="/start/"
            onClick={() => setOpen(false)}
            className="mob-nav-item mt-2 text-center bg-brand-lime text-brand-navy font-display font-bold text-[16px] py-3.5 px-5 rounded-pill min-h-[48px] flex items-center justify-center"
          >
            Start a project →
          </Link>
        </div>
      )}
    </header>
  );
}

export default Nav;
