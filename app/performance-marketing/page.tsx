import type { Metadata } from 'next';
import Image from 'next/image';
import SectionHead from '@/components/shared/SectionHead';
import Button from '@/components/shared/Button';
import FaqAccordion from '@/components/shared/FaqAccordion';
import CtaBand from '@/components/shared/CtaBand';

export const metadata: Metadata = {
  title: 'Performance Marketing & Meta Ads for Shopify — adspeek Gurugram',
  description:
    'Full-funnel Meta (Facebook/Instagram) & Google Ads management designed by the team that builds your Shopify store. Server-side tracking, creative testing, and ROAS growth.',
  alternates: {
    canonical: 'https://www.adspeek.in/performance-marketing/',
  },
};

export default function PerformanceMarketingPage() {
  const creativeTests = [
    {
      title: 'The Ordinary',
      image: '/images/creatives/the-ordinary.png',
      hook: 'Ingredient-first skincare hook test',
      roas: '7.6× ROAS',
      percent: '94%',
      isWinner: true,
    },
    {
      title: 'IVL',
      image: '/images/creatives/ivl.png',
      hook: 'Lifestyle athletic wear carousel angle',
      roas: '4.8× ROAS',
      percent: '78%',
      isWinner: false,
    },
    {
      title: 'Morning Recovery',
      image: '/images/creatives/morning-recovery.png',
      hook: 'Problem-solution morning routine format',
      roas: '3.9× ROAS',
      percent: '68%',
      isWinner: false,
    },
    {
      title: 'Chewsy',
      image: '/images/creatives/chewsy.png',
      hook: 'Plant-based gum benefit breakdown',
      roas: '3.4× ROAS',
      percent: '62%',
      isWinner: false,
    },
  ];

  const trackingChecks = [
    {
      title: 'Server-Side Meta Conversions API (CAPI)',
      desc: '100% event delivery bypassing iOS 14.5 ad blockers and third-party cookie restrictions.',
    },
    {
      title: 'Accurate Event Deduplication',
      desc: 'Matching eventID and leadId across browser pixels and server payloads to prevent double-counting.',
    },
    {
      title: 'Google Analytics 4 & Enhanced Ecommerce',
      desc: 'Purchase funnel tracking from item view to completed transaction with custom user properties.',
    },
    {
      title: 'Offline & Return Reconciliation',
      desc: 'Factoring in cancelled COD and refunded orders so you optimize for net profit, not gross revenue.',
    },
  ];

  const processSteps = [
    {
      step: 'Step 1',
      title: 'Audit & Tracking Setup',
      desc: 'We audit past campaigns, verify CAPI event match quality, and fix leakages in the checkout flow.',
    },
    {
      step: 'Step 2',
      title: 'Creative Angle Strategy',
      desc: 'We produce statics, product carousels, and UGC scripts focused on core customer desires.',
    },
    {
      step: 'Step 3',
      title: 'Scientific Creative Testing',
      desc: 'Dynamic creative testing (DCT) isolates winning hooks, headlines, and visuals with statistical rigor.',
    },
    {
      step: 'Step 4',
      title: 'Scaling Budget to ROAS',
      desc: 'Scaling winning audiences and Advantage+ campaigns while keeping cost per acquisition profitable.',
    },
  ];

  const faqs = [
    {
      q: 'Why run ads with the team that builds your store?',
      a: 'Most ad agencies complain that the website is slow or poorly converted, while development agencies claim the traffic quality is low. Because we build both the storefront and the ad campaigns, tracking, site speed, landing page CRO, and ad creatives are completely aligned.',
    },
    {
      q: 'What is a typical monthly ad spend required?',
      a: 'We work with growing D2C brands spending between ₹1 lakh to ₹25+ lakh per month on Meta and Google. We ensure your unit economics and contribution margin make sense before scaling spend.',
    },
    {
      q: 'Do you create the ad creatives (graphics/videos)?',
      a: 'Yes. We write hooks, design high-converting static creatives, motion banners, and provide creative direction for your user-generated content (UGC).',
    },
    {
      q: 'How frequently do you report on performance?',
      a: 'We provide real-time dashboard access, weekly performance summaries in plain language, and bi-weekly strategic review calls focused on CAC, ROAS, and net margin.',
    },
  ];

  return (
    <>
      {/* 1. Page Hero */}
      <div className="px-2 sm:px-3 pt-2 sm:pt-3">
        <section
          data-section="hero"
          className="relative bg-night text-white rounded-[22px] sm:rounded-[28px] p-6 sm:p-10 lg:p-12 overflow-hidden isolate grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-10 min-h-0 lg:min-h-[580px] items-center"
        >
          <div>
            <span className="lbl text-[#9A9F96]">(04 / Services)</span>
            <h1
              data-anim="split-lines"
              className="text-[52px] sm:text-[84px] lg:text-[112px] font-semibold leading-[0.9] tracking-[-0.055em] my-5"
            >
              Ads that move
              <span className="serif block text-accent italic font-normal text-[0.95em]">
                real orders.
              </span>
            </h1>
            <p className="text-[17px] sm:text-[20px] leading-[1.4] tracking-[-0.02em] text-[#B8BCB3] max-w-[500px] m-0 mb-8">
              Meta and Google ads tied to orders rather than vanity clicks.{' '}
              <b className="text-white font-medium">Server-side tracking, scientific creative testing, and profitable scaling.</b>
            </p>
            <div className="flex items-center gap-3 flex-wrap">
              <Button href="/contact" variant="dark" className="!bg-white !text-ink hover:!bg-[#f0f0eb]">
                Plan your campaigns
              </Button>
              <Button href="#creative" variant="ghost">
                Creative testing
              </Button>
            </div>
          </div>

          {/* Right Hero Results Preview */}
          <div className="bg-ink rounded-[20px] p-6 border border-white/10 shadow-2xl flex flex-col justify-between gap-6">
            <header className="flex justify-between items-center text-[13px] text-[#8E9389]">
              <b className="text-white font-medium">Purchases from ads</b>
              <span>Pawnourish &middot; Meta ads</span>
            </header>

            <div className="relative h-[180px] border-b border-[#2A2D27]">
              <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="w-full h-full" aria-hidden="true">
                <path
                  d="M0,180 C40,176 60,160 100,150 S160,140 200,112 S270,90 300,70 S360,40 400,22"
                  fill="none"
                  stroke="var(--accent, #C8F03C)"
                  strokeWidth="2.5"
                />
                <path
                  d="M0,190 C60,186 120,178 200,170 S320,160 400,150"
                  fill="none"
                  stroke="#3A3E36"
                  strokeWidth="2"
                  strokeDasharray="5 6"
                />
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <b className="block text-[24px] font-semibold text-white">7.6&times;</b>
                <small className="block text-[11px] text-[#8E9389]">ROAS</small>
              </div>
              <div>
                <b className="block text-[24px] font-semibold text-white">1.5&times;</b>
                <small className="block text-[11px] text-[#8E9389]">Lower CPO</small>
              </div>
              <div>
                <b className="block text-[24px] font-semibold text-accent">500+</b>
                <small className="block text-[11px] text-[#8E9389]">Orders scaled</small>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 2. Two Platforms: Meta vs Google */}
      <section className="wrap py-16 sm:py-20 lg:py-28" data-section="channels">
        <SectionHead
          label="(Core channels)"
          word="Two platforms."
          sub="disciplined full-funnel acquisition"
          description="We master Meta for visual demand generation and Google for high-intent capture."
        />

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_320px] gap-4 items-stretch">
          {/* Meta Card */}
          <div className="bg-card rounded-[24px] p-8 sm:p-10 border border-line flex flex-col justify-between gap-8 min-h-[360px]">
            <div>
              <span className="text-[13px] font-mono text-muted block mb-3">01 / DEMAND GENERATION</span>
              <h3 className="text-[44px] sm:text-[60px] font-semibold tracking-[-0.05em] text-ink m-0 leading-none">
                Meta Ads.
              </h3>
            </div>
            <ul className="divide-y divide-line list-none m-0 p-0 text-[15px]">
              <li className="py-3 flex justify-between">
                <span className="font-semibold text-ink">Advantage+ Shopping</span>
                <span className="text-muted">Machine learning catalog scale</span>
              </li>
              <li className="py-3 flex justify-between">
                <span className="font-semibold text-ink">Dynamic Creative Testing</span>
                <span className="text-muted">3:2:2 statistical testing methodology</span>
              </li>
              <li className="py-3 flex justify-between">
                <span className="font-semibold text-ink">Retargeting & VIP LTV</span>
                <span className="text-muted">Excluding recent buyers to save budget</span>
              </li>
            </ul>
          </div>

          {/* Google Card */}
          <div className="bg-ink text-white rounded-[24px] p-8 sm:p-10 border border-white/10 flex flex-col justify-between gap-8 min-h-[360px]">
            <div>
              <span className="text-[13px] font-mono text-[#9A9F96] block mb-3">02 / HIGH-INTENT CAPTURE</span>
              <h3 className="text-[44px] sm:text-[60px] font-semibold tracking-[-0.05em] text-white m-0 leading-none">
                Google Ads.
              </h3>
            </div>
            <ul className="divide-y divide-white/10 list-none m-0 p-0 text-[15px]">
              <li className="py-3 flex justify-between">
                <span className="font-semibold text-white">Performance Max (PMax)</span>
                <span className="text-[#9A9F96]">Shopping, Search &amp; YouTube inventory</span>
              </li>
              <li className="py-3 flex justify-between">
                <span className="font-semibold text-white">High-Intent Search</span>
                <span className="text-[#9A9F96]">Competitor &amp; commercial search keywords</span>
              </li>
              <li className="py-3 flex justify-between">
                <span className="font-semibold text-white">Feed Optimization</span>
                <span className="text-[#9A9F96]">Title, GTIN &amp; category feed enrichment</span>
              </li>
            </ul>
          </div>

          {/* Strategy Presentation Side Image (U3) */}
          <div className="relative rounded-[24px] overflow-hidden bg-[#E7E9E1] border border-line min-h-[240px] lg:min-h-0">
            <Image
              src="/images/lifestyle/04-strategy-presentation.jpg"
              alt="Strategy presentation of multi-channel conversion architecture"
              fill
              sizes="(max-width: 1024px) 100vw, 320px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent flex items-end p-4">
              <span className="text-[12px] text-white font-medium">
                Multi-channel attribution &amp; strategy review
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Creative Testing */}
      <section className="wrap pb-16 sm:pb-20 lg:pb-28" id="creative" data-section="creative">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-end mb-10 lg:mb-14">
          <div>
            <span className="lbl text-muted">(Creative lab)</span>
            <h2 className="serif text-[36px] sm:text-[48px] lg:text-[64px] leading-[0.95] tracking-[-0.05em] font-normal text-ink mt-2 mb-0">
              Creative testing that <em className="text-muted">scales.</em>
            </h2>
          </div>
          {/* Creative lab header image: 02-studio-moodboard (U3) */}
          <div className="relative h-[90px] rounded-[16px] overflow-hidden bg-[#E7E9E1] border border-line shadow-sm">
            <Image
              src="/images/lifestyle/02-studio-moodboard.jpg"
              alt="Design studio moodboard and ad visual concepts"
              fill
              sizes="360px"
              className="object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {creativeTests.map((t, idx) => (
            <div
              key={idx}
              className={`bg-card rounded-[20px] p-3 border transition-all ${
                t.isWinner
                  ? 'border-ink shadow-md relative ring-2 ring-accent'
                  : 'border-line'
              }`}
            >
              <div className="relative aspect-[4/5] rounded-[14px] overflow-hidden bg-[#EFEEE9] mb-3">
                <Image
                  src={t.image}
                  alt={t.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
                {t.isWinner && (
                  <span className="absolute top-3 left-3 bg-accent text-ink rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider z-10">
                    Winner &middot; Scaling
                  </span>
                )}
              </div>
              <div className="px-2 pb-2">
                <div className="flex justify-between items-center text-[14px] mb-1.5">
                  <span className="font-semibold text-ink">{t.title}</span>
                  <span className="font-mono text-muted text-[13px]">{t.roas}</span>
                </div>
                <p className="text-[13px] text-muted m-0 line-clamp-2 italic mb-3">{t.hook}</p>
                <div className="h-1.5 rounded-full bg-[#E4E5DF] overflow-hidden">
                  <span
                    className={`block h-full rounded-full ${t.isWinner ? 'bg-accent' : 'bg-ink'}`}
                    style={{ width: t.percent }}
                  />
                </div>
              </div>
            </div>
          ))}

          {/* Video / Audio Hook Accent Card with 08-audio-session (U3) */}
          <div className="bg-card rounded-[20px] p-3 border border-line flex flex-col justify-between">
            <div className="relative aspect-[4/5] rounded-[14px] overflow-hidden bg-[#EFEEE9] mb-3">
              <Image
                src="/images/lifestyle/08-audio-session.jpg"
                alt="Sound studio audio engineering and voiceover hook testing"
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
              <span className="absolute top-3 left-3 bg-night text-white rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider z-10">
                Audio Hook Lab
              </span>
            </div>
            <div className="px-2 pb-2">
              <div className="flex justify-between items-center text-[14px] mb-1.5">
                <span className="font-semibold text-ink">3-Second Audio Hooks</span>
                <span className="font-mono text-muted text-[13px]">Sound-On Ads</span>
              </div>
              <p className="text-[13px] text-muted m-0 italic mb-3">
                Paced voiceovers, licensed audio cues and rhythm matching for Reels &amp; TikTok.
              </p>
              <div className="h-1.5 rounded-full bg-[#E4E5DF] overflow-hidden">
                <span className="block h-full rounded-full bg-accent" style={{ width: '88%' }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Tracking First */}
      <section className="wrap py-16 sm:py-20 lg:py-28" data-section="tracking">
        <SectionHead
          label="(Data foundation)"
          word="Tracking first."
          sub="clean data before budget scale"
          description="Without 100% accurate conversion attribution, machine learning algorithms bid on the wrong users."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 lg:gap-12">
          {trackingChecks.map((item, idx) => (
            <div key={idx} className="flex gap-4 items-start pt-6 border-t border-line">
              <span className="w-5 h-5 rounded-full bg-accent flex items-center justify-center text-ink text-[12px] font-bold flex-shrink-0 mt-1">
                &check;
              </span>
              <div>
                <strong className="block text-[18px] sm:text-[20px] font-semibold text-ink mb-1">
                  {item.title}
                </strong>
                <p className="text-[14px] sm:text-[15px] leading-relaxed text-muted m-0">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Process (Strip4) */}
      <section className="wrap py-14 lg:py-20" data-section="process">
        <span className="lbl text-muted block mb-6">(Campaign execution)</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 pt-6 border-t border-ink">
          {processSteps.map((st, i) => (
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

      {/* 6. FAQ */}
      <section className="wrap py-16 sm:py-20 lg:py-28" data-section="faq">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-10 lg:gap-14 items-start">
          <div>
            <span className="lbl text-muted">(Questions)</span>
            <h2 className="serif text-[36px] sm:text-[48px] lg:text-[64px] leading-[0.95] tracking-[-0.05em] font-normal text-ink mt-2 mb-0">
              Performance <em className="text-muted">FAQ.</em>
            </h2>
          </div>
          <FaqAccordion items={faqs} />
        </div>
      </section>

      {/* 7. CTA Band */}
      <CtaBand
        label="(Plan your campaigns)"
        heading={
          <>
            Ready for ads that <em className="italic">sell?</em>
          </>
        }
        description="Share your store URL, current monthly ad spend and target ROAS. We'll run a preliminary tracking audit and campaign strategy."
        primaryButtonText="Plan my ads"
        primaryButtonHref="/contact"
      />
    </>
  );
}
