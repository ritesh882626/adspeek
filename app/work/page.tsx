import type { Metadata } from 'next';
import caseStudies from '@/content/case-studies.json';
import { SiteShellV4 } from '@/components/v4/layout/SiteShellV4';
import {
  Breadcrumb,
  Container,
  CtaBand,
  Highlight,
  Label,
  PhotoCollage,
  Section,
  SectionHead,
} from '@/components/v4/ui';
import { WorkGrid } from '@/components/v4/work/WorkGrid';

export const metadata: Metadata = {
  title: 'Our Work — Shopify, Apps, Ads & Tracking Case Studies | adspeek',
  description:
    'Stores, apps, campaigns and tracking setups. Each project page shows the brief, what we built, and how we kept it on track.',
  alternates: { canonical: 'https://www.adspeek.in/work' },
};

const STORY_PILLARS = [
  { num: '01', title: 'The brief', text: 'What the brand needed and why.' },
  { num: '02', title: 'What we built', text: 'Pages, features, campaigns.' },
  { num: '03', title: 'How it ran', text: 'Timeline, approvals, checks.' },
  { num: '04', title: "What's next", text: "What we'd improve after launch." },
];

export default function WorkPage() {
  return (
    <SiteShellV4 headerVariant="onBlue">
      <section className="bg-v4-blue text-white v4-dots pt-[112px] md:pt-[144px] pb-[64px] md:pb-[96px] overflow-hidden">
        <Container>
          <Breadcrumb
            tone="onBlue"
            className="mb-6"
            items={[{ label: 'Home', href: '/' }, { label: 'Our work' }]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <Label tone="onBlue" className="mb-4">
                Selected projects
              </Label>
              <h1 className="font-display uppercase text-[56px] sm:text-[84px] md:text-[128px] leading-[0.9] mb-6">
                Our <span className="text-v4-lime">work.</span>
              </h1>
              <p className="text-[17px] md:text-[19px] leading-[1.6] text-white/85 max-w-[600px]">
                Stores, apps, campaigns and tracking setups. Each project page shows the brief,
                what we built, and how we kept it on track.
              </p>
            </div>
            <div className="lg:col-span-5">
              <PhotoCollage
                photos={[
                  { src: '/v4/icepop.jpg', alt: 'Ad creative concept' },
                  { src: '/v4/sofa-laptops.jpg', alt: 'Shopify storefront build' },
                  { src: '/v4/app-hand.jpg', alt: 'Mobile app experience' },
                ]}
              />
            </div>
          </div>
        </Container>
      </section>

      <Section bg="off">
        <Container>
          <WorkGrid items={caseStudies} />
        </Container>
      </Section>

      <Section bg="dark">
        <Container>
          <SectionHead
            label="What every case study shows"
            tone="onDark"
            heading={
              <>
                The full story, <Highlight tone="lime">not just a screenshot.</Highlight>
              </>
            }
          />
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STORY_PILLARS.map((p) => (
              <div
                key={p.num}
                className="rounded-[22px] bg-v4-card border border-v4-line-dark p-6 flex flex-col justify-between gap-6"
              >
                <span className="font-display text-[36px] text-v4-lime">{p.num}</span>
                <div>
                  <h3 className="font-ui font-extrabold text-[19px] text-white mb-1.5">
                    {p.title}
                  </h3>
                  <p className="text-[14.5px] leading-[1.55] text-white/75">{p.text}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <CtaBand
        heading={
          <>
            Want your project <span className="text-v4-lime">here?</span>
          </>
        }
        subtext="Tell us what you need in 3 quick questions. We reply on WhatsApp within one working day."
      />
    </SiteShellV4>
  );
}
