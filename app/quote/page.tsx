import { Metadata } from 'next';
import { Suspense } from 'react';
import { QuoteBuilder } from '@/components/quote/QuoteBuilder';
import { getCatalogue } from '@/lib/quote/catalogue';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Instant Quote & Project Estimate | adspeek',
  description:
    'Calculate exact pricing for Shopify store development, Meta Ads management, automations, and custom web & mobile apps. Fixed upfront pricing with zero hidden fees.',
  alternates: {
    canonical: 'https://www.adspeek.in/quote/',
  },
};

export default async function QuotePage() {
  const catalogue = await getCatalogue();

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F6F7] py-12 px-4">
          <div className="max-w-[1200px] mx-auto">
            <h1 className="text-3xl sm:text-[40px] font-bold tracking-tight leading-tight m-0 mb-3 text-[#1A1A1A]">
              Build your scope &amp; get an instant estimate.
            </h1>
            <p className="text-base text-[#5C5F62] m-0 max-w-2xl">
              Transparent, itemized pricing with realistic timelines. Pick what you need, see the exact cost, and get a scope breakdown on WhatsApp or email in minutes.
            </p>
          </div>
        </div>
      }
    >
      <QuoteBuilder mode="customer" catalogue={catalogue} />
    </Suspense>
  );
}
