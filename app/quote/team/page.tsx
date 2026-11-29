import { Metadata } from 'next';
import { Suspense } from 'react';
import { QuoteBuilder } from '@/components/quote/QuoteBuilder';

export const metadata: Metadata = {
  title: 'Representative Quote Builder | adspeek Team',
  description: 'Internal quote generator for adspeek representatives and partners.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function TeamQuotePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F6F7] flex items-center justify-center text-sm text-[#5C5F62]">Loading team quote builder...</div>}>
      <QuoteBuilder mode="team" />
    </Suspense>
  );
}
