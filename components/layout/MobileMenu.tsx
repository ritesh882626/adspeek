'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      document.body.style.overflow = '';
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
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
          onClick={onClose}
          className="text-[21px] font-semibold tracking-[-0.045em] text-white select-none"
        >
          adspeek
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="w-[46px] h-[46px] rounded-full border border-white/20 bg-white/10 text-white flex items-center justify-center cursor-pointer transition-colors hover:bg-white/20"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="stroke-white stroke-[1.8]">
            <line x1="3" y1="3" x2="15" y2="15" />
            <line x1="15" y1="3" x2="3" y2="15" />
          </svg>
        </button>
      </div>

      {/* Main navigation links */}
      <nav aria-label="Mobile Navigation" className="flex flex-col gap-4 py-8 sm:py-12">
        {links.map((link) => {
          const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className={`flex items-baseline gap-2 text-[32px] sm:text-[42px] font-semibold tracking-[-0.04em] transition-colors ${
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
          );
        })}
      </nav>

      {/* Bottom actions and contact info */}
      <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <Button href="/quote" variant="light" onClick={onClose} className="w-full sm:w-auto justify-center">
            Get a quote
          </Button>
        </div>
        <div className="text-[13px] text-[#9A9F96] flex flex-col sm:flex-row gap-2 sm:gap-6">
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
