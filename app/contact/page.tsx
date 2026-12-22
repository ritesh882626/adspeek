import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_CONFIG, getWhatsAppUrl } from '@/content/site';
import { ArrowDiag } from '@/components/icons';
import { SiteShellV4 } from '@/components/v4/layout/SiteShellV4';
import {
  Breadcrumb,
  Button,
  ChatMock,
  Container,
  Faq,
  Highlight,
  Label,
  Section,
} from '@/components/v4/ui';
import { ContactFormV4 } from '@/components/v4/forms/ContactFormV4';

export const metadata: Metadata = {
  title: 'Contact adspeek — WhatsApp, Email or Write to Us',
  description:
    'Questions, ideas or a project in mind? Message us on WhatsApp, send an email, or use the form. A real person replies within one working day.',
  alternates: { canonical: 'https://www.adspeek.in/contact' },
};

const CONTACT_CARDS = [
  {
    label: 'WhatsApp',
    value: SITE_CONFIG.contact.phoneDisplay,
    note: 'Fastest. Replies within one working day.',
    href: getWhatsAppUrl("Hi adspeek, I have a question."),
    external: true,
  },
  {
    label: 'Email',
    value: SITE_CONFIG.contact.email,
    note: 'For briefs, files and longer questions.',
    href: `mailto:${SITE_CONFIG.contact.email}`,
    external: false,
  },
  {
    label: 'Call',
    value: SITE_CONFIG.contact.phoneDisplay,
    note: 'Mon–Sat, 10am to 7pm IST.',
    href: `tel:${SITE_CONFIG.contact.phone.replace(/\s+/g, '')}`,
    external: false,
  },
  {
    label: 'Office',
    value: SITE_CONFIG.office.line,
    note: 'Meetings by appointment.',
    href: SITE_CONFIG.office.mapsUrl,
    external: true,
  },
];

const CONTACT_FAQS = [
  {
    q: 'How fast do you reply?',
    a: 'Within one working day on WhatsApp or email, usually much sooner.',
  },
  {
    q: 'Do you work with brands outside India?',
    a: 'Yes. See the Locations page for where we work most.',
  },
  {
    q: 'Can I get a quote without a call?',
    a: 'Share as much as you can in the Start a project form and we will tell you if a quote is possible without a call.',
  },
  {
    q: 'Do you sign NDAs?',
    a: 'Yes, happily, before you share anything sensitive.',
  },
];

export default function ContactPage() {
  return (
    <SiteShellV4 headerVariant="onBlue">
      {/* Blue Hero */}
      <section className="bg-v4-blue text-white v4-dots pt-[112px] md:pt-[144px] pb-[64px] md:pb-[96px]">
        <Container>
          <Breadcrumb
            tone="onBlue"
            className="mb-6"
            items={[{ label: 'Home', href: '/' }, { label: 'Contact' }]}
          />

          <div className="grid grid-cols-1 desk:grid-cols-12 gap-10 items-center">
            <div className="desk:col-span-6">
              <Label tone="onBlue" className="mb-4">
                Contact us
              </Label>
              <h1 className="font-display uppercase text-[52px] tab:text-[80px] desk:text-[124px] leading-[0.9] mb-6">
                Say <span className="text-v4-lime">hello.</span>
              </h1>
              <p className="text-[17px] md:text-[19px] leading-[1.6] text-white/85 max-w-[540px] mb-8">
                Questions, ideas or a project in mind? Message us on WhatsApp, send an email, or
                use the form. A real person replies within one working day.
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

            <div className="desk:col-span-6 max-w-[520px] w-full mx-auto desk:max-w-none">
              <ChatMock />
            </div>
          </div>
        </Container>
      </section>

      {/* 4 Contact Cards */}
      <Section bg="off" compact>
        <Container>
          <div className="grid grid-cols-1 tab:grid-cols-2 desk:grid-cols-4 gap-5">
            {CONTACT_CARDS.map((card) => (
              <a
                key={card.label}
                href={card.href}
                target={card.external ? '_blank' : undefined}
                rel={card.external ? 'noopener noreferrer' : undefined}
                className="v4-cardx group rounded-[22px] bg-white border border-v4-line-light p-6 flex flex-col justify-between gap-6 hover:border-v4-ink transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-ui font-bold text-[12px] tracking-[0.14em] uppercase text-v4-blue">
                    {card.label}
                  </span>
                  <span className="v4-ar w-9 h-9 rounded-full bg-v4-off grid place-items-center">
                    <ArrowDiag size={15} color="#0E0F13" />
                  </span>
                </div>
                <div>
                  <div className="font-ui font-extrabold text-[18px] text-v4-ink break-words mb-1">
                    {card.value}
                  </div>
                  <div className="text-[13.5px] text-v4-muted">{card.note}</div>
                </div>
              </a>
            ))}
          </div>
        </Container>
      </Section>

      {/* Write to us */}
      <Section bg="white">
        <Container>
          <div className="grid grid-cols-1 desk:grid-cols-12 gap-10 items-start">
            <div className="desk:col-span-5 flex flex-col gap-6">
              <div>
                <Label tone="onLight" className="mb-3">
                  Send a message
                </Label>
                <h2 className="font-display uppercase text-[42px] md:text-[72px] leading-[0.95] text-v4-ink mb-4">
                  Write to <Highlight>us.</Highlight>
                </h2>
                <p className="text-[16.5px] leading-[1.6] text-v4-muted">
                  For a project, the{' '}
                  <Link href="/start" className="text-v4-blue font-bold underline">
                    Start a project
                  </Link>{' '}
                  form is quicker: three questions and we come back with advice and a quote.
                </p>
              </div>

              <div className="rounded-[24px] bg-v4-blue text-white v4-dots p-7 flex flex-col justify-between min-h-[220px]">
                <span className="font-ui font-bold text-[12px] tracking-[0.14em] uppercase text-v4-lime">
                  Based in India
                </span>
                <div>
                  <div className="font-display uppercase text-[32px] leading-none mb-2">
                    {SITE_CONFIG.office.line}
                  </div>
                  <p className="text-[14.5px] text-white/80">
                    Working with brands across India and abroad.
                  </p>
                </div>
              </div>
            </div>

            <div className="desk:col-span-7">
              <ContactFormV4 />
            </div>
          </div>
        </Container>
      </Section>

      {/* Quick Answers FAQ */}
      <Section bg="off">
        <Container>
          <div className="max-w-[920px]">
            <Faq
              label="Before you write"
              heading={
                <>
                  Quick <Highlight>answers.</Highlight>
                </>
              }
              items={CONTACT_FAQS}
            />
          </div>
        </Container>
      </Section>
    </SiteShellV4>
  );
}
