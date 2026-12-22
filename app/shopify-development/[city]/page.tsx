import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CITIES, EXISTING_CITY_META, type City } from '@/data/cities';
import { CITIES_V4 } from '@/data/cities-v4';
import { SERVICES_LIST } from '@/content/v4/services';
import { SITE_CONFIG } from '@/content/site';
import { ArrowDiag, ServiceIcon } from '@/components/icons';
import { SiteShellV4 } from '@/components/v4/layout/SiteShellV4';
import {
  Breadcrumb,
  Button,
  Chip,
  Container,
  CtaBand,
  Faq,
  Highlight,
  Label,
  PhotoCollage,
  Safeguards,
  Section,
  SectionHead,
} from '@/components/v4/ui';

type ExtendedCity = City & { region?: string; country?: string; code?: string };

function getCityBySlug(slug: string): ExtendedCity | null {
  if (CITIES[slug]) {
    const meta = EXISTING_CITY_META[slug];
    return {
      ...CITIES[slug],
      region: meta?.region || CITIES[slug].name,
      country: meta?.country || 'India',
      code: meta?.code || slug.slice(0, 3).toUpperCase(),
    };
  }
  if (CITIES_V4[slug]) {
    return CITIES_V4[slug];
  }
  return null;
}

export function generateStaticParams() {
  const slugs = Array.from(new Set([...Object.keys(CITIES), ...Object.keys(CITIES_V4)]));
  return slugs.map((city) => ({ city }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city: slug } = await params;
  const city = getCityBySlug(slug);
  if (!city) return { title: 'City Not Found | adspeek' };

  return {
    title: city.seoTitle,
    description: city.metaDescription,
    alternates: {
      canonical: `${SITE_CONFIG.domain}/shopify-development/${city.slug}`,
    },
  };
}

export default async function CityDevelopmentPage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city: slug } = await params;
  const city = getCityBySlug(slug);
  if (!city) notFound();

  const existingNearby = (city.nearby || [])
    .map((s) => ({ slug: s, obj: getCityBySlug(s) }))
    .filter((x): x is { slug: string; obj: ExtendedCity } => x.obj !== null);

  const localBusinessSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: `adspeek — ${city.name}`,
    url: `${SITE_CONFIG.domain}/shopify-development/${city.slug}`,
    telephone: SITE_CONFIG.contact.phone,
    email: SITE_CONFIG.contact.email,
    areaServed: city.name,
  };

  if (city.slug === 'gurugram') {
    localBusinessSchema.address = {
      '@type': 'PostalAddress',
      streetAddress: 'Sector 22',
      addressLocality: 'Gurugram',
      postalCode: '122015',
      addressRegion: 'HR',
      addressCountry: 'IN',
    };
  }

  return (
    <SiteShellV4 headerVariant="onBlue">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />

      {/* Blue Hero */}
      <section className="bg-v4-blue text-white v4-dots pt-[112px] md:pt-[144px] pb-[64px] md:pb-[96px] overflow-hidden">
        <Container>
          <Breadcrumb
            tone="onBlue"
            className="mb-6"
            items={[
              { label: 'Home', href: '/' },
              { label: 'Locations', href: '/locations' },
              { label: city.name },
            ]}
          />

          <div className="grid grid-cols-1 desk:grid-cols-12 gap-10 items-center">
            <div className="desk:col-span-7">
              <Label tone="onBlue" className="mb-4">
                {city.name} · {city.region || city.country || 'India'}
              </Label>
              <h1 className="font-display uppercase text-[50px] tab:text-[76px] desk:text-[110px] leading-[0.92] mb-6">
                {city.h1Lead} <span className="text-v4-lime">{city.h1Highlight}</span>
              </h1>
              <p className="text-[17px] md:text-[19px] leading-[1.6] text-white/85 max-w-[600px] mb-8">
                {city.heroText}
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button href={`/start?city=${city.slug}`} variant="lime">
                  Start a project
                </Button>
                <Button href="/work" variant="outlineLight">
                  See our work
                </Button>
              </div>
            </div>

            <div className="desk:col-span-5">
              <PhotoCollage
                photos={[
                  { src: '/v4/sofa-laptops.jpg', alt: `Shopify stores in ${city.name}` },
                  { src: '/v4/laptop-chair.jpg', alt: `Growth campaigns in ${city.name}` },
                  { src: '/v4/team-man.jpg', alt: 'adspeek project lead' },
                ]}
              />
            </div>
          </div>
        </Container>
      </section>

      {/* 4 Services for City Brands */}
      <Section bg="off">
        <Container>
          <SectionHead
            label={`Services in ${city.name}`}
            heading={
              <>
                What we do for <Highlight>{city.name} brands.</Highlight>
              </>
            }
          />
          <div className="v4-hs mt-10 grid grid-cols-1 tab:grid-cols-2 desk:grid-cols-4 gap-5">
            {SERVICES_LIST.map((s) => (
              <Link
                key={s.key}
                href={s.route}
                className="v4-cardx rounded-[24px] bg-white border border-v4-line-light p-6 flex flex-col justify-between gap-6"
              >
                <div className="flex items-center justify-between">
                  <span className="w-12 h-12 rounded-[14px] bg-v4-ink grid place-items-center">
                    <ServiceIcon name={s.icon} size={30} />
                  </span>
                  <span className="v4-ar w-10 h-10 rounded-full bg-v4-off grid place-items-center">
                    <ArrowDiag size={16} color="#0E0F13" />
                  </span>
                </div>
                <div>
                  <h3 className="font-display uppercase text-[26px] leading-none text-v4-ink mb-2">
                    {s.name} in {city.name}
                  </h3>
                  <p className="text-[14px] leading-[1.55] text-v4-muted">{s.short}</p>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      {/* Why Local */}
      <Section bg="white">
        <Container>
          <SectionHead
            label="Why us"
            heading={<>{city.whyLocalHeading}</>}
          />
          <div className="mt-10 grid grid-cols-1 tab:grid-cols-2 desk:grid-cols-4 gap-5">
            {city.whyLocal.map((item, idx) => (
              <div
                key={item.title}
                data-rise
                data-rise-delay={idx * 0.05}
                className="rounded-[22px] bg-v4-off border border-v4-line-light p-6 flex flex-col justify-between gap-5"
              >
                <span className="font-display text-[32px] text-v4-blue">0{idx + 1}</span>
                <div>
                  <h3 className="font-ui font-extrabold text-[18px] text-v4-ink mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-[14.5px] leading-[1.55] text-v4-muted">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* Market Context & Areas */}
      <Section bg="off">
        <Container>
          <div className="grid grid-cols-1 desk:grid-cols-12 gap-10 items-start">
            <div className="desk:col-span-7">
              <Label tone="onLight" className="mb-3">
                Local market
              </Label>
              <h2 className="font-display uppercase text-[40px] md:text-[64px] leading-[0.95] text-v4-ink mb-6">
                {city.marketHeading}
              </h2>
              <div className="flex flex-col gap-4 text-[16.5px] md:text-[17.5px] leading-[1.7] text-v4-muted">
                {city.marketText.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>

            {city.areas && city.areas.length > 0 && (
              <div className="desk:col-span-5 rounded-[24px] bg-white border border-v4-line-light p-7">
                <h3 className="font-ui font-extrabold text-[18px] text-v4-ink mb-4">
                  Areas we serve in {city.name}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {city.areas.map((a) => (
                    <Chip key={a}>{a}</Chip>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Container>
      </Section>

      <Safeguards />

      {/* City FAQ */}
      <Section bg="white">
        <Container>
          <div className="max-w-[960px]">
            <Faq
              label="FAQ"
              heading={
                <>
                  Working with us in <Highlight>{city.name}.</Highlight>
                </>
              }
              items={city.faq}
            />
          </div>
        </Container>
      </Section>

      {/* Nearby Cities */}
      {existingNearby.length > 0 && (
        <Section bg="off" compact>
          <Container>
            <Label tone="onLight" className="mb-4">
              Nearby cities
            </Label>
            <div className="flex flex-wrap gap-2.5">
              {existingNearby.map((nb) => (
                <Link key={nb.slug} href={`/shopify-development/${nb.slug}`}>
                  <Chip>{nb.obj.name}</Chip>
                </Link>
              ))}
            </div>
          </Container>
        </Section>
      )}

      <CtaBand
        city={city.slug}
        heading={
          <>
            Got a brand in <span className="text-v4-lime">{city.name}?</span>
          </>
        }
      />
    </SiteShellV4>
  );
}
