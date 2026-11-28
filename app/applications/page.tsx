import type { Metadata } from 'next';
import SectionHead from '@/components/shared/SectionHead';
import Button from '@/components/shared/Button';
import BigCard from '@/components/shared/BigCard';
import FaqAccordion from '@/components/shared/FaqAccordion';
import CtaBand from '@/components/shared/CtaBand';
import { getFeaturedApps } from '@/lib/apps';

export const metadata: Metadata = {
  title: 'Custom Applications & Web Apps — AdsPeek Gurugram',
  description:
    'Custom web apps, internal dashboards, customer portals, private Shopify apps, and booking systems built with Next.js, React, and TypeScript.',
  alternates: {
    canonical: '/applications',
  },
};

export default function ApplicationsPage() {
  const featuredApps = getFeaturedApps();

  const typeCards = [
    {
      num: '01',
      title: 'Customer portals',
      desc: 'Self-serve accounts for subscriptions, re-orders, invoices and customer support.',
      dark: false,
    },
    {
      num: '02',
      title: 'Admin dashboards',
      desc: 'Real-time sales tracking, stock levels and team activity in one unified interface.',
      dark: true,
    },
    {
      num: '03',
      title: 'Quote builders',
      desc: 'Automated pricing engines, multi-step proposal generators and instant checkout links.',
      dark: false,
    },
    {
      num: '04',
      title: 'Private Shopify apps',
      desc: 'Custom backend logic, checkout validation rules and deep ERP syncing engines.',
      dark: true,
    },
    {
      num: '05',
      title: 'Internal tooling',
      desc: 'Replace fragmented spreadsheets with bespoke workflows designed around how you work.',
      dark: false,
    },
    {
      num: '06',
      title: 'Mobile applications',
      desc: 'Cross-platform iOS and Android apps powered by modern React Native and robust APIs.',
      dark: false,
    },
  ];

  const buildSteps = [
    {
      step: 'Step 1',
      title: 'Requirements & Wireframes',
      desc: 'We map the database schema, user roles, permission gates and core workflows.',
    },
    {
      step: 'Step 2',
      title: 'UI Design & Prototyping',
      desc: 'High-fidelity Figma screens with interactive component states tested before code.',
    },
    {
      step: 'Step 3',
      title: 'Full-Stack Development',
      desc: 'Clean Next.js / TypeScript code with robust validation and automated unit testing.',
    },
    {
      step: 'Step 4',
      title: 'Deployment & Support',
      desc: 'Secure hosting on Vercel/AWS with error monitoring, backups and SLA maintenance.',
    },
  ];

  const techStack = [
    'Next.js 15',
    'React 19',
    'TypeScript',
    'Node.js',
    'Tailwind CSS',
    'PostgreSQL',
    'Supabase',
    'Redis',
    'Shopify Admin API',
    'Vercel',
    'AWS',
    'Docker',
  ];

  const faqs = [
    {
      q: 'Do you build standalone web apps or only Shopify apps?',
      a: 'Both. We build standalone SaaS applications, internal operations tools, and customer portals, as well as custom private Shopify apps tailored to individual storefronts.',
    },
    {
      q: 'Who owns the source code and intellectual property?',
      a: 'You do. Upon project completion and final milestone sign-off, all source code, git repositories, designs and deployment configurations belong 100% to your company.',
    },
    {
      q: 'What backend and database technologies do you use?',
      a: 'We build primarily with Next.js App Router, Node.js, TypeScript, and PostgreSQL (via Supabase or AWS RDS). For caching and queues, we utilize Redis.',
    },
    {
      q: 'Can you integrate with our existing ERP or warehouse system?',
      a: 'Yes. We have built custom API integrations with ERPs (SAP, NetSuite, Zoho, Tally), warehouse fulfillment centers, logistics aggregators (Shiprocket, Delhivery), and payment processors.',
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
              <Button href="#types" variant="ghost">
                What we build
              </Button>
            </div>
          </div>

          {/* Right Hero Dashboard Preview */}
          <div className="bg-[#1A1D18] rounded-[18px] p-3 border border-[#2A2D27] shadow-2xl">
            <div className="flex items-center gap-2 px-3 py-1.5 text-[12px] text-[#8E9389] border-b border-[#2A2D27] mb-3">
              <span className="flex items-center gap-1.5" aria-hidden="true">
                <i className="w-2 h-2 rounded-full bg-[#3A3E36] block" />
                <i className="w-2 h-2 rounded-full bg-[#3A3E36] block" />
                <i className="w-2 h-2 rounded-full bg-[#3A3E36] block" />
              </span>
              <span>custom-app-portal &middot; v2.4</span>
            </div>
            <div className="grid grid-cols-3 gap-2 mb-3">
              <div className="bg-[#22251F] rounded-[8px] p-3">
                <small className="block text-[10px] text-[#8E9389]">Total Users</small>
                <b className="block text-[18px] text-white font-semibold mt-0.5">14,280</b>
              </div>
              <div className="bg-[#22251F] rounded-[8px] p-3">
                <small className="block text-[10px] text-[#8E9389]">API Latency</small>
                <b className="block text-[18px] text-accent font-semibold mt-0.5">38ms</b>
              </div>
              <div className="bg-[#22251F] rounded-[8px] p-3">
                <small className="block text-[10px] text-[#8E9389]">Success Rate</small>
                <b className="block text-[18px] text-white font-semibold mt-0.5">99.98%</b>
              </div>
            </div>
            <div className="relative aspect-[16/9] rounded-[10px] overflow-hidden bg-black/40">
              <img
                src="/images/v2/work-homelo.jpg"
                alt="App preview"
                className="w-full h-full object-cover"
              />
            </div>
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

      {/* 3. Featured Applications */}
      {featuredApps.length > 0 && (
        <section className="wrap pb-16 sm:pb-20 lg:pb-28" data-section="featured">
          <div className="mb-10 lg:mb-14">
            <span className="lbl text-muted">(Shipped apps)</span>
            <h2 className="serif text-[36px] sm:text-[48px] lg:text-[64px] leading-[0.95] tracking-[-0.05em] font-normal text-ink mt-2 mb-0">
              Selected <em className="text-muted">software projects.</em>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {featuredApps.map((app) => (
              <BigCard
                key={app.id}
                title={app.name}
                role={app.category}
                tag={app.tags.join(' · ')}
                imageSrc={app.image}
              />
            ))}
          </div>
        </section>
      )}

      {/* 4. How We Build (Strip4) */}
      <section className="wrap py-14 lg:py-20" data-section="process">
        <span className="lbl text-muted block mb-6">(Engineering workflow)</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 pt-6 border-t border-ink">
          {buildSteps.map((st, i) => (
            <div key={i} className="pr-4">
              <em className="block not-italic text-[13px] text-muted mb-4">{st.step}</em>
              <strong className="block text-[20px] sm:text-[22px] font-medium tracking-tight text-ink mb-2 leading-tight">
                {st.title}
              </strong>
              <span className="text-[14px] leading-relaxed text-muted block">{st.desc}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Our Stack */}
      <section className="wrap py-14 lg:py-20" data-section="stack">
        <div className="mb-8">
          <span className="lbl text-muted block mb-2">(Technology)</span>
          <h2 className="serif text-[32px] sm:text-[44px] leading-tight text-ink font-normal m-0">
            Built on a modern <em className="text-muted">enterprise stack.</em>
          </h2>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {techStack.map((tech, idx) => (
            <span
              key={idx}
              className="bg-card border border-line rounded-full px-5 py-2.5 text-[15px] font-medium text-ink shadow-sm"
            >
              {tech}
            </span>
          ))}
        </div>
      </section>

      {/* 6. FAQ */}
      <section className="wrap py-16 sm:py-20 lg:py-28" data-section="faq">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-10 lg:gap-14 items-start">
          <div>
            <span className="lbl text-muted">(Questions)</span>
            <h2 className="serif text-[36px] sm:text-[48px] lg:text-[64px] leading-[0.95] tracking-[-0.05em] font-normal text-ink mt-2 mb-0">
              Applications <em className="text-muted">FAQ.</em>
            </h2>
          </div>
          <FaqAccordion items={faqs} />
        </div>
      </section>

      {/* 7. CTA Band */}
      <CtaBand
        label="(Start an app)"
        heading={
          <>
            Have an app in <em className="italic">mind?</em>
          </>
        }
        description="Tell us what workflow you need to build or automate. We'll reply within 24 hours with an architecture roadmap and milestone quote."
        primaryButtonText="Discuss your app"
        primaryButtonHref="/contact"
      />
    </>
  );
}
