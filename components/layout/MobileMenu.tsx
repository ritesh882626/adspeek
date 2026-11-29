'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { gsap } from '@/lib/motion/gsap';
import Button from '../shared/Button';

export interface NavLinkItem {
  label: string;
  sub?: string;
  href: string;
}

export interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  links: NavLinkItem[];
}

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose, links }) => {
  const pathname = usePathname();
  const menuRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') handleClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else if (mounted) {
      handleClose();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!mounted || !menuRef.current) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const tl = gsap.timeline();
    // Panel wipes down
    tl.fromTo(
      menuRef.current,
      { clipPath: 'inset(0% 0% 100% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.5, ease: 'power4.inOut' }
    );

    // Links rise as masked lines
    if (linksRef.current) {
      const linkItems = linksRef.current.querySelectorAll('.mobile-link');
      tl.fromTo(
        linkItems,
        { yPercent: 100, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'power3.out' },
        '-=0.25'
      );
    }

    // "Get a quote" pill scales 0.9 -> 1 last
    if (ctaRef.current) {
      tl.fromTo(
        ctaRef.current,
        { scale: 0.9, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(2)' },
        '-=0.15'
      );
    }

    // Contact lines fade in
    if (contactRef.current) {
      tl.fromTo(
        contactRef.current,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' },
        '-=0.2'
      );
    }
  }, [mounted]);

  const handleClose = () => {
    if (!menuRef.current) {
      onClose();
      setMounted(false);
      return;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      document.body.style.overflow = '';
      setMounted(false);
      onClose();
      return;
    }

    gsap.to(menuRef.current, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: 0.5 / 1.3,
      ease: 'power4.inOut',
      onComplete: () => {
        document.body.style.overflow = '';
        setMounted(false);
        onClose();
      },
    });
  };

  if (!isOpen && !mounted) return null;

  return (
    <div
      ref={menuRef}
      id="mobile-navigation-menu"
      className="fixed inset-0 z-50 bg-night text-white flex flex-col justify-between p-6 sm:p-10 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
    >
      {/* Top bar inside mobile overlay */}
      <div className="flex items-center justify-between pb-6 border-b border-white/10">
        <Link
          href="/"
          onClick={handleClose}
          className="text-[21px] font-semibold tracking-[-0.045em] text-white select-none"
        >
          adspeek
        </Link>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close menu"
          className="w-[46px] h-[46px] rounded-full border border-white/20 bg-white/10 text-white flex items-center justify-center cursor-pointer transition-transform duration-200 hover:rotate-90"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="stroke-white stroke-[1.8]">
            <line x1="3" y1="3" x2="15" y2="15" />
            <line x1="15" y1="3" x2="3" y2="15" />
          </svg>
        </button>
      </div>

      {/* Main navigation links */}
      <nav ref={linksRef} aria-label="Mobile Navigation" className="flex flex-col gap-4 py-8 sm:py-12 overflow-hidden">
        {links.map((link) => {
          const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
          return (
            <div key={link.href} className="overflow-hidden">
              <Link
                href={link.href}
                onClick={handleClose}
                className={`mobile-link flex items-baseline gap-2 text-[32px] sm:text-[42px] font-semibold tracking-[-0.04em] transition-colors ${
                  isActive ? 'text-accent' : 'text-white hover:text-accent'
                }`}
              >
                <span>{link.label}</span>
                {link.sub && (
                  <sup className="text-[12px] sm:text-[14px] text-muted font-normal tracking-normal -top-4">
                    {link.sub}
                  </sup>
                )}
              </Link>
            </div>
          );
        })}
      </nav>

      {/* Bottom actions and contact info */}
      <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div ref={ctaRef}>
          <Button href="/quote" variant="light" onClick={handleClose} className="w-full sm:w-auto justify-center">
            Get a quote
          </Button>
        </div>
        <div ref={contactRef} className="text-[13px] text-[#9A9F96] flex flex-col sm:flex-row gap-2 sm:gap-6">
          <a href="mailto:support@adspeek.in" className="hover:text-white transition-colors">
            support@adspeek.in
          </a>
          <a href="tel:+918796279223" className="hover:text-white transition-colors">
            +91 87962 79223
          </a>
          <span>Sector 22, Gurugram</span>
        </div>
      </div>
    </div>
  );
};

export default MobileMenu;
