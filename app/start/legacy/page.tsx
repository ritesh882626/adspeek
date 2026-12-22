import React, { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import { Poppins } from 'next/font/google';
import { LeadQuiz } from '../LeadQuiz';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'adspeek — Get your free store plan',
  description:
    'For brands selling on Amazon, Instagram or offline. Answer 3 quick taps and get your Shopify plan + price on WhatsApp.',
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

export default function StartLegacyQuizPage() {
  return (
    <div className={`${poppins.className} min-h-screen bg-white text-[#0A0A0A]`}>
      <Suspense
        fallback={
          <div className="w-full min-h-[100dvh] bg-white flex flex-col items-center justify-center p-6 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0A0A0A] mb-2">
              Get your free store plan
            </h1>
            <p className="text-sm text-gray-500 max-w-md">
              Answer 3 quick taps and get your Shopify plan and price on WhatsApp.
            </p>
            <div className="w-8 h-8 rounded-full border-2 border-[#0A0A0A] border-t-transparent animate-spin mt-6" />
          </div>
        }
      >
        <LeadQuiz />
      </Suspense>
    </div>
  );
}
