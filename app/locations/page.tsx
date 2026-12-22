import type { Metadata } from 'next';
import Link from 'next/link';
import { CITIES, EXISTING_CITY_META } from '@/data/cities';
import { CITIES_V4, LOCATION_ORDER } from '@/data/cities-v4';
import { SiteShellV4 } from '@/components/v4/layout/SiteShellV4';
import {
  Breadcrumb,
  Button,
  ChatMock,
  Container,
  CtaBand,
  Highlight,
  Label,
  Section,
} from '@/components/v4/ui';
import { LocationsBoards, type BoardCity } from '@/components/v4/locations/LocationsBoards';

export const metadata: Metadata = {
  title: 'Locations Served — Shopify & Growth Studio Across India & Abroad | adspeek',
  description:
    'We work with brands across India and abroad, over calls, WhatsApp and shared previews, and meet in person when it helps.',
  alternates: { canonical: 'https://www.adspeek.in/locations' },
};

function getMergedCity(slug: string): BoardCity | null {
  if (CITIES_V4[slug]) {
    const c = CITIES_V4[slug];
    return { slug: c.slug, name: c.name, region: c.region, code: c.code };
  }
  if (CITIES[slug]) {
    const c = CITIES[slug];
    const meta = EXISTING_CITY_META[slug];
    return {
      slug: c.slug,
      name: c.name,
      region: meta?.region || c.name,
      code: meta?.code || c.name.slice(0, 3).toUpperCase(),
    };
  }
  return null;
}

const NOW_SERVING = [
  { name: 'Mumbai', slug: 'mumbai' },
  { name: 'Bengaluru', slug: 'bangalore' },
  { name: 'Delhi NCR', slug: 'delhi' },
  { name: 'Dubai', slug: 'dubai' },
  { name: 'London', slug: 'london' },
];

export default function LocationsPage() {
  const indiaCities = LOCATION_ORDER.india
    .map(getMergedCity)
    .filter((c): c is BoardCity => c !== null);

  const abroadCities = LOCATION_ORDER.abroad
    .map(getMergedCity)
    .filter((c): c is BoardCity => c !== null);

  return (
    <SiteShellV4 headerVariant="onBlue">
      {/* Blue Hero */}
      <section className="bg-v4-blue text-white v4-dots pt-[112px] md:pt-[144px] pb-[64px] md:pb-[96px] overflow-hidden">
        <Container>
          <Breadcrumb
            tone="onBlue"
            className="mb-6"
            items={[{ label: 'Home', href: '/' }, { label: 'Locations' }]}
          />

          <div className="grid grid-cols-1 desk:grid-cols-12 gap-10 items-center">
            <div className="desk:col-span-7">
              <Label tone="onBlue" className="mb-4">
                Locations served
              </Label>
              <h1 className="font-display uppercase text-[52px] tab:text-[80px] desk:text-[124px] leading-[0.9] mb-6">
                Where we <span className="text-v4-lime">work.</span>
              </h1>
              <p className="text-[17px] md:text-[19px] leading-[1.6] text-white/85 max-w-[600px] mb-8">
                We work with brands across India and abroad, over calls, WhatsApp and shared
                previews, and meet in person when it helps. Find your city below.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button href="/start" variant="lime">
                  Start a project
                </Button>
                <Button href="/work" variant="outlineLight">
                  See our work
                </Button>
              </div>
            </div>

            {/* Now serving departures card */}
            <div className="desk:col-span-5 max-w-[520px] w-full mx-auto desk:max-w-none">
              <div className="rounded-[24px] bg-v4-ink text-white border border-v4-line-dark p-6 shadow-soft">
                <div className="flex items-center justify-between pb-4 border-b border-v4-line-dark mb-4">
                  <span className="font-ui font-extrabold text-[13px] tracking-[0.14em] uppercase">
                    Now serving
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-ui font-bold text-[11.5px] tracking-[0.12em] text-v4-lime">
                    <span className="w-2 h-2 rounded-full bg-v4-lime" />
                    LIVE
                  </span>
                </div>

                <div className="divide-y divide-v4-line-dark">
                  {NOW_SERVING.map((item) => (
                    <Link
                      key={item.slug}
                      href={`/shopify-development/${item.slug}`}
                      className="py-3.5 flex items-center justify-between hover:text-v4-lime transition-colors"
                    >
                      <span className="font-display uppercase text-[24px] leading-none">
                        {item.name}
                      </span>
                      <span className="font-ui font-bold text-[12px] tracking-[0.12em] text-v4-lime">
                        ON TIME →
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Departures boards */}
      <Section bg="dark">
        <Container>
          <LocationsBoards indiaCities={indiaCities} abroadCities={abroadCities} />
        </Container>
      </Section>

      {/* Distance doesn't slow us down */}
      <Section bg="off">
        <Container>
          <div className="grid grid-cols-1 desk:grid-cols-12 gap-12 items-center">
            <div className="desk:col-span-6">
              <Label tone="onLight" className="mb-4">
                Working remotely
              </Label>
              <h2 className="isolate font-display uppercase text-[42px] tab:text-[64px] desk:text-[78px] leading-[0.98] text-v4-ink mb-6">
                Distance doesn&apos;t <Highlight>slow us down.</Highlight>
              </h2>
              <p className="text-[16.5px] md:text-[18px] leading-[1.65] text-v4-muted max-w-[540px] mb-6">
                A WhatsApp group, a live preview link and a weekly written update mean you always
                know where things stand, whether you are in Surat or Sydney.
              </p>
              <p className="text-[15.5px] text-v4-ink font-ui font-bold mb-6">
                Don&apos;t see your city? We probably still work there.
              </p>
              <Button href="/contact?topic=Something%20else" variant="ink" size="md">
                Ask us
              </Button>
            </div>

            <div className="desk:col-span-6 max-w-[520px] w-full mx-auto desk:max-w-none">
              <ChatMock />
            </div>
          </div>
        </Container>
      </Section>

      <CtaBand />
    </SiteShellV4>
  );
}
