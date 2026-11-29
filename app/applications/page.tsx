import type { Metadata } from 'next';
import Image from 'next/image';
import SectionHead from '@/components/shared/SectionHead';
import Button from '@/components/shared/Button';
import FaqAccordion from '@/components/shared/FaqAccordion';
import CtaBand from '@/components/shared/CtaBand';
import { getApps } from '@/lib/apps';

export const metadata: Metadata = {
  title: 'Custom Applications & Shopify Merchant Tools — adspeek Gurugram',
  description:
    'Custom web applications, dashboards, and private Shopify merchant tools built with Next.js, Node.js and scalable cloud architecture.',
  alternates: {
    canonical: 'https://www.adspeek.in/applications/',
  },
};

export default function ApplicationsPage() {
  const allApps = getApps();
  const heroApps = allApps.filter((a) => a.featured).slice(0, 3);

  const typeCards = [
    {
      num: '01',
      title: 'Customer Portals',
      desc: 'Self-service account portals for subscriptions, loyalty points, warranties, and order modifications.',
      dark: false,
    },
    {
      num: '02',
      title: 'Merchant Dashboards',
      desc: 'Centralized command centers bringing sales, inventory, and cross-channel marketing into one real-time view.',
      dark: true,
    },
    {
      num: '03',
      title: 'Private Shopify Apps',
      desc: 'Dedicated backend services that extend Shopify admin workflows without third-party recurring fees.',
      dark: false,
    },
    {
      num: '04',
      title: 'Custom Checkout Rules',
      desc: 'Tailored payment and delivery validation logic, tiered wholesale volume pricing, and COD restrictions.',
      dark: false,
    },
    {
      num: '05',
      title: 'Inventory Sync Systems',
      desc: 'Two-way integration between Shopify and legacy ERPs, warehouse management systems, or custom inventory APIs.',
      dark: true,
    },
    {
      num: '06',
      title: 'Mobile Commerce Apps',
      desc: 'Native iOS & Android mobile shopping experiences built with React Native for high-LTV return customers.',
      dark: false,
    },
  ];

  const appFaqs = [
    {
      q: 'When do I need a custom app instead of a Shopify App Store plugin?',
      a: 'When existing apps require recurring monthly subscriptions that scale prohibitively with your GMV, add unnecessary script bloat that slows down your storefront, or simply cannot accommodate your specific internal operational workflow.',
    },
    {
      q: 'What technology stack do you build custom applications on?',
      a: 'We build primarily with Next.js (App Router), TypeScript, Tailwind CSS, Node.js, PostgreSQL/Prisma, and deploy on serverless edge infrastructure (AWS / Cloudflare / Vercel) with Redis caching.',
    },
    {
      q: 'Do you provide ongoing maintenance and monitoring for custom tools?',
      a: 'Yes. Every custom software project includes monitoring, automated uptime checks, error alerting (Sentry), and security maintenance under our retainers.',
    },
  ];

  return (
    <>
      {/* 1. Page Hero */}
      <div className="px-2 sm:px-3 pt-2 sm:pt-3">
        <section
          data-section="hero"
          className="relative bg-night text-white rounded-[22px] sm:rounded-[28px] p-6 sm:p-10 lg:p-12 overflow-hidden isolate grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-10 min-h-0 lg:min-h-[600px] items-center"
        >
          <div>
            <span className="lbl text-[#9A9F96]">(02 / Services)</span>
            <h1
              data-anim="split-lines"
              className="text-[52px] sm:text-[84px] lg:text-[112px] font-semibold leading-[0.9] tracking-[-0.055em] my-5"
            >
              Custom
              <span className="serif block text-accent italic font-normal text-[0.95em]">
                applications.
              </span>
            </h1>
            <p className="text-[17px] sm:text-[20px] leading-[1.4] tracking-[-0.02em] text-[#B8BCB3] max-w-[500px] m-0 mb-8">
              Web apps, dashboards and tools shaped around how your business runs.{' '}
              <b className="text-white font-medium">When off-the-shelf software can&apos;t do it, we build it.</b>
            </p>
            <div className="flex items-center gap-3 flex-wrap">
              <Button href="/contact" variant="dark" className="!bg-white !text-ink hover:!bg-[#f0f0eb]">
                Start a project
              </Button>
              <Button href="#apps-list" variant="ghost">
                Apps we&apos;ve shipped
              </Button>
            </div>
          </div>

          {/* Right Hero: Real Phone-framed app screenshots */}
          <div className="grid grid-cols-3 gap-3">
            {heroApps.map((app) => (
              <a
                key={app.id}
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col bg-[#1A1D18] rounded-[20px] p-2 border border-[#2A2D27] hover:border-accent/40 transition-all no-underline text-inherit"
              >
                <div className="relative aspect-[9/19.5] rounded-[18px] overflow-hidden bg-[#22251F] border border-[#2A2D27]">
                  <Image
                    src={app.image}
                    alt={app.name}
                    fill
                    sizes="20vw"
                    className="work-cover object-cover object-top"
                  />
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 w-10 h-2 bg-black/60 rounded-full z-10 pointer-events-none" />
                </div>
                <div className="pt-2 px-1">
                  <strong className="block text-[13px] font-semibold text-white truncate">
                    {app.name}
                  </strong>
                  <span className="block text-[11px] text-[#8E9389] truncate">
                    {app.category}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>

      {/* 2. What We Build (6 Cards) */}
      <section className="wrap py-16 sm:py-20 lg:py-28" id="types" data-section="types">
        <SectionHead
          label="(Capabilities)"
          word="What we build."
          sub="from portals to private apps"
          description="Bespoke software engineered for performance, security and maintainability."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {typeCards.map((card) => (
            <div
              key={card.num}
              className={`rounded-[20px] p-6 sm:p-7 flex flex-col justify-between gap-6 min-h-[260px] border transition-all hover:-translate-y-1 ${
                card.dark
                  ? 'bg-ink text-white border-ink'
                  : 'bg-card text-ink border-line'
              }`}
            >
              <div className="flex justify-between items-center text-[13px] font-mono">
                <span className={card.dark ? 'text-accent' : 'text-muted'}>{card.num}</span>
                <span className={card.dark ? 'text-[#9A9F96]' : 'text-muted'}>Custom build</span>
              </div>
              <div>
                <h3 className="text-[24px] sm:text-[26px] font-semibold tracking-tight m-0 mb-2">
                  {card.title}
                </h3>
                <p
                  className={`text-[15px] leading-relaxed m-0 ${
                    card.dark ? 'text-[#9A9F96]' : 'text-muted'
                  }`}
                >
                  {card.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Apps We've Shipped (All 5 Apps from data/apps.json) */}
      <section className="wrap pb-16 sm:pb-20 lg:pb-28" id="apps-list" data-section="featured">
        <div className="mb-10 lg:mb-14">
          <span className="lbl text-muted">(Shipped apps)</span>
          <h2 className="serif text-[36px] sm:text-[48px] lg:text-[64px] leading-[0.95] tracking-[-0.05em] font-normal text-ink mt-2 mb-0">
            Apps we&apos;ve <em className="text-muted">shipped.</em>
          </h2>
          <p className="text-[15px] sm:text-[16px] text-muted mt-2 max-w-[560px]">
            Real applications deployed to Google Play and merchant production environments.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {allApps.map((app) => (
            <a
              key={app.id}
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="view"
              className="group bg-white rounded-[22px] p-3 border border-line hover:border-ink/40 hover:-translate-y-1 transition-all duration-300 no-underline text-inherit flex flex-col justify-between"
            >
              <div className="relative aspect-[9/19.5] rounded-[18px] overflow-hidden bg-[#22251F] border border-[#2A2D27] mb-3">
                <Image
                  src={app.image}
                  alt={app.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 240px"
                  className="work-cover object-cover object-top"
                />
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-10 h-2 bg-black/60 rounded-full z-10 pointer-events-none" />
                <span className="absolute left-2.5 bottom-2.5 bg-white text-ink rounded-full px-2.5 py-0.5 text-[10px] font-semibold shadow-sm z-10">
                  {app.platform}
                </span>
              </div>
              <div className="px-1 pb-1">
                <div className="flex justify-between items-baseline gap-2">
                  <strong className="relative inline-block text-[15px] font-semibold text-ink truncate">
                    <span className="relative z-10">{app.name}</span>
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 w-full h-[1.5px] bg-ink scale-x-0 origin-left transition-transform duration-300 ease-out group-hover:scale-x-100"
                    />
                  </strong>
                  <span className="text-[11px] text-muted flex-none">Google Play</span>
                </div>
                <p className="text-[12px] text-muted mt-1 mb-2 line-clamp-2">
                  {app.description || app.category}
                </p>
                <div className="pt-2 border-t border-line/60 flex justify-between items-center text-[12px] text-muted">
                  <span className="truncate">{app.role}</span>
                  <span className="text-ink font-semibold group-hover:underline flex-none ml-2">View</span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 4. How We Build with 06-dev-night image (U3) */}
      <section className="wrap py-14 lg:py-20" data-section="process">
        <span className="lbl text-muted">(Engineering lifecycle)</span>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-end mt-2 mb-10">
          <h2 className="text-[36px] sm:text-[48px] lg:text-[64px] font-medium leading-[0.95] tracking-[-0.05em] m-0 max-w-[700px]">
            Four stages from schema to scale.
          </h2>
          <div className="relative h-[110px] rounded-[16px] overflow-hidden bg-[#E7E9E1] shadow-sm">
            <Image
              src="/images/lifestyle/06-dev-night.jpg"
              alt="Late-night engineering and code hardening sprint"
              fill
              sizes="360px"
              className="object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-ink">
          <div className="pt-5 pr-6 pb-6 lg:pb-0 border-b sm:border-b-0">
            <em className="block not-italic text-[13px] text-muted mb-7 font-mono">01 / ARCHITECTURE</em>
            <strong className="block text-[22px] font-medium leading-[1.1] tracking-tight text-ink">
              Data &amp; API Design
            </strong>
            <span className="block mt-2 text-[14px] leading-relaxed text-muted max-w-[260px]">
              Schema definition, Shopify GraphQL queries, and state management mapping.
            </span>
          </div>

          <div className="pt-5 pr-6 pb-6 lg:pb-0 border-b sm:border-b-0">
            <em className="block not-italic text-[13px] text-muted mb-7 font-mono">02 / PROTOTYPE</em>
            <strong className="block text-[22px] font-medium leading-[1.1] tracking-tight text-ink">
              Clickable UI Build
            </strong>
            <span className="block mt-2 text-[14px] leading-relaxed text-muted max-w-[260px]">
              High-fidelity React prototype running on real test datasets within two weeks.
            </span>
          </div>

          <div className="pt-5 pr-6 pb-6 lg:pb-0 border-b sm:border-b-0">
            <em className="block not-italic text-[13px] text-muted mb-7 font-mono">03 / HARDENING</em>
            <strong className="block text-[22px] font-medium leading-[1.1] tracking-tight text-ink">
              Security &amp; Load
            </strong>
            <span className="block mt-2 text-[14px] leading-relaxed text-muted max-w-[260px]">
              Automated integration testing, load-testing at peak Q4 spikes, and role-based ACLs.
            </span>
          </div>

          <div className="pt-5 pr-6">
            <em className="block not-italic text-[13px] text-muted mb-7 font-mono">04 / SHIP &amp; SLA</em>
            <strong className="block text-[22px] font-medium leading-[1.1] tracking-tight text-ink">
              Deployment &amp; Support
            </strong>
            <span className="block mt-2 text-[14px] leading-relaxed text-muted max-w-[260px]">
              Zero-downtime deployment, continuous edge backups, and guaranteed uptime SLAs.
            </span>
          </div>
        </div>
      </section>

      {/* 5. FAQ */}
      <section className="wrap py-16 sm:py-20 lg:py-28" data-section="faq">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-10 lg:gap-14 items-start">
          <div>
            <span className="lbl text-muted">(FAQ)</span>
            <h2 className="serif text-[36px] sm:text-[48px] lg:text-[64px] leading-[0.95] tracking-[-0.05em] font-normal text-ink mt-2 mb-0">
              Answers on <em className="text-muted">custom apps.</em>
            </h2>
          </div>
          <FaqAccordion items={appFaqs} />
        </div>
      </section>

      {/* 6. CTA Band */}
      <CtaBand
        label="(Build your tool)"
        heading={
          <>
            Have a custom workflow <em className="italic">in mind?</em>
          </>
        }
        description="Tell us what you need built and what off-the-shelf software couldn't do. We reply within 12 hours with technical scope and architecture options."
        primaryButtonText="Start a project"
        primaryButtonHref="/contact"
        secondaryButtonText="WhatsApp us"
        secondaryButtonHref="https://wa.me/918796279223"
      />
    </>
  );
}
