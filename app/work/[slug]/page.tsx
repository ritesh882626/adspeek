import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import caseStudies from '@/content/case-studies.json';
import { SiteShellV4 } from '@/components/v4/layout/SiteShellV4';
import {
  Breadcrumb,
  Chip,
  Container,
  CtaBand,
  Label,
  Section,
} from '@/components/v4/ui';

export function generateStaticParams() {
  return caseStudies
    .filter((c) => c.published)
    .map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = caseStudies.find((c) => c.slug === slug && c.published);
  if (!item) return { title: 'Case Study Not Found | adspeek' };
  return {
    title: `${item.client} — ${item.what} | adspeek`,
    description: item.brief,
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = caseStudies.find((c) => c.slug === slug && c.published);
  if (!item) notFound();

  return (
    <SiteShellV4 headerVariant="onBlue">
      <section className="bg-v4-blue text-white v4-dots pt-[112px] md:pt-[144px] pb-[64px] md:pb-[84px]">
        <Container>
          <Breadcrumb
            tone="onBlue"
            className="mb-6"
            items={[
              { label: 'Home', href: '/' },
              { label: 'Our work', href: '/work' },
              { label: item.client },
            ]}
          />
          <div className="flex flex-wrap gap-2 mb-4">
            <Chip tone="lime">{item.service}</Chip>
            <Chip tone="onDark">{item.year}</Chip>
          </div>
          <h1 className="font-display uppercase text-[48px] sm:text-[72px] md:text-[104px] leading-[0.92] max-w-[960px]">
            {item.client}: <span className="text-v4-lime">{item.what}</span>
          </h1>
        </Container>
      </section>

      <Section bg="off">
        <Container>
          <div className="relative w-full aspect-[16/9] max-h-[540px] rounded-[26px] overflow-hidden border border-v4-line-light mb-12">
            <Image
              src={item.image}
              alt={item.what}
              fill
              sizes="(max-width: 768px) 92vw, 1280px"
              className="object-cover"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 max-w-[1100px]">
            <div className="lg:col-span-6">
              <Label tone="onLight" className="mb-3">
                01 · The brief
              </Label>
              <p className="text-[17px] leading-[1.7] text-v4-ink">{item.brief}</p>
            </div>

            <div className="lg:col-span-6">
              <Label tone="onLight" className="mb-3">
                02 · What we built
              </Label>
              <ul className="m-0 p-0 list-none flex flex-col gap-3">
                {item.built.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-[16px] text-v4-muted">
                    <span className="w-5 h-5 rounded-full bg-v4-lime text-v4-ink font-bold text-[12px] grid place-items-center shrink-0 mt-0.5">
                      ✓
                    </span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <Label tone="onLight" className="mb-3">
                03 · How it ran
              </Label>
              <ul className="m-0 p-0 list-none flex flex-col gap-3">
                {item.howItRan.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-[16px] text-v4-muted">
                    <span className="w-5 h-5 rounded-full bg-v4-blue text-white font-bold text-[11px] grid place-items-center shrink-0 mt-0.5">
                      →
                    </span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <Label tone="onLight" className="mb-3">
                04 · What&apos;s next
              </Label>
              <p className="text-[17px] leading-[1.7] text-v4-muted">{item.next}</p>
            </div>
          </div>
        </Container>
      </Section>

      <CtaBand service={item.serviceKey} />
    </SiteShellV4>
  );
}
