import React from 'react';
import { SiteShellV4 } from '@/components/v4/layout/SiteShellV4';
import {
  Container,
  Section,
  Label,
  SectionHead,
  Highlight,
  Button,
  Chip,
  Breadcrumb,
  Faq,
  ChatMock,
  ToolsStrip,
  Safeguards,
  CtaBand,
  PhotoCollage,
} from '@/components/v4/ui';
import {
  Spark,
  ArrowDiag,
  ServiceIcon,
  ToolIcon,
  SafeIcon,
  Star,
} from '@/components/icons';

export const metadata = {
  title: 'v4 Foundation Style Guide | adspeek',
  robots: { index: false, follow: false },
};

export default function DevV4Page() {
  return (
    <SiteShellV4 headerVariant="onLight">
      <Section bg="off" className="pt-[120px] md:pt-[150px]">
        <Container>
          <Breadcrumb
            tone="onLight"
            items={[{ label: 'Home', href: '/' }, { label: 'v4 Styleguide' }]}
          />
          <h1 className="font-display uppercase text-[60px] md:text-[128px] leading-[0.9] mt-4 mb-6">
            adspeek <Highlight>v4 kit</Highlight>
          </h1>
          <p className="text-[17px] md:text-[19px] text-v4-muted max-w-[680px]">
            Foundation check: Anton display uppercase, Inter Tight UI labels, Inter body,
            custom SVG icon set, buttons, cards, and responsive gutters (64px / 20px).
          </p>

          {/* Buttons */}
          <div className="mt-10 flex flex-wrap gap-4 items-center">
            <Button href="/start" variant="lime">Lime CTA</Button>
            <Button href="/work" variant="ink">Ink CTA</Button>
            <Button href="/services" variant="blue">Blue CTA</Button>
            <Button href="/contact" variant="outlineDark">Outline Dark</Button>
          </div>
          <div className="mt-4 p-6 rounded-[24px] bg-v4-blue text-white flex flex-wrap gap-4 items-center">
            <Button href="/start" variant="lime">On Blue Lime</Button>
            <Button href="/work" variant="outlineLight">Outline Light</Button>
          </div>

          {/* Chips */}
          <div className="mt-8 flex flex-wrap gap-2">
            <Chip active>All work</Chip>
            <Chip>Shopify stores</Chip>
            <Chip tone="lime">Featured</Chip>
          </div>

          {/* Custom Icons */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-[20px] bg-v4-dark text-white flex items-center gap-3">
              <Spark size={28} />
              <ArrowDiag size={22} color="#D7FF3A" />
              <Star size={22} />
            </div>
            <div className="p-5 rounded-[20px] bg-v4-dark text-white flex items-center gap-3">
              <ServiceIcon name="store" size={34} />
              <ServiceIcon name="app" size={34} />
              <ServiceIcon name="ads" size={34} />
              <ServiceIcon name="auto" size={34} />
            </div>
            <div className="p-5 rounded-[20px] bg-v4-dark text-white flex items-center gap-3">
              <ToolIcon name="bag" size={28} />
              <ToolIcon name="loop" size={28} />
              <ToolIcon name="search" size={28} />
              <ToolIcon name="chart" size={28} />
            </div>
            <div className="p-5 rounded-[20px] bg-white border border-v4-line-light flex items-center gap-3">
              <SafeIcon name="scope" size={32} />
              <SafeIcon name="plan" size={32} />
              <SafeIcon name="eye" size={32} />
              <SafeIcon name="key" size={32} />
            </div>
          </div>
        </Container>
      </Section>

      <Section bg="white">
        <Container>
          <SectionHead
            label="Collage & Chat"
            heading={
              <>
                Visual <Highlight>modules</Highlight>
              </>
            }
          />
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <PhotoCollage
              photos={[
                { src: '/v4/team-man.jpg', alt: 'Strategist working on laptop' },
                { src: '/v4/designer-drawing.jpg', alt: 'Designer sketching brand layout' },
                { src: '/v4/sofa-laptops.jpg', alt: 'Studio collaboration session' },
              ]}
            />
            <ChatMock />
          </div>
        </Container>
      </Section>

      <ToolsStrip />
      <Safeguards />

      <Section bg="off">
        <Container>
          <Faq
            heading={
              <>
                Questions? <Highlight>Answered.</Highlight>
              </>
            }
            items={[
              {
                q: 'What happens after I fill out the form?',
                a: 'One senior lead reads your submission and replies on WhatsApp or email within one working day.',
              },
              {
                q: 'Do you own any of our accounts or code?',
                a: 'No. Everything — Shopify store, domains, Meta ad accounts, pixels, and app code — is registered in your name.',
              },
            ]}
          />
        </Container>
      </Section>

      <CtaBand />
    </SiteShellV4>
  );
}
