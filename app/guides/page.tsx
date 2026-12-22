import type { Metadata } from 'next';
import { getAllGuides } from '@/lib/guides';
import { SiteShellV4 } from '@/components/v4/layout/SiteShellV4';
import { Breadcrumb, Container, CtaBand, Label, Section } from '@/components/v4/ui';
import { BlogGridClient, BlogNewsletterCard } from '@/components/v4/blog/BlogClient';

export const metadata: Metadata = {
  title: 'Blog & Guides — Shopify, Apps, Ads & Tracking | adspeek',
  description:
    'Practical guides from our team on Shopify stores, Meta & Google ads, server-side tracking, and D2C growth in India.',
  alternates: { canonical: 'https://www.adspeek.in/guides' },
};

export default function GuidesBlogPage() {
  const guides = getAllGuides();

  return (
    <SiteShellV4 headerVariant="onBlue">
      <section className="bg-v4-blue text-white v4-dots pt-[112px] md:pt-[144px] pb-[64px] md:pb-[96px]">
        <Container>
          <Breadcrumb
            tone="onBlue"
            className="mb-6"
            items={[{ label: 'Home', href: '/' }, { label: 'Blog' }]}
          />

          <div className="grid grid-cols-1 desk:grid-cols-12 gap-10 items-center">
            <div className="desk:col-span-7">
              <Label tone="onBlue" className="mb-4">
                Insights &amp; playbooks
              </Label>
              <h1 className="font-display uppercase text-[52px] tab:text-[80px] desk:text-[124px] leading-[0.9] mb-6">
                The <span className="text-v4-lime">blog.</span>
              </h1>
              <p className="text-[17px] md:text-[19px] leading-[1.6] text-white/85 max-w-[580px]">
                Plain-language guides on building stores that convert, ads that lower CPA, and
                tracking you can trust.
              </p>
            </div>

            <div className="desk:col-span-5 max-w-[520px] w-full mx-auto desk:max-w-none">
              <BlogNewsletterCard />
            </div>
          </div>
        </Container>
      </section>

      <Section bg="off">
        <Container>
          <BlogGridClient guides={guides} />
        </Container>
      </Section>

      <CtaBand />
    </SiteShellV4>
  );
}
