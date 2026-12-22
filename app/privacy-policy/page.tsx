import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/content/site';
import { SiteShellV4 } from '@/components/v4/layout/SiteShellV4';
import { Breadcrumb, Container, Highlight, Label, Section } from '@/components/v4/ui';

export const metadata: Metadata = {
  title: 'Privacy Policy | adspeek',
  description:
    'How adspeek handles information submitted through contact, project and newsletter forms.',
  alternates: { canonical: `${SITE_CONFIG.domain}/privacy-policy/` },
};

export default function PrivacyPolicyPage() {
  return (
    <SiteShellV4 headerVariant="onLight">
      <Section bg="off" className="pt-[132px] md:pt-[164px]">
        <Container>
          <Breadcrumb
            tone="onLight"
            className="mb-6"
            items={[{ label: 'Home', href: '/' }, { label: 'Privacy Policy' }]}
          />
          <Label tone="onLight" className="mb-4">
            Legal
          </Label>
          <h1 className="font-display uppercase text-[52px] md:text-[96px] leading-[0.92] mb-10">
            Privacy <Highlight>policy.</Highlight>
          </h1>

          <div className="max-w-[780px] flex flex-col gap-6 text-[16.5px] leading-[1.7] text-v4-muted">
            <p>
              adspeek respects your privacy. We collect only the contact details and project context
              you submit through our forms so a strategist can respond to your inquiry.
            </p>
            <p>
              We do not sell, rent, or trade your personal details with third parties. If you opt in
              to WhatsApp updates or our newsletter, you can opt out at any time by replying STOP or
              emailing{' '}
              <a href={`mailto:${SITE_CONFIG.contact.email}`} className="text-v4-blue underline">
                {SITE_CONFIG.contact.email}
              </a>
              .
            </p>
            <p>
              We use standard analytics (Google Analytics 4 and Meta Pixel) to understand site
              performance and improve our service pages. To request deletion of any inquiry data,
              write to us at {SITE_CONFIG.contact.email}.
            </p>
          </div>
        </Container>
      </Section>
    </SiteShellV4>
  );
}
