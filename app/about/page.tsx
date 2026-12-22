import type { Metadata } from 'next';
import Link from 'next/link';
import { SERVICES_LIST } from '@/content/v4/services';
import { ServiceIcon, ArrowDiag } from '@/components/icons';
import {
  Breadcrumb,
  Button,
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
  title: 'About adspeek — Growth Studio Built on Process',
  description:
    'adspeek is a growth studio for brands that want things done properly: stores, apps, ads and tracking, built on a process that makes launches calm and predictable.',
  alternates: { canonical: 'https://www.adspeek.in/about' },
};

const FIVE_RULES = [
  {
    num: '01',
    title: 'Plan before we build',
    text: 'We study your store, ads and data first. Most problems are solved by doing fewer, better things.',
  },
  {
    num: '02',
    title: "Show, don't tell",
    text: 'You see the work on a live link while it happens, not in a deck at the end.',
  },
  {
    num: '03',
    title: 'Own nothing of yours',
    text: 'Your accounts, domain, code and files are always in your name.',
  },
  {
    num: '04',
    title: 'Say it plainly',
    text: 'Updates in simple words. If something goes wrong, we tell you first.',
  },
  {
    num: '05',
    title: 'Finish properly',
    text: 'A launch is not done until the checklist is green and we have watched it run.',
  },
];

export default function AboutPage() {
  return (
    <SiteShellV4 headerVariant="onBlue">
      {/* Blue Hero */}
      <section className="bg-v4-blue text-white v4-dots pt-[112px] md:pt-[144px] pb-[64px] md:pb-[96px] overflow-hidden">
        <Container>
          <Breadcrumb
            tone="onBlue"
            className="mb-6"
            items={[{ label: 'Home', href: '/' }, { label: 'About' }]}
          />

          <div className="grid grid-cols-1 desk:grid-cols-12 gap-10 items-center">
            <div className="desk:col-span-7">
              <Label tone="onBlue" className="mb-4">
                About adspeek
              </Label>
              <h1 className="font-display uppercase text-[52px] tab:text-[80px] desk:text-[124px] leading-[0.9] mb-6">
                Careful by <span className="text-v4-lime">design.</span>
              </h1>
              <p className="text-[17px] md:text-[19px] leading-[1.6] text-white/85 max-w-[600px] mb-8">
                adspeek is a growth studio for brands that want things done properly: stores, apps,
                ads and tracking, built on a process that makes launches calm and predictable.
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
                  { src: '/v4/team-man.jpg', alt: 'adspeek strategist' },
                  { src: '/v4/designer-drawing.jpg', alt: 'Designer sketching brand system' },
                  { src: '/v4/sofa-laptops.jpg', alt: 'Studio working session' },
                ]}
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Why we started */}
      <Section bg="off">
        <Container>
          <div className="grid grid-cols-1 desk:grid-cols-12 gap-10 items-start">
            <div className="desk:col-span-6">
              <Label tone="onLight" className="mb-4">
                Why we started
              </Label>
              <h2 className="isolate font-display uppercase text-[42px] tab:text-[64px] desk:text-[78px] leading-[0.98] text-v4-ink">
                Most agency projects fail in <Highlight>boring ways.</Highlight>
              </h2>
            </div>

            <div className="desk:col-span-6 flex flex-col gap-5 text-[17px] md:text-[18.5px] leading-[1.7] text-v4-muted">
              <p>
                Missed deadlines. Vague quotes that grow. A store that breaks on launch day. Ads
                nobody can explain. Accounts held hostage when you want to leave.
              </p>
              <p>
                None of these are hard problems. They happen because the process is loose. So we
                built adspeek around a process that is tight: scope in writing, approval at every
                stage, a live preview, a launch checklist, and everything in your name.
              </p>
              <p>
                We are young, so we would rather show you how we work than quote big numbers. Talk
                to us and judge for yourself.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* Five rules we work by (Dark) */}
      <Section bg="dark">
        <Container>
          <SectionHead
            label="What we believe"
            tone="onDark"
            heading={
              <>
                Five rules we <span className="text-v4-lime">work by.</span>
              </>
            }
          />

          <div className="mt-12 flex flex-col border-t border-v4-line-dark">
            {FIVE_RULES.map((rule) => (
              <div
                key={rule.num}
                data-rise
                className="v4-row py-7 md:py-9 px-4 border-b border-v4-line-dark grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-baseline rounded-[14px]"
              >
                <span className="md:col-span-2 font-display text-[36px] md:text-[46px] leading-none text-v4-lime">
                  {rule.num}
                </span>
                <h3 className="md:col-span-4 font-display uppercase text-[28px] md:text-[34px] leading-none">
                  {rule.title}
                </h3>
                <p className="md:col-span-6 text-[16px] md:text-[17px] leading-[1.6] opacity-80">
                  {rule.text}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* Four services, one standard (Blue) */}
      <Section bg="blue">
        <Container>
          <SectionHead
            label="What we do"
            tone="onBlue"
            heading={
              <>
                Four services, <span className="text-v4-lime">one standard.</span>
              </>
            }
            rightSlot={
              <Button href="/services" variant="lime" size="md">
                Explore services
              </Button>
            }
          />
          <p className="mt-4 text-[17px] text-white/85 max-w-[600px]">
            Shopify stores, apps, performance marketing and tracking, for brands across India and
            abroad.
          </p>

          <div className="v4-hs mt-10 grid grid-cols-1 tab:grid-cols-2 desk:grid-cols-4 gap-5">
            {SERVICES_LIST.map((s) => (
              <Link
                key={s.key}
                href={s.route}
                className="v4-cardx rounded-[24px] bg-white text-v4-ink p-6 flex flex-col justify-between gap-6 shadow-soft"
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
                  <h3 className="font-display uppercase text-[28px] leading-none mb-2">
                    {s.name}
                  </h3>
                  <p className="text-[14px] leading-[1.55] text-v4-muted">{s.short}</p>
                </div>
              </Link>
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
