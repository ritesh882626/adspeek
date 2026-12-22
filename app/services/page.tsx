import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { SERVICES_LIST } from '@/content/v4/services';
import { ServiceIcon, ArrowDiag } from '@/components/icons';
import {
  Breadcrumb,
  Button,
  Chip,
  Container,
  CtaBand,
  Highlight,
  Label,
  PhotoCollage,
  Safeguards,
  Section,
  SectionHead,
  ToolsStrip,
} from '@/components/v4/ui';
import { SiteShellV4 } from '@/components/v4/layout/SiteShellV4';

export const metadata: Metadata = {
  title: 'Services — Shopify, Apps, Performance Marketing & Automation | adspeek',
  description:
    'Four core services built to work together: Shopify stores, mobile apps, performance marketing, and server-side automation & tracking.',
  alternates: {
    canonical: 'https://www.adspeek.in/services',
  },
};

const FUNNEL_TILES = [
  { num: '01', title: 'Ads bring the right people', desc: 'Hooks, offers and targeting tuned to buyers.' },
  { num: '02', title: 'The store turns them into buyers', desc: 'Fast pages, clear PDPs and smooth UPI/COD checkout.' },
  { num: '03', title: 'Tracking shows what worked', desc: 'Meta CAPI and GA4 agreeing with your real orders.' },
  { num: '04', title: 'Apps bring them back', desc: 'Push, WhatsApp and retention flows that compound.' },
];

export default function ServicesOverviewPage() {
  return (
    <SiteShellV4 headerVariant="onBlue">
      <section className="bg-v4-blue text-white v4-dots pt-[112px] md:pt-[144px] pb-[64px] md:pb-[96px] overflow-hidden">
        <Container>
          <Breadcrumb
            tone="onBlue"
            className="mb-6"
            items={[{ label: 'Home', href: '/' }, { label: 'Services' }]}
          />

          <div className="grid grid-cols-1 desk:grid-cols-12 gap-10 items-center">
            <div className="desk:col-span-7">
              <Label tone="onBlue" className="mb-4">
                What we do
              </Label>
              <h1 className="font-display uppercase text-[52px] tab:text-[80px] desk:text-[118px] leading-[0.9] mb-6">
                Four services. <span className="text-v4-lime">One standard.</span>
              </h1>
              <p className="text-[17px] md:text-[19px] leading-[1.6] text-white/85 max-w-[600px] mb-8">
                Stores, apps, ads and tracking, each run on the same careful process. Pick one, or
                combine them so everything works together.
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

            <div className="desk:col-span-5">
              <PhotoCollage
                photos={[
                  { src: '/v4/sofa-laptops.jpg', alt: 'Shopify storefront work' },
                  { src: '/v4/app-hand.jpg', alt: 'Mobile app design' },
                  { src: '/v4/shoot-tees.jpg', alt: 'Ad creative production' },
                ]}
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Pick what you need — 4 service rows */}
      <Section bg="off">
        <Container>
          <SectionHead
            label="Our services"
            heading={
              <>
                Pick what you <Highlight>need.</Highlight>
              </>
            }
          />

          <div className="mt-12 flex flex-col gap-6">
            {SERVICES_LIST.map((s) => (
              <Link
                key={s.key}
                href={s.route}
                className="v4-cardx group rounded-[28px] bg-white border border-v4-line-light p-6 md:p-8 grid grid-cols-1 desk:grid-cols-12 gap-6 items-center hover:border-v4-ink transition-colors"
              >
                <div className="desk:col-span-1">
                  <span
                    className="font-display text-[48px] leading-none text-transparent select-none"
                    style={{ WebkitTextStroke: '1.5px #0E0F13' }}
                  >
                    {s.num}
                  </span>
                </div>

                <div className="desk:col-span-7 flex flex-col gap-4">
                  <div className="flex items-center gap-3.5">
                    <span className="w-12 h-12 rounded-[14px] bg-v4-ink grid place-items-center shrink-0">
                      <ServiceIcon name={s.icon} size={30} />
                    </span>
                    <h2 className="font-display uppercase text-[32px] md:text-[42px] leading-none text-v4-ink">
                      {s.name}
                    </h2>
                  </div>
                  <p className="text-[15.5px] md:text-[17px] leading-[1.6] text-v4-muted max-w-[640px]">
                    {s.sub}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {s.chips.map((ch) => (
                      <Chip key={ch}>{ch}</Chip>
                    ))}
                  </div>
                </div>

                <div className="desk:col-span-4 relative h-[220px] rounded-[20px] overflow-hidden bg-v4-off">
                  <Image
                    src={s.photo}
                    alt={s.name}
                    fill
                    sizes="(max-width: 768px) 92vw, 380px"
                    className="object-cover"
                  />
                  <span className="v4-ar absolute right-4 bottom-4 w-11 h-11 rounded-full bg-v4-lime grid place-items-center">
                    <ArrowDiag size={18} color="#0E0F13" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      {/* Better together */}
      <Section bg="white">
        <Container>
          <SectionHead
            label="Better together"
            heading={
              <>
                One team for the <Highlight>whole funnel.</Highlight>
              </>
            }
          />
          <p className="mt-4 text-[17px] text-v4-muted max-w-[680px]">
            When the store, the ads and the tracking are built by the same people, nothing gets
            lost between agencies. Ads send people to pages built to convert, and every sale is
            tracked back to the ad that drove it.
          </p>

          <div className="mt-10 grid grid-cols-1 tab:grid-cols-2 desk:grid-cols-4 gap-5">
            {FUNNEL_TILES.map((t) => (
              <div
                key={t.num}
                className="rounded-[22px] bg-v4-off border border-v4-line-light p-6 flex flex-col justify-between gap-5"
              >
                <span className="font-display text-[32px] text-v4-blue">{t.num}</span>
                <div>
                  <h3 className="font-ui font-extrabold text-[19px] text-v4-ink mb-1.5">
                    {t.title}
                  </h3>
                  <p className="text-[14.5px] leading-[1.55] text-v4-muted">{t.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Safeguards />
      <ToolsStrip />
      <CtaBand />
    </SiteShellV4>
  );
}
