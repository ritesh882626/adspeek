import type { Metadata } from 'next';
import OrganizationSchema from '@/components/seo/OrganizationSchema';
import HomeHero from '@/components/home/v2/HomeHero';
import ClientTiles from '@/components/home/v2/ClientTiles';
import HomeAbout from '@/components/home/v2/HomeAbout';
import MarqueeBand from '@/components/shared/MarqueeBand';
import HomeShopify from '@/components/home/v2/HomeShopify';
import HomeApps from '@/components/home/v2/HomeApps';
import HomeAutomation from '@/components/home/v2/HomeAutomation';
import HomePerformance from '@/components/home/v2/HomePerformance';
import HomeProcess from '@/components/home/v2/HomeProcess';
import HomeCta from '@/components/home/v2/HomeCta';

export const metadata: Metadata = {
  title: 'adspeek — Shopify Development & Growth Studio, Gurugram',
  description:
    'Shopify stores, web apps & growth systems that sell. Custom themes, headless builds, automations and performance ads for ambitious D2C brands.',
  alternates: {
    canonical: 'https://www.adspeek.in/',
  },
  openGraph: {
    title: 'adspeek — Shopify Development & Growth Studio, Gurugram',
    description:
      'Shopify stores, web apps & growth systems that sell. Custom themes, headless builds, automations and performance ads for ambitious D2C brands.',
    url: 'https://www.adspeek.in/',
    siteName: 'adspeek',
    images: [{ url: 'https://www.adspeek.in/og-image.jpg', width: 1200, height: 630 }],
  },
};

export default function HomePage() {
  return (
    <>
      <OrganizationSchema />
      {/* 1. Hero Card */}
      <HomeHero />

      {/* 2. Stores we've worked on (12 tiles) */}
      <ClientTiles />

      {/* 3. About Statement + What we do (2x2 grid) */}
      <HomeAbout />

      {/* 4. Service Marquee Band */}
      <MarqueeBand
        items={[
          'Shopify development',
          'Headless storefronts',
          'Custom applications',
          'Automation',
          'Meta Ads',
          'Google Ads',
        ]}
      />

      {/* 5. (01) Shopify Section */}
      <HomeShopify />

      {/* 6. (02) Applications Section */}
      <HomeApps />

      {/* 7. (03) Automation Section */}
      <HomeAutomation />

      {/* 8. (04) Performance Marketing Section */}
      <HomePerformance />

      {/* 9. Process (5 Steps) */}
      <HomeProcess />

      {/* 10. Marquee Big + 11. Final CTA */}
      <HomeCta />
    </>
  );
}
