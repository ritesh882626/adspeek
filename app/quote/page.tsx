import { Metadata } from 'next';
import { Suspense } from 'react';
import { QuoteBuilder } from '@/components/quote/QuoteBuilder';

export const metadata: Metadata = {
  title: 'Get an Instant Quote | AdsPeek',
  description:
    'Calculate exact pricing for Shopify store development, Meta Ads management, automations, and custom web & mobile apps. Fixed upfront pricing with zero hidden fees.',
  alternates: {
    canonical: 'https://www.adspeek.in/quote',
  },
};

export default function QuotePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F6F7] flex items-center justify-center text-sm text-[#5C5F62]">Loading quote builder...</div>}>
      <QuoteBuilder mode="customer" />
    </Suspense>
  );
}
