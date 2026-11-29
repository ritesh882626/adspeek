'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import MobileMenu, { NavLinkItem } from './MobileMenu';
import Button from '../shared/Button';

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const lastScrollYRef = useRef(0);
  const pathname = usePathname();

  const navLinks: NavLinkItem[] = [
    { label: 'Shopify', sub: '(01)', href: '/shopify-development' },
    { label: 'Apps', sub: '(02)', href: '/applications' },
    { label: 'Automate', sub: '(03)', href: '/automation' },
    { label: 'Ads', sub: '(04)', href: '/performance-marketing' },
    { label: 'Work', href: '/work' },
    { label: 'Guides', href: '/guides' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 24);

      // Hide on scroll down after 80px, show on scroll up
      if (currentScrollY > 80 && currentScrollY > lastScrollYRef.current) {
        setIsHidden(true);
      } else {
        setIsHidden(false);
      }
      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (pathname?.startsWith('/quote')) return null;

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 border-b ${
          isHidden ? '-translate-y-full' : 'translate-y-0'
        } ${
          isScrolled
            ? 'bg-paper/90 backdrop-blur-[12px] border-line shadow-[0_4px_20px_rgba(0,0,0,0.03)]'
            : 'bg-paper/90 backdrop-blur-[12px] border-line/60'
        }`}
      >
        <div className="wrap flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] py-4 sm:py-5">
          {/* Column 1: Logo */}
          <div className="flex items-center transition-opacity duration-400 ease-out">
            <Link
              href="/"
              className="text-[21px] font-semibold tracking-[-0.045em] text-ink no-underline select-none py-2.5 -my-2.5 inline-block"
            >
              adspeek
            </Link>
          </div>

          {/* Column 2: Centered Navigation (>=1024px) */}
          <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-[34px] text-[15px] font-medium">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));

  return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-1 transition-colors ${
                    isActive ? 'text-ink font-semibold' : 'text-ink/80 hover:text-ink'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.sub && (
                    <sup className="text-[10px] text-muted ml-0.5 font-normal">{link.sub}</sup>
                  )}
                  {isActive && (
                    <span
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-ink rounded-full"
                      aria-hidden="true"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Column 3: Actions (CTA button + burger) */}
          <div className="flex items-center justify-end gap-3.5">
            {/* Header CTA: hidden under 640px */}
            <div className="hidden sm:block">
              <Button href="/quote" variant="dark" className="min-h-[42px] !py-0">
                Get a quote
              </Button>
            </div>

            {/* Burger menu button (<1024px) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              aria-controls="mobile-navigation-menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-[46px] h-[46px] rounded-full border border-line bg-card flex flex-col items-center justify-center gap-1.5 p-0 cursor-pointer transition-colors hover:border-ink"
            >
              <span className="block w-[18px] h-[1.5px] bg-ink" />
              <span className="block w-[18px] h-[1.5px] bg-ink" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        links={navLinks}
      />
    </>
  );
};

export default Header;
