'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Spark, ServiceIcon, ArrowDiag, type ServiceIconName } from '@/components/icons';
import { SITE_CONFIG, getWhatsAppUrl } from '@/content/site';
import { pushDataLayer } from '@/lib/analytics';

type NavService = {
  href: string;
  label: string;
  desc: string;
  icon: ServiceIconName;
  key: string;
};

const NAV_SERVICES: NavService[] = [
  {
    href: '/shopify-development',
    label: 'Shopify stores',
    desc: 'Custom storefronts built for speed, UPI/COD and conversion.',
    icon: 'store',
    key: 'shopify',
  },
  {
    href: '/applications',
    label: 'App development',
    desc: 'iOS, Android and web apps customers actually open every day.',
    icon: 'app',
    key: 'apps',
  },
  {
    href: '/performance-marketing',
    label: 'Performance marketing',
    desc: 'Meta & Google ads + scroll-stopping creative backed by clean tracking.',
    icon: 'ads',
    key: 'marketing',
  },
  {
    href: '/automation',
    label: 'Automation & tracking',
    desc: 'Server-side CAPI, WhatsApp flows and reporting that tells the truth.',
    icon: 'auto',
    key: 'automation',
  },
];

const NAV_LINKS = [
  { href: '/work', label: 'Our work', item: 'work' },
  { href: '/about', label: 'About', item: 'about' },
  { href: '/locations', label: 'Locations', item: 'locations' },
  { href: '/guides', label: 'Blog', item: 'blog' },
  { href: '/contact', label: 'Contact', item: 'contact' },
];

type Props = {
  variant?: 'onBlue' | 'onLight' | 'onHero';
  showPhonePill?: boolean;
};

