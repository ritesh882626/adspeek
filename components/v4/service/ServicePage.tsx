import React from 'react';
import Link from 'next/link';
import { SITE_CONFIG } from '@/content/site';
import { SERVICES_V4, type ServiceSpec } from '@/content/v4/services';
import { SafeIcon, ArrowDiag, ServiceIcon } from '@/components/icons';
import {
  Breadcrumb,
  Button,
  Container,
  CtaBand,
  Faq,
  Highlight,
  Label,
  PhotoCollage,
  Safeguards,
  Section,
  SectionHead,
  ToolsStrip,
} from '@/components/v4/ui';
import { SiteShellV4 } from '@/components/v4/layout/SiteShellV4';

type Props = {
  service: ServiceSpec;
};

export function ServicePage({ service }: Props) {
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.sub,
    url: `${SITE_CONFIG.domain}${service.route}`,
    provider: {
      '@type': 'Organization',
      name: 'adspeek',
      url: SITE_CONFIG.domain,
    },
    areaServed: ['India', 'United States', 'United Kingdom', 'United Arab Emirates', 'Singapore', 'Australia', 'Canada'],
  };

  const related = service.relatedKeys.map((k) => SERVICES_V4[k]);

  return (
    <SiteShellV4 headerVariant="onBlue">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />

      {/* Blue Hero */}
      <section className="bg-v4-blue text-white v4-dots pt-[112px] md:pt-[144px] pb-[64px] md:pb-[96px] overflow-hidden">
        <Container>
          <Breadcrumb
            tone="onBlue"
            className="mb-6"
            items={[
              { label: 'Home', href: '/' },
              { label: 'Services', href: '/services' },
              { label: service.name },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <Label tone="onBlue" className="mb-4">
                {service.eyebrow}
              </Label>
              <h1 className="font-display uppercase text-[56px] sm:text-[84px] md:text-[118px] leading-[0.9] mb-6">
                {service.h1Lead} <span className="text-v4-lime">{service.h1Highlight}</span>
              </h1>
              <p className="text-[17px] md:text-[19px] leading-[1.6] text-white/85 max-w-[600px] mb-8">
                {service.sub}
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button href={`/start?service=${service.key}`} variant="lime">
                  Start a project
                </Button>
                <Button href={`/work?service=${service.key}`} variant="outlineLight">
                  See our work
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <PhotoCollage photos={service.heroImages} />
            </div>
          </div>
        </Container>
      </section>

      {/* Who it's for (3 columns) */}
      <Section bg="off">
        <Container>
          <SectionHead
            label="Who it's for"
            heading={
              <>
                Made for brands <Highlight>like yours.</Highlight>
              </>
            }
          />
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {service.who.map((w, idx) => (
              <div
                key={w.title}
                data-rise
                data-rise-delay={idx * 0.06}
                className="rounded-[24px] bg-white border border-v4-line-light p-7 flex flex-col justify-between gap-6"
              >
                <span
                  className="font-display text-[44px] leading-none text-transparent select-none"
                  style={{ WebkitTextStroke: '1.5px #0E0F13' }}
                >
                  0{idx + 1}
                </span>
                <div>
                  <h3 className="font-ui font-extrabold text-[22px] text-v4-ink mb-2">
                    {w.title}
                  </h3>
                  <p className="text-[15.5px] leading-[1.6] text-v4-muted">{w.text}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* What you get (8 cards) */}
      <Section bg="white">
        <Container>
          <SectionHead
            label="What you get"
            heading={
              <>
                Everything, <Highlight>done properly.</Highlight>
              </>
            }
          />
          <div className="v4-hs mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {service.gets.map((g, idx) => (
              <div
                key={g.title}
                data-rise
                data-rise-delay={idx * 0.04}
                className="rounded-[22px] bg-v4-off border border-v4-line-light p-6 flex flex-col justify-between gap-5 transition-transform hover:-translate-y-1.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="w-12 h-12 rounded-[14px] bg-white border border-v4-line-light grid place-items-center shrink-0">
                    <SafeIcon name={g.icon} size={32} />
                  </span>
                  <span className="font-display text-[22px] text-v4-muted">0{idx + 1}</span>
                </div>
                <div>
                  <h3 className="font-ui font-extrabold text-[18px] text-v4-ink mb-1.5">
                    {g.title}
                  </h3>
                  <p className="text-[14.5px] leading-[1.55] text-v4-muted">{g.text}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* How it works (Blue, 4 staircase cards) */}
      <Section bg="blue">
        <Container>
          <SectionHead
            label="How it works"
            tone="onBlue"
            heading={
              <>
                Four steps, <span className="text-v4-lime">no surprises.</span>
              </>
            }
          />
          <div className="v4-hs mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-start">
            {service.steps.map((st, idx) => (
              <div
                key={st.title}
                data-rise
                data-rise-delay={idx * 0.07}
                className="rounded-[24px] bg-white text-v4-ink p-6 flex flex-col gap-4 shadow-soft"
                style={{ marginTop: `${(3 - idx) * 24}px` }}
              >
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-full bg-v4-lime text-v4-ink font-display text-[18px] grid place-items-center">
                    0{idx + 1}
                  </span>
                  <span className="font-ui font-bold text-[12px] uppercase tracking-[0.12em] text-v4-blue">
                    Step 0{idx + 1}
                  </span>
                </div>
                <h3 className="font-display uppercase text-[28px] leading-none text-v4-ink">
                  {st.title}
                </h3>
                <p className="text-[14.5px] leading-[1.6] text-v4-muted">{st.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Safeguards />
      <ToolsStrip />

      {/* FAQ */}
      <Section bg="off">
        <Container>
          <div className="max-w-[960px]">
            <Faq
              label="FAQ"
              heading={
                <>
                  Questions about <Highlight>{service.name.toLowerCase()}.</Highlight>
                </>
              }
              items={service.faqs}
            />
          </div>
        </Container>
      </Section>

      {/* Other services (3 dark cards) */}
      <Section bg="dark">
        <Container>
          <SectionHead
            label="Explore more"
            tone="onDark"
            heading={
              <>
                Other <span className="text-v4-lime">services.</span>
              </>
            }
          />
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((rel) => (
              <Link
                key={rel.key}
                href={rel.route}
                className="v4-cardx group rounded-[24px] bg-v4-card border border-v4-line-dark p-7 flex flex-col justify-between gap-6 hover:border-v4-lime transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="w-12 h-12 rounded-[14px] bg-v4-ink border border-v4-line-dark grid place-items-center">
                    <ServiceIcon name={rel.icon} size={30} />
                  </span>
                  <span className="v4-ar w-10 h-10 rounded-full bg-white/10 grid place-items-center">
                    <ArrowDiag size={16} color="#FFFFFF" />
                  </span>
                </div>
                <div>
                  <h3 className="font-display uppercase text-[30px] leading-none text-white mb-2">
                    {rel.name}
                  </h3>
                  <p className="text-[14.5px] leading-[1.55] text-white/75">{rel.short}</p>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      <CtaBand service={service.key} />
    </SiteShellV4>
  );
}
