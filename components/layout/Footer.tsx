import React from 'react';
import Link from 'next/link';
import Button from '../shared/Button';

export const Footer: React.FC = () => {
  return (
    <footer className="relative bg-night text-white pt-11 overflow-hidden">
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
            <div className="flex flex-col gap-2.5 text-[15px]">
              <Link href="/shopify-development" className="text-line hover:text-white transition-colors">
                Shopify development
              </Link>
              <Link href="/applications" className="text-line hover:text-white transition-colors">
                Applications
              </Link>
              <Link href="/automation" className="text-line hover:text-white transition-colors">
                Automation
              </Link>
              <Link href="/performance-marketing" className="text-line hover:text-white transition-colors">
                Performance marketing
              </Link>
              <Link href="/work" className="text-line hover:text-white transition-colors">
                Work
              </Link>
              <Link href="/about" className="text-line hover:text-white transition-colors">
                About
              </Link>
              <Link href="/contact" className="text-line hover:text-white transition-colors">
                Contact
              </Link>
              <Link href="/quote" className="text-line hover:text-white transition-colors">
                Quote builder
              </Link>
              <Link href="/guides" className="text-line hover:text-white transition-colors">
                Guides
              </Link>
            </div>
          </div>

          {/* Column 2: Connect */}
          <div>
            <div className="lbl text-[#9A9F96] mb-3.5 text-[14px] font-medium tracking-[-0.01em]">
              (Connect)
            </div>
            <div className="flex flex-col gap-2.5 text-[15px]">
              <a
                href="https://wa.me/918796279223"
                target="_blank"
                rel="noopener noreferrer"
                className="text-line hover:text-white transition-colors"
              >
                WhatsApp
              </a>
              <a
                href="https://instagram.com/adspeeek"
                target="_blank"
                rel="noopener noreferrer"
                className="text-line hover:text-white transition-colors"
              >
                Instagram
              </a>
              <a
                href="mailto:support@adspeek.in"
                className="text-line hover:text-white transition-colors"
              >
                support@adspeek.in
              </a>
              <a
                href="tel:+918796279223"
                className="text-line hover:text-white transition-colors"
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

        {/* Giant full-width responsive adspeek wordmark */}
        <div
          aria-hidden="true"
          className="select-none pointer-events-none text-white font-semibold tracking-[-0.065em] leading-[0.82] mx-[-4px] pb-[7vw] text-[calc((100vw-40px)/3.62)] sm:text-[calc((100vw-64px)/3.62)]"
        >
          adspeek
        </div>
      </div>
    </footer>
  );
};

export default Footer;