export function Header({ variant = 'onBlue', showPhonePill = false }: Props) {
  const pathname = usePathname() || '/';
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sticky, setSticky] = useState(false);
  const [hidden, setHidden] = useState(false);

  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastYRef = useRef(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);

  // Sticky & hide-on-scroll-down / show-on-scroll-up (80px threshold on hero)
  useEffect(() => {
    const threshold = variant === 'onHero' ? 80 : 120;
    const onScroll = () => {
      const y = window.scrollY;
      setSticky(y > threshold);
      if (y > 220 && y > lastYRef.current + 6 && !mobileOpen && !megaOpen) {
        setHidden(true);
      } else if (y < lastYRef.current - 4 || y <= threshold) {
        setHidden(false);
      }
      lastYRef.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileOpen, megaOpen, variant]);

  // Lock body scroll & Esc handler for mobile sheet
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setMobileOpen(false);
          burgerRef.current?.focus();
        }
      };
      window.addEventListener('keydown', onKey);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', onKey);
      };
    }
    document.body.style.overflow = '';
    return undefined;
  }, [mobileOpen]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
    setMegaOpen(false);
  }, [pathname]);

  const openMega = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setMegaOpen(true);
  };

  const scheduleCloseMega = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setMegaOpen(false), 150);
  };

  const isHero = variant === 'onHero';
  const isBlue = variant === 'onBlue' || isHero;
  const headerBg = sticky
    ? isHero
      ? 'bg-v4-ink/95 backdrop-blur border-b border-white/15'
      : isBlue
        ? 'bg-v4-blue/95 backdrop-blur border-b border-white/15'
        : 'bg-v4-off/95 backdrop-blur border-b border-v4-line-light'
    : 'bg-transparent';

  const textColor = isBlue ? 'text-white' : 'text-v4-ink';
  const sparkColor = isBlue ? '#D7FF3A' : '#2540FF';

  return (
    <>
      <header
        className={`fixed left-0 right-0 top-0 z-40 px-[20px] tab:px-[36px] desk:px-[64px] h-[80px] md:h-[96px] flex items-center justify-between transition-transform duration-300 ${headerBg} ${textColor} ${
          hidden ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <Link
          href="/"
          onClick={() => pushDataLayer('nav_click', { item: 'logo' })}
          className="inline-flex items-center gap-2.5 shrink-0"
        >
          <Spark size={28} color={sparkColor} />
          <span className="font-ui font-extrabold text-[24px] md:text-[28px] tracking-[-0.04em]">
            adspeek
          </span>
        </Link>

        {/* Desktop Nav (>=1100px) */}
        <nav
          aria-label="Main"
          className="hidden desk:flex items-center gap-7 xl:gap-8 font-ui text-[13.5px] font-bold tracking-[0.08em] uppercase"
        >
          <div
            className="relative py-3"
            onMouseEnter={openMega}
            onMouseLeave={scheduleCloseMega}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setMegaOpen(false);
            }}
          >
            <Link
              href="/services"
              onClick={() => pushDataLayer('nav_click', { item: 'services' })}
              onFocus={openMega}
              aria-expanded={megaOpen}
              className={`inline-flex items-center gap-1 transition-colors ${
                pathname.startsWith('/services') ||
                pathname.startsWith('/shopify-development') ||
                pathname.startsWith('/applications') ||
                pathname.startsWith('/performance-marketing') ||
                pathname.startsWith('/automation')
                  ? isBlue
                    ? 'text-v4-lime'
                    : 'text-v4-blue'
                  : isBlue
                    ? 'hover:text-v4-lime'
                    : 'hover:text-v4-blue'
              }`}
            >
              <span>Services</span>
              <span aria-hidden="true" className="text-[11px]">▾</span>
            </Link>

            {megaOpen && (
              <div
                className="absolute left-0 top-full pt-2 w-[560px] z-50"
                onMouseEnter={openMega}
                onMouseLeave={scheduleCloseMega}
              >
                <div className="rounded-[24px] bg-v4-ink text-white border border-v4-line-dark p-4 shadow-soft">
                  <div className="grid grid-cols-1 gap-1.5">
                    {NAV_SERVICES.map((s) => (
                      <Link
                        key={s.href}
                        href={s.href}
                        onClick={() => {
                          setMegaOpen(false);
                          pushDataLayer('nav_click', { item: s.key });
                        }}
                        className="group flex items-center gap-4 p-3 rounded-[16px] hover:bg-white/10 transition-colors"
                      >
                        <span className="w-11 h-11 rounded-[12px] bg-v4-card border border-v4-line-dark grid place-items-center shrink-0">
                          <ServiceIcon name={s.icon} size={28} color="#FFFFFF" accent="#D7FF3A" />
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="font-ui font-bold text-[15px] tracking-normal normal-case text-white group-hover:text-v4-lime">
                            {s.label}
                          </div>
                          <div className="text-[12.5px] font-normal tracking-normal normal-case text-white/65 truncate">
                            {s.desc}
                          </div>
                        </div>
                        <ArrowDiag size={16} color="#D7FF3A" />
                      </Link>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t border-v4-line-dark flex items-center justify-between px-2">
                    <span className="text-[12px] tracking-normal normal-case text-white/60">
                      Not sure what fits?
                    </span>
                    <Link
                      href="/services"
                      onClick={() => {
                        setMegaOpen(false);
                        pushDataLayer('nav_click', { item: 'all_services' });
                      }}
                      className="text-[12.5px] font-bold text-v4-lime hover:underline"
                    >
                      All services →
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => pushDataLayer('nav_click', { item: link.item })}
                className={`transition-colors ${
                  active
                    ? isBlue
                      ? 'text-v4-lime'
                      : 'text-v4-blue'
                    : isBlue
                      ? 'hover:text-v4-lime'
                      : 'hover:text-v4-blue'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {showPhonePill && (
            <a
              href={getWhatsAppUrl("Hi adspeek, I'd like to talk about my brand.")}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                pushDataLayer('contact_click', { channel: 'whatsapp', location: 'header' })
              }
              className="hidden xl:inline-flex items-center gap-3 pr-2"
            >
              <span className="w-11 h-11 rounded-full bg-v4-lime grid place-items-center shrink-0">
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M5 4 H9 L11 9 L8.5 10.5 C 9.5 12.8, 11.2 14.5, 13.5 15.5 L15 13 L20 15 V19 C 20 20, 19 21, 18 21 C 10 20.5, 3.5 14, 3 6 C 3 5, 4 4, 5 4 Z"
                    fill="none"
                    stroke="#0E0F13"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <div className="font-ui leading-tight">
                <div className="text-[10.5px] font-bold tracking-[0.14em] uppercase opacity-75">
                  Talk to a strategist
                </div>
                <div className="text-[15px] font-extrabold">{SITE_CONFIG.contact.phoneDisplay}</div>
              </div>
            </a>
          )}

          <Link
            href="/quote"
            onClick={() =>
              pushDataLayer('cta_click', { cta: 'get_quote', location: 'header' })
            }
            className={`hidden desk:inline-flex items-center h-11 px-4 rounded-full border font-ui font-bold text-[13.5px] whitespace-nowrap shrink-0 transition-colors ${
              isBlue
                ? 'border-white/35 text-white hover:border-white'
                : 'border-v4-ink/25 text-v4-ink hover:border-v4-ink'
            }`}
          >
            Get a quote
          </Link>

          <Link
            href="/start"
            onClick={() =>
              pushDataLayer('cta_click', { cta: 'start_project', location: 'header' })
            }
            className="hidden tab:inline-flex items-center gap-2.5 h-11 pl-4 pr-1.5 rounded-full bg-v4-lime text-v4-ink font-ui font-extrabold text-[13.5px] v4-btn whitespace-nowrap shrink-0"
          >
            <span>Start a project</span>
            <span className="v4-ar w-8 h-8 rounded-full bg-v4-ink grid place-items-center">
              <ArrowDiag size={14} color="#D7FF3A" />
            </span>
          </Link>

          {/* Mobile & Tablet Burger (<1100px) */}
          <button
            ref={burgerRef}
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => {
              const next = !mobileOpen;
              setMobileOpen(next);
              if (next) pushDataLayer('nav_open', {});
            }}
            className={`desk:hidden w-11 h-11 rounded-full grid place-items-center border transition-colors ${
              isBlue
                ? 'border-white/30 bg-white/10 text-white'
                : 'border-v4-ink/20 bg-white text-v4-ink'
            }`}
          >
            {mobileOpen ? (
              <span className="font-ui font-bold text-[18px] leading-none">✕</span>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M4 7 H20 M4 12 H20 M4 17 H20"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Full-screen Sheet */}
      {mobileOpen && (
        <div
          ref={sheetRef}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="fixed inset-0 z-50 bg-v4-blue text-white v4-dots flex flex-col justify-between p-6 overflow-y-auto animate-in fade-in duration-300"
        >
          <div className="flex items-center justify-between">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-2.5"
            >
              <Spark size={28} color="#D7FF3A" />
              <span className="font-ui font-extrabold text-[24px] tracking-[-0.04em]">
                adspeek
              </span>
            </Link>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => {
                setMobileOpen(false);
                burgerRef.current?.focus();
              }}
              className="w-11 h-11 rounded-full border border-white/30 bg-white/10 grid place-items-center text-[18px] font-bold"
            >
              ✕
            </button>
          </div>

          <div className="my-8 flex flex-col gap-5">
            <Link
              href="/services"
              onClick={() => setMobileOpen(false)}
              className="font-display uppercase text-[38px] leading-none text-v4-lime"
            >
              Services
            </Link>
            <div className="grid grid-cols-1 gap-2 pl-2 border-l-2 border-v4-lime/50">
              {NAV_SERVICES.map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  onClick={() => setMobileOpen(false)}
                  className="font-ui font-bold text-[16px] text-white/90 py-1"
                >
                  {s.label}
                </Link>
              ))}
            </div>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="font-display uppercase text-[38px] leading-none text-white hover:text-v4-lime"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-3 pt-6 border-t border-white/20">
            <Link
              href="/start"
              onClick={() => {
                setMobileOpen(false);
                pushDataLayer('cta_click', { cta: 'start_project', location: 'mobile_menu' });
              }}
              className="h-14 px-6 rounded-full bg-v4-lime text-v4-ink font-ui font-extrabold text-[16px] flex items-center justify-between"
            >
              <span>Start a project</span>
              <span className="w-9 h-9 rounded-full bg-v4-ink grid place-items-center">
                <ArrowDiag size={16} color="#D7FF3A" />
              </span>
            </Link>
            <Link
              href="/quote"
              onClick={() => {
                setMobileOpen(false);
                pushDataLayer('cta_click', { cta: 'get_quote', location: 'mobile_menu' });
              }}
              className="h-12 px-6 rounded-full border-2 border-white/35 text-white font-ui font-extrabold text-[15px] flex items-center justify-between"
            >
              <span>Get a quote</span>
              <ArrowDiag size={15} color="#D7FF3A" />
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-3 text-[14px] text-white/85">
              <a
                href={getWhatsAppUrl("Hi adspeek, I'd like to talk about a project.")}
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-ui font-bold"
              >
                WhatsApp: {SITE_CONFIG.contact.phoneDisplay}
              </a>
              <a href={`mailto:${SITE_CONFIG.contact.email}`} className="underline">
                {SITE_CONFIG.contact.email}
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
