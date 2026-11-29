'use client';

import React from 'react';
import SectionHead from '@/components/shared/SectionHead';
import Button from '@/components/shared/Button';
import StoreWindowCard from '@/components/shared/StoreWindowCard';

export const HomeShopify: React.FC = () => {
  // C3: Simons, Arhan Rugs, Mi Amour, Sporting Life (B4: open live URLs in new tab)
  const shopifyStores = [
    {
      name: 'Simons',
      category: 'Department store · Canada',
      imageSrc: '/portfolio/simons-desktop.jpg',
      href: 'https://www.simons.ca/en',
    },
    {
      name: 'Arhan Rugs',
      category: 'Handcrafted rugs · Shopify',
      imageSrc: '/portfolio/arhan-rugs-desktop.jpg',
      href: 'https://arhanrugs.com/',
    },
    {
      name: 'Mi Amour',
      category: 'Fashion & lingerie · Canada',
      imageSrc: '/portfolio/miamour-desktop.jpg',
      href: 'https://miamour.ca/',
    },
    {
      name: 'Sporting Life',
      category: 'Sportswear & outdoor · Canada',
      imageSrc: '/portfolio/sportinglife-desktop.jpg',
      href: 'https://www.sportinglife.ca/',
    },
  ];

  const serviceRows = [
    { key: 'Custom theme builds', val: 'Liquid · Online Store 2.0' },
    { key: 'Headless storefronts', val: 'Hydrogen · Next.js' },
    { key: 'Migrations to Shopify', val: 'WooCommerce, Wix, custom' },
    { key: 'Store redesigns', val: 'Look, structure, checkout' },
    { key: 'Speed & conversion fixes', val: 'Core Web Vitals · CRO' },
    { key: 'Apps & integrations', val: 'Payments, shipping, ERPs' },
  ];

  const facts = [
    {
      title: 'Built for phones first',
      desc: 'Most of your shoppers browse on a phone, so every section is designed there before desktop.',
    },
    {
      title: 'Fast by default',
      desc: 'Lean themes, compressed images and only the apps a store needs.',
    },
    {
      title: 'Ready for ads',
      desc: 'Pixel, Conversions API and GA4 set up before launch, not after.',
    },
    {
      title: 'Yours to run',
      desc: 'A handover walkthrough so your team can edit pages and products without us.',
    },
  ];

  return (
    <section className="wrap py-16 sm:py-20 lg:py-28" id="shopify" data-section="shopify">
      <SectionHead
        label="(01)"
        word="Shopify."
        sub="our main craft"
        description="Most of what we do starts here. Fast, well-built stores for brands selling across India and overseas."
      />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)] gap-10 lg:gap-14 items-start">
        {/* Left Column: Intro, Rows, CTA */}
        <div>
          <h3 className="text-[24px] sm:text-[30px] font-medium leading-[1.08] tracking-[-0.035em] mb-7">
            From a first store to a full headless rebuild.
          </h3>
          <ul className="divide-y divide-line border-t border-line list-none m-0 p-0 mb-8">
            {serviceRows.map((row, i) => (
              <li
                key={i}
                className="flex flex-col sm:flex-row sm:items-baseline justify-between py-3.5 gap-1 sm:gap-4 text-[15px]"
              >
                <span className="font-semibold text-ink text-[16px] sm:text-[18px]">{row.key}</span>
                <span className="text-muted text-[13px] sm:text-[14px] sm:text-right">{row.val}</span>
              </li>
            ))}
          </ul>
          <Button href="/shopify-development" variant="dark">
            Shopify development
          </Button>
        </div>

        {/* Right Column: 2x2 Store Window Cards linking to live URLs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {shopifyStores.map((store, i) => (
            <StoreWindowCard
              key={i}
              name={store.name}
              category={store.category}
              imageSrc={store.imageSrc}
              href={store.href}
            />
          ))}
        </div>
      </div>

      {/* Facts Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-16 pt-10 border-t border-line">
        {facts.map((fact, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <strong className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.03em] leading-snug text-ink">
              {fact.title}
            </strong>
            <span className="text-[13px] sm:text-[14px] leading-relaxed text-muted">
              {fact.desc}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default HomeShopify;
