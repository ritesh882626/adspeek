import React from 'react';
import type { Metadata } from 'next';
import { SiteShellV4 } from '@/components/v4/layout/SiteShellV4';
import { Breadcrumb, Container, Label } from '@/components/v4/ui';
import { StartFormV4 } from '@/components/v4/forms/StartFormV4';

export const metadata: Metadata = {
  title: 'Start a Project — 3 Quick Questions | adspeek',
  description:
    "Three quick questions, about a minute. We'll come back with honest advice and, if it's a fit, a fixed quote.",
  alternates: { canonical: 'https://www.adspeek.in/start' },
};

export default function StartProjectPage() {
  return (
    <SiteShellV4 headerVariant="onBlue">
      <section className="bg-v4-blue text-white v4-dots pt-[112px] md:pt-[144px] pb-[180px] md:pb-[210px]">
        <Container>
          <Breadcrumb
            tone="onBlue"
            className="mb-6"
            items={[{ label: 'Home', href: '/' }, { label: 'Start a project' }]}
          />
          <Label tone="onBlue" className="mb-4">
            Start a project
          </Label>
          <h1 className="font-display uppercase text-[56px] sm:text-[84px] md:text-[124px] leading-[0.9] mb-5">
            Start a <span className="text-v4-lime">project.</span>
          </h1>
          <p className="text-[17px] md:text-[19px] leading-[1.6] text-white/85 max-w-[600px]">
            Three quick questions, about a minute. We&apos;ll come back with honest advice and, if
            it&apos;s a fit, a fixed quote.
          </p>
        </Container>
      </section>

      <section className="bg-v4-off pb-[80px] md:pb-[120px] -mt-[140px] relative z-10">
        <Container>
          <StartFormV4 />
        </Container>
      </section>
    </SiteShellV4>
  );
}
