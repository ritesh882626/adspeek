'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { gsap, useGSAP, GSAP_MM_CONDITIONS } from '@/lib/gsap';
import { SITE_CONFIG } from '@/content/site';

export function Footer() {
  const pathname = usePathname() || '/';
  const footerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const isQuote = pathname.startsWith('/quote');

  useGSAP(
    () => {
      if (isQuote || !panelRef.current) return;
      const panel = panelRef.current;

      const mm = gsap.matchMedia();
      mm.add(GSAP_MM_CONDITIONS, (ctx) => {
        if (ctx.conditions?.reduce) {
          gsap.fromTo(
            panel,
            { autoAlpha: 0 },
            {
              autoAlpha: 1,
              duration: 0.2,
              scrollTrigger: { trigger: panel, start: 'top 90%', once: true },
            }
          );
          return;
        }

        gsap.fromTo(
          panel,
          { y: 40, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.65,
            ease: 'power3.out',
            scrollTrigger: { trigger: panel, start: 'top 90%', once: true },
          }
        );
      });
    },
    { scope: footerRef, dependencies: [isQuote] }
  );

  if (isQuote) return null;

  return (
    <footer ref={footerRef} className="px-3 sm:px-6 pb-4 sm:pb-6 mt-auto">
      <div
        ref={panelRef}
        className="max-w-[1392px] mx-auto bg-brand-navy text-white rounded-[28px] sm:rounded-[32px] px-6 sm:px-12 pt-10 sm:pt-14 pb-7 sm:pb-8"
      >
        <div className="flex flex-col lg:flex-row justify-between gap-10 pb-10 border-b border-brand-navy-line">
          {/* Brand + Newsletter */}
          <div className="max-w-[420px] flex flex-col gap-5">
            <Link
              href="/"
              className="inline-flex items-baseline font-display text-[26px] font-bold tracking-[-0.04em] text-white"
            >
              adspeek<span className="text-brand-lime">.</span>
            </Link>
            <p className="m-0 text-[15px] sm:text-[16px] leading-[1.6] text-brand-dark-muted">
              {SITE_CONFIG.tagline}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email.trim()) setSubscribed(true);
              }}
              className="flex flex-wrap gap-2"
            >
              <label htmlFor="footer-newsletter" className="sr-only">
                Email for newsletter
              </label>
              <input
                id="footer-newsletter"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email for growth tips"
                className="flex-1 min-w-[200px] h-12 rounded-pill border border-[#2E3A63] bg-brand-navy-800 text-white placeholder:text-[#8F9BBE] px-5 text-[16px]"
              />
              <button
                type="submit"
                className="h-12 px-6 rounded-pill bg-brand-lime text-brand-navy font-display font-bold text-[15px] cursor-pointer hover:opacity-95"
              >
                {subscribed ? 'Subscribed ✓' : 'Subscribe'}
              </button>
            </form>
          </div>

          {/* Columns: horizontal swipe on mobile via .hs.hs-auto */}
          <div className="hs hs-auto flex gap-10 sm:gap-14 flex-wrap">
            <div className="flex flex-col gap-2.5 text-[15px] min-w-[140px]">
              <span className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#8F9BBE]">
                Services
              </span>
              <Link href="/services/shopify-store/" className="text-white hover:text-brand-lime min-h-[44px] sm:min-h-0 flex items-center">
                Shopify Store
              </Link>
              <Link href="/services/app-development/" className="text-white hover:text-brand-lime min-h-[44px] sm:min-h-0 flex items-center">
                App Development
              </Link>
              <Link href="/services/marketing/" className="text-white hover:text-brand-lime min-h-[44px] sm:min-h-0 flex items-center">
                Marketing
              </Link>
              <Link href="/services/automation-tracking/" className="text-white hover:text-brand-lime min-h-[44px] sm:min-h-0 flex items-center">
                Automation &amp; Tracking
              </Link>
            </div>

            <div className="flex flex-col gap-2.5 text-[15px] min-w-[130px]">
              <span className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#8F9BBE]">
                Company
              </span>
              <Link href="/about/" className="text-white hover:text-brand-lime min-h-[44px] sm:min-h-0 flex items-center">
                About us
              </Link>
              <Link href="/tools/" className="text-white hover:text-brand-lime min-h-[44px] sm:min-h-0 flex items-center">
                Free tools
              </Link>
              <Link href="/blog/" className="text-white hover:text-brand-lime min-h-[44px] sm:min-h-0 flex items-center">
                Blog &amp; Guides
              </Link>
              <Link href="/start/" className="text-white hover:text-brand-lime min-h-[44px] sm:min-h-0 flex items-center">
                Start a project
              </Link>
              <Link href="/contact/" className="text-white hover:text-brand-lime min-h-[44px] sm:min-h-0 flex items-center">
                Contact
              </Link>
            </div>

            <div className="flex flex-col gap-2.5 text-[15px] min-w-[170px]">
              <span className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#8F9BBE]">
                Reach us
              </span>
              <span className="text-white">{SITE_CONFIG.contact.email}</span>
              <span className="text-white">{SITE_CONFIG.contact.phone}</span>
              <span className="text-brand-dark-muted">{SITE_CONFIG.contact.city}, India</span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col sm:flex-row justify-between gap-4 text-[14px] text-[#8F9BBE]">
          <span>© 2026 adspeek. Made with way too much chai in India.</span>
          <div className="flex flex-wrap gap-5">
            <Link href="/privacy-policy/" className="hover:text-white min-h-[44px] sm:min-h-0 flex items-center">
              Privacy
            </Link>
            <Link href="/terms/" className="hover:text-white min-h-[44px] sm:min-h-0 flex items-center">
              Terms
            </Link>
            <a href={SITE_CONFIG.socials.instagram} className="hover:text-white min-h-[44px] sm:min-h-0 flex items-center">
              Instagram
            </a>
            <a href={SITE_CONFIG.socials.linkedin} className="hover:text-white min-h-[44px] sm:min-h-0 flex items-center">
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
