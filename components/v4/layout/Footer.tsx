'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Spark } from '@/components/icons';
import { SITE_CONFIG, getWhatsAppUrl } from '@/content/site';
import { pushDataLayer } from '@/lib/analytics';

export function Footer() {
  const pathname = usePathname() || '/';
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setStatus('submitting');
    setErrorMsg('');

    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'newsletter',
          email: trimmed,
          page: pathname,
          source: 'footer',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error('Subscribe failed');
      }
      setStatus('success');
      pushDataLayer('newsletter_signup', { source: 'footer' });
    } catch {
      setStatus('error');
      setErrorMsg('Something went wrong. Try again or WhatsApp us.');
    }
  };

  const letters = 'ADSPEEK'.split('');

  return (
    <footer className="bg-v4-ink text-white pt-[64px] md:pt-[90px] pb-[28px] px-[20px] tab:px-[36px] desk:px-[64px] overflow-hidden">
      <div className="grid grid-cols-1 tab:grid-cols-2 desk:grid-cols-[1.4fr_1fr_1fr_1fr] gap-10 pb-12 border-b border-v4-line-dark">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5">
            <Spark size={28} color="#D7FF3A" />
            <span className="font-ui font-extrabold text-[28px] tracking-[-0.04em]">
              adspeek
            </span>
          </Link>
          <p className="text-[15.5px] leading-[1.7] text-white/70 mt-4 mb-6 max-w-[360px]">
            {SITE_CONFIG.tagline}
          </p>

          {status === 'success' ? (
            <div className="inline-flex items-center gap-2.5 rounded-full bg-v4-card border border-v4-lime/50 px-5 py-3 text-[14.5px] font-ui font-bold text-white max-w-[420px]">
              <span className="w-5 h-5 rounded-full bg-v4-lime text-v4-ink grid place-items-center text-[12px] shrink-0">
                ✓
              </span>
              <span>You&apos;re in. One useful idea every two weeks.</span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="max-w-[420px]">
              <div className="flex flex-col sm:flex-row gap-2">
                <label htmlFor="v4-footer-email" className="sr-only">
                  Email
                </label>
                <input
                  id="v4-footer-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email for growth notes"
                  className="flex-1 min-w-0 h-[52px] rounded-full border border-v4-line-dark bg-v4-card text-white px-5 text-[15px] placeholder:text-white/45"
                />
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="h-[52px] px-5 rounded-full bg-v4-lime text-v4-ink font-ui font-extrabold text-[14px] shrink-0 disabled:opacity-60 cursor-pointer"
                >
                  {status === 'submitting' ? 'Sending...' : 'Subscribe'}
                </button>
              </div>
              {status === 'error' && (
                <p role="alert" className="text-[13px] text-[#FF7B7B] mt-2">
                  {errorMsg}
                </p>
              )}
            </form>
          )}
        </div>

        <div className="flex flex-col gap-1 md:gap-3">
          <span className="font-ui text-[12.5px] font-extrabold tracking-[0.14em] uppercase text-v4-lime mb-1">
            Services
          </span>
          <Link
            href="/shopify-development"
            onClick={() => pushDataLayer('footer_click', { item: 'shopify' })}
            className="text-[15.5px] text-white/85 hover:text-v4-lime min-h-[44px] md:min-h-0 inline-flex items-center"
          >
            Shopify stores
          </Link>
          <Link
            href="/applications"
            onClick={() => pushDataLayer('footer_click', { item: 'apps' })}
            className="text-[15.5px] text-white/85 hover:text-v4-lime min-h-[44px] md:min-h-0 inline-flex items-center"
          >
            App development
          </Link>
          <Link
            href="/performance-marketing"
            onClick={() => pushDataLayer('footer_click', { item: 'marketing' })}
            className="text-[15.5px] text-white/85 hover:text-v4-lime min-h-[44px] md:min-h-0 inline-flex items-center"
          >
            Performance marketing
          </Link>
          <Link
            href="/automation"
            onClick={() => pushDataLayer('footer_click', { item: 'automation' })}
            className="text-[15.5px] text-white/85 hover:text-v4-lime min-h-[44px] md:min-h-0 inline-flex items-center"
          >
            Automation &amp; tracking
          </Link>
        </div>

        <div className="flex flex-col gap-1 md:gap-3">
          <span className="font-ui text-[12.5px] font-extrabold tracking-[0.14em] uppercase text-v4-lime mb-1">
            Company
          </span>
          <Link
            href="/about"
            onClick={() => pushDataLayer('footer_click', { item: 'about' })}
            className="text-[15.5px] text-white/85 hover:text-v4-lime min-h-[44px] md:min-h-0 inline-flex items-center"
          >
            About
          </Link>
          <Link
            href="/work"
            onClick={() => pushDataLayer('footer_click', { item: 'work' })}
            className="text-[15.5px] text-white/85 hover:text-v4-lime min-h-[44px] md:min-h-0 inline-flex items-center"
          >
            Our work
          </Link>
          <Link
            href="/locations"
            onClick={() => pushDataLayer('footer_click', { item: 'locations' })}
            className="text-[15.5px] text-white/85 hover:text-v4-lime min-h-[44px] md:min-h-0 inline-flex items-center"
          >
            Locations
          </Link>
          <Link
            href="/guides"
            onClick={() => pushDataLayer('footer_click', { item: 'blog' })}
            className="text-[15.5px] text-white/85 hover:text-v4-lime min-h-[44px] md:min-h-0 inline-flex items-center"
          >
            Blog
          </Link>
          <Link
            href="/start"
            onClick={() => pushDataLayer('footer_click', { item: 'start' })}
            className="text-[15.5px] text-white/85 hover:text-v4-lime min-h-[44px] md:min-h-0 inline-flex items-center"
          >
            Start a project
          </Link>
          <Link
            href="/quote"
            onClick={() => pushDataLayer('footer_click', { item: 'quote' })}
            className="text-[15.5px] text-white/85 hover:text-v4-lime min-h-[44px] md:min-h-0 inline-flex items-center"
          >
            Get a quote
          </Link>
        </div>

        <div className="flex flex-col gap-1 md:gap-3">
          <span className="font-ui text-[12.5px] font-extrabold tracking-[0.14em] uppercase text-v4-lime mb-1">
            Contact
          </span>
          <a
            href={getWhatsAppUrl("Hi adspeek, I'd like to talk about a project.")}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              pushDataLayer('contact_click', { channel: 'whatsapp', location: 'footer' })
            }
            className="text-[15.5px] text-white/85 hover:text-v4-lime min-h-[44px] md:min-h-0 inline-flex items-center"
          >
            WhatsApp: {SITE_CONFIG.contact.phoneDisplay}
          </a>
          <a
            href={`mailto:${SITE_CONFIG.contact.email}`}
            onClick={() =>
              pushDataLayer('contact_click', { channel: 'email', location: 'footer' })
            }
            className="text-[15.5px] text-white/85 hover:text-v4-lime min-h-[44px] md:min-h-0 inline-flex items-center"
          >
            {SITE_CONFIG.contact.email}
          </a>
          <span className="text-[15px] text-white/65 py-2 md:py-0">{SITE_CONFIG.office.line}</span>
          <div className="flex items-center gap-4 pt-1">
            <a
              href={SITE_CONFIG.socials.instagram}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => pushDataLayer('social_click', { network: 'instagram' })}
              className="text-[14px] font-ui font-bold text-white/80 hover:text-v4-lime min-h-[44px] md:min-h-0 inline-flex items-center"
            >
              Instagram
            </a>
            <a
              href={SITE_CONFIG.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => pushDataLayer('social_click', { network: 'linkedin' })}
              className="text-[14px] font-ui font-bold text-white/80 hover:text-v4-lime min-h-[44px] md:min-h-0 inline-flex items-center"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13.5px] text-white/60">
        <span>© {new Date().getFullYear()} adspeek. Built in Gurugram.</span>
        <div className="flex items-center gap-5">
          <Link href="/privacy-policy" className="hover:text-white">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-white">
            Terms
          </Link>
        </div>
      </div>

      {/* Giant outlined ADSPEEK — 17vw max so K is never clipped at 768-1099px */}
      <div
        aria-hidden="true"
        data-footer-word
        className="w-full overflow-hidden pt-2 select-none flex justify-between font-display uppercase leading-[0.82] tracking-[-0.02em] text-transparent"
        style={{
          fontSize: 'clamp(54px, 17vw, 270px)',
          WebkitTextStroke: '1.5px rgba(255,255,255,0.22)',
        }}
      >
        {letters.map((ch, idx) => (
          <span key={idx} data-foot-char className="inline-block">
            {ch}
          </span>
        ))}
      </div>
    </footer>
  );
}
