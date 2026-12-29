import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/content/site';
import { SiteShellV4 } from '@/components/v4/layout/SiteShellV4';
import { ToolsStrip } from '@/components/v4/ui';
import { SafeguardsDock } from '@/components/v4/home/SafeguardsDock';
import { Hero } from '@/components/v4/home/Hero';
import { ServicesPanels } from '@/components/v4/home/ServicesPanels';
import { ClientMarquee } from '@/components/v4/home/ClientMarquee';
import { WhoWeAre } from '@/components/v4/home/WhoWeAre';
import { Manifesto } from '@/components/v4/home/Manifesto';
import { SelectedWork } from '@/components/v4/home/SelectedWork';
import { HowWeWork } from '@/components/v4/home/HowWeWork';
import { WorkingWithUs } from '@/components/v4/home/WorkingWithUs';
import { LetsTalkBanner } from '@/components/v4/home/LetsTalkBanner';
import { Reviews } from '@/components/v4/home/Reviews';
import { HomeFaq } from '@/components/v4/home/HomeFaq';
import { Insights } from '@/components/v4/home/Insights';

export const metadata: Metadata = {
  title: 'adspeek — Shopify stores, apps, ads & tracking for growing brands',
  description:
    'We build Shopify stores and apps, run performance ads, and wire up tracking, with a process built so nothing slips, breaks or surprises you.',
  alternates: {
    canonical: 'https://www.adspeek.in/',
  },
};

export default function HomePage() {
  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'adspeek',
    url: SITE_CONFIG.domain,
    logo: `${SITE_CONFIG.domain}/v4/hero-cutout.webp`,
    email: SITE_CONFIG.contact.email,
    telephone: SITE_CONFIG.contact.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Sector 22',
      addressLocality: 'Gurugram',
      postalCode: '122015',
      addressRegion: 'HR',
      addressCountry: 'IN',
    },
    sameAs: [SITE_CONFIG.socials.instagram, SITE_CONFIG.socials.linkedin],
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'adspeek',
    url: SITE_CONFIG.domain,
  };

  return (
    <SiteShellV4 headerVariant="onHero">
      <link
        rel="preload"
        as="image"
        href="/v4/hero/hero-desktop-poster.jpg"
        media="(min-width: 701px)"
      />
      <link
        rel="preload"
        as="image"
        href="/v4/hero/hero-mobile-poster.jpg"
        media="(max-width: 700px)"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <Hero />
      <ServicesPanels />
      <ClientMarquee />
      <WhoWeAre />
      <ToolsStrip />
      <Manifesto />
      <SafeguardsDock />
      <SelectedWork />
      <HowWeWork />
      <WorkingWithUs />
      <LetsTalkBanner />
      <Reviews />
      <HomeFaq />
      <Insights />
    </SiteShellV4>
  );
}
