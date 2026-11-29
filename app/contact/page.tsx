import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { ContactClient } from '@/components/contact/v2/ContactClient';

export const metadata: Metadata = {
  title: "Contact — Let's talk | adspeek",
  description:
    'Tell us about your store or idea. The more you share, the more useful our first reply will be. Sector 22, Gurugram.',
  alternates: {
    canonical: 'https://www.adspeek.in/contact/',
  },
  openGraph: {
    title: "Contact — Let's talk | adspeek",
    description:
      'Tell us about your store or idea. The more you share, the more useful our first reply will be. Sector 22, Gurugram.',
    url: 'https://www.adspeek.in/contact/',
    type: 'website',
  },
};

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-paper text-ink min-h-screen">
          <section className="max-w-[1440px] mx-auto px-5 sm:px-7 lg:px-8 pt-14 pb-16 lg:pb-24">
            <span className="text-[14px] font-medium tracking-[-0.01em] text-muted">(Contact)</span>
            <h1 className="text-[76px] sm:text-[120px] lg:text-[150px] font-semibold leading-[0.86] tracking-[-0.065em] mt-4 mb-8">
              Let&apos;s{' '}
              <span className="font-serif italic font-normal tracking-[-0.01em] text-muted text-[0.9em]">
                talk.
              </span>
            </h1>
            <p className="text-[17px] sm:text-[20px] leading-[1.4] tracking-[-0.02em] text-[#4A4E47] max-w-[500px] m-0">
              Tell us about your store or idea. The more you share, the more useful our first reply will be.
            </p>
          </section>
        </div>
      }
    >
      <ContactClient />
    </Suspense>
  );
}
