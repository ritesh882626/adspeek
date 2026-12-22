import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/content/site';
import { SiteShellV4 } from '@/components/v4/layout/SiteShellV4';
import { Breadcrumb, Container, Highlight, Label, Section } from '@/components/v4/ui';

export const metadata: Metadata = {
  title: 'Terms of Service | adspeek',
  description:
    'General terms governing website usage, project scoping, and intellectual property ownership at adspeek.',
  alternates: { canonical: `${SITE_CONFIG.domain}/terms/` },
};

export default function TermsPage() {
  return (
    <SiteShellV4 headerVariant="onLight">
      <Section bg="off" className="pt-[132px] md:pt-[164px]">
        <Container>
          <Breadcrumb
            tone="onLight"
            className="mb-6"
            items={[{ label: 'Home', href: '/' }, { label: 'Terms' }]}
          />
          <Label tone="onLight" className="mb-4">
            Legal
          </Label>
          <h1 className="font-display uppercase text-[52px] md:text-[96px] leading-[0.92] mb-10">
            Terms of <Highlight>service.</Highlight>
          </h1>

          <div className="max-w-[780px] flex flex-col gap-6 text-[16.5px] leading-[1.7] text-v4-muted">
            <p>
              By accessing adspeek.in, you agree to use this website for lawful business and
              informational purposes. All client engagements are governed by a written scope and
              agreement signed prior to project kickoff.
            </p>
            <p>
              Clients retain 100% ownership of their Shopify stores, domain names, ad accounts,
              analytics properties, and custom source code created under paid engagement agreements.
            </p>
            <p>
              For questions about these terms or active engagements, contact{' '}
              <a href={`mailto:${SITE_CONFIG.contact.email}`} className="text-v4-blue underline">
                {SITE_CONFIG.contact.email}
              </a>
              .
            </p>
          </div>
        </Container>
      </Section>
    </SiteShellV4>
  );
}
