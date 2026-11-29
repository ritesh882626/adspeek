'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import Button from '../shared/Button';
import { gsap, useGSAP } from '@/lib/motion/gsap';

export const Footer: React.FC = () => {
  const footerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const footer = footerRef.current;
      const wordmark = wordmarkRef.current;
      if (!footer || !wordmark) return;

      const chars = wordmark.querySelectorAll<HTMLElement>('.footer-char');
      if (chars.length === 0) return;

      const mm = gsap.matchMedia();

      // Desktop: scrubbed rise + cursor proximity lift
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          chars,
          { yPercent: 100, opacity: 0.3 },
          {
            yPercent: 0,
            opacity: 1,
            stagger: 0.06,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: footer,
              start: 'top 90%',
              end: 'bottom bottom',
              scrub: 0.8,
            },
          }
        );

        const handleMouseMove = (e: MouseEvent) => {
          const mouseX = e.clientX;

          chars.forEach((char) => {
            const charRect = char.getBoundingClientRect();
            const charCenter = charRect.left + charRect.width / 2;
            const distance = Math.abs(mouseX - charCenter);
            const maxDistance = 240;

            if (distance < maxDistance) {
              const intensity = (1 - distance / maxDistance) ** 2;
              gsap.to(char, { y: -14 * intensity, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
            } else {
              gsap.to(char, { y: 0, duration: 0.4, ease: 'power2.out', overwrite: 'auto' });
            }
          });
        };

        const handleMouseLeave = () => {
          chars.forEach((char) => {
            gsap.to(char, { y: 0, duration: 0.4, ease: 'power2.out', overwrite: 'auto' });
          });
        };

        wordmark.addEventListener('mousemove', handleMouseMove);
        wordmark.addEventListener('mouseleave', handleMouseLeave);

        return () => {
          wordmark.removeEventListener('mousemove', handleMouseMove);
          wordmark.removeEventListener('mouseleave', handleMouseLeave);
        };
      });

      // Mobile and tablet: letters rise once on enter (0.8s, stagger 0.04, no scrub)
      mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          chars,
          { yPercent: 100, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.04,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: wordmark,
              start: 'top 88%',
              once: true,
            },
          }
        );

        const cols = footer.querySelectorAll<HTMLElement>('.footer-col');
        if (cols.length > 0) {
          gsap.fromTo(
            cols,
            { y: 20, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              stagger: 0.05,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: cols[0],
                start: 'top 88%',
                once: true,
              },
            }
          );
        }
      });
    },
    { scope: footerRef }
  );

  return (
    <footer ref={footerRef} className="relative bg-night text-white pt-11 overflow-hidden">
      <div className="wrap">
        {/* Top bar with tagline & ghost CTA */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 sm:gap-8 pb-11 border-b border-white/10">
          <div className="serif text-[26px] sm:text-[32px] italic max-w-[540px] text-white leading-[1.2]">
            Shopify stores, web apps &amp; growth systems that <em className="text-white">sell.</em>
          </div>
          <Button href="/contact" variant="ghost">
            Start a project
          </Button>
        </div>

        {/* Middle: 3-column navigation and info grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 py-12">
          {/* Column 1: Core Pages */}
          <div>
            <div className="lbl text-[#9A9F96] mb-3.5 text-[14px] font-medium tracking-[-0.01em]">
              (Pages)
            </div>
            <div className="flex flex-col text-[15px]">
              <Link href="/shopify-development" className="text-line hover:text-white transition-colors min-h-[44px] flex items-center">
                Shopify development
              </Link>
              <Link href="/applications" className="text-line hover:text-white transition-colors min-h-[44px] flex items-center">
                Applications
              </Link>
              <Link href="/automation" className="text-line hover:text-white transition-colors min-h-[44px] flex items-center">
                Automation
              </Link>
              <Link href="/performance-marketing" className="text-line hover:text-white transition-colors min-h-[44px] flex items-center">
                Performance marketing
              </Link>
              <Link href="/work" className="text-line hover:text-white transition-colors min-h-[44px] flex items-center">
                Work
              </Link>
              <Link href="/about" className="text-line hover:text-white transition-colors min-h-[44px] flex items-center">
                About
              </Link>
              <Link href="/contact" className="text-line hover:text-white transition-colors min-h-[44px] flex items-center">
                Contact
              </Link>
              <Link href="/quote" className="text-line hover:text-white transition-colors min-h-[44px] flex items-center">
                Quote builder
              </Link>
              <Link href="/guides" className="text-line hover:text-white transition-colors min-h-[44px] flex items-center">
                Guides
              </Link>
            </div>
          </div>

          {/* Column 2: Connect */}
          <div>
            <div className="lbl text-[#9A9F96] mb-3.5 text-[14px] font-medium tracking-[-0.01em]">
              (Connect)
            </div>
            <div className="flex flex-col text-[15px]">
              <a
                href="https://wa.me/918796279223"
                target="_blank"
                rel="noopener noreferrer"
                className="text-line hover:text-white transition-colors min-h-[44px] flex items-center"
              >
                WhatsApp
              </a>
              <a
                href="https://instagram.com/adspeeek"
                target="_blank"
                rel="noopener noreferrer"
                className="text-line hover:text-white transition-colors min-h-[44px] flex items-center"
              >
                Instagram
              </a>
              <a
                href="mailto:support@adspeek.in"
                className="text-line hover:text-white transition-colors min-h-[44px] flex items-center"
              >
                support@adspeek.in
              </a>
              <a
                href="tel:+918796279223"
                className="text-line hover:text-white transition-colors min-h-[44px] flex items-center"
              >
                +91 87962 79223
              </a>
            </div>
          </div>

          {/* Column 3: Studio & Legal */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="lbl text-[#9A9F96] mb-3.5 text-[14px] font-medium tracking-[-0.01em]">
              (Studio)
            </div>
            <p className="m-0 text-[#9A9F96] text-[14px] leading-[1.6]">
              Sector 22, Gurugram
              <br />
              Haryana 122015, India
              <br />
              <br />
              &copy; 2026 adspeek.
              <br />
              Shopify-first studio.
            </p>
          </div>
        </div>

        {/* Giant full-width responsive adspeek wordmark with U4 scrubbed rise & proximity lift */}
        <div
          ref={wordmarkRef}
          aria-hidden="true"
          className="select-none text-white font-semibold tracking-[-0.065em] leading-[0.82] mx-[-4px] pb-[7vw] text-[calc((100vw-40px)/3.62)] sm:text-[calc((100vw-64px)/3.62)] flex justify-between cursor-default"
        >
          {['a', 'd', 's', 'p', 'e', 'e', 'k'].map((char, index) => (
            <span key={index} className="footer-char inline-block transition-colors hover:text-accent">
              {char}
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
