import React from 'react';
import Image from 'next/image';
import type { Metadata } from 'next';
import { CtaBand } from '@/components/shared/CtaBand';
import { Button } from '@/components/shared/Button';

export const metadata: Metadata = {
  title: 'About — Shopify & Growth Studio | adspeek',
  description:
    'We build Shopify stores and the systems that keep them selling. A small studio in Sector 22, Gurugram. One team for design, development, automation and ads.',
  alternates: {
    canonical: 'https://www.adspeek.in/about/',
  },
  openGraph: {
    title: 'About — Shopify & Growth Studio | adspeek',
    description:
      'We build Shopify stores and the systems that keep them selling. A small studio in Sector 22, Gurugram. One team for design, development, automation and ads.',
    url: 'https://www.adspeek.in/about/',
    type: 'website',
  },
};

export default function AboutPage() {
  return (
    <div className="bg-paper text-ink">
      {/* 1. About hero [data-section="hero"] */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-7 lg:px-8 pt-14 pb-16 lg:pb-24" data-section="hero">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)] gap-6 items-stretch">
          <div className="flex flex-col justify-between gap-10">
            <div>
              <span className="text-[14px] font-medium tracking-[-0.01em] text-muted">
                (About adspeek)
              </span>
              <h1
                data-anim="split-lines"
                className="text-[46px] sm:text-[72px] lg:text-[96px] font-medium leading-[0.92] tracking-[-0.055em] mt-5 mb-0"
              >
                We build Shopify stores <span className="text-[#A4A89F]">and the systems</span> that keep them selling.
              </h1>
            </div>
            <p
              data-anim="fade-up"
              className="text-[17px] sm:text-[20px] leading-[1.4] tracking-[-0.02em] text-[#4A4E47] max-w-[520px] m-0"
            >
              A small studio in Sector 22, Gurugram. One team for design, development, automation and ads.
            </p>
          </div>

          <div
            data-anim="img-reveal"
            className="relative rounded-[24px] overflow-hidden bg-[#E7E9E1] min-h-[360px] sm:min-h-[440px] lg:min-h-[620px] w-full"
          >
            <Image
              src="/images/lifestyle/05-team-laptops.jpg"
              alt="Design and engineering team collaborating across storefront layouts"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      {/* 2. Our story [data-section="story"] */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-7 lg:px-8 py-16 sm:py-20 lg:py-24" data-section="story">
        <div className="grid grid-cols-1 lg:grid-cols-[200px_minmax(0,1fr)_minmax(0,1fr)] gap-6 lg:gap-10">
          <span className="text-[14px] font-medium tracking-[-0.01em] text-muted">
            (Our story)
          </span>
          <div data-anim="fade-up">
            <p className="text-[19px] leading-[1.55] text-[#3A3E37] tracking-[-0.01em] mb-4.5">
              adspeek started by running ads for online brands. We kept seeing the same problem: good ads sending people to slow, confusing stores.
            </p>
            <p className="text-[19px] leading-[1.55] text-[#3A3E37] tracking-[-0.01em] mb-4.5">
              So we started building the stores too, then the WhatsApp and order flows around them, and the custom tools brands needed as they grew.
            </p>
          </div>
          <div data-anim="fade-up">
            <p className="text-[19px] leading-[1.55] text-[#3A3E37] tracking-[-0.01em] mb-4.5">
              Today we work with brands in fashion, footwear, home, pet food and art, in India and overseas.
            </p>
            <p className="text-[19px] leading-[1.55] text-[#3A3E37] tracking-[-0.01em] mb-4.5">
              The idea is simple: the people who build your store should care whether it sells.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Numbers [data-section="numbers"] */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-7 lg:px-8 pt-0 pb-16 sm:pb-20 lg:pb-24" data-section="numbers">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" data-anim="count">
          <div className="bg-white rounded-[20px] p-7 min-h-[150px] sm:min-h-[200px] flex flex-col justify-between">
            <b className="text-[52px] sm:text-[72px] font-medium tracking-[-0.06em] leading-none text-ink">
              2+
            </b>
            <span className="text-[15px] text-muted">Years running adspeek</span>
          </div>

          <div className="bg-white rounded-[20px] p-7 min-h-[150px] sm:min-h-[200px] flex flex-col justify-between">
            <b className="text-[52px] sm:text-[72px] font-medium tracking-[-0.06em] leading-none text-ink">
              13
            </b>
            <span className="text-[15px] text-muted">Brands we've worked on</span>
          </div>

          <div className="bg-white rounded-[20px] p-7 min-h-[150px] sm:min-h-[200px] flex flex-col justify-between">
            <b className="text-[52px] sm:text-[72px] font-medium tracking-[-0.06em] leading-none text-ink">
              4
            </b>
            <span className="text-[15px] text-muted">Services under one roof</span>
          </div>

          <div className="bg-white rounded-[20px] p-7 min-h-[150px] sm:min-h-[200px] flex flex-col justify-between">
            <b className="text-[52px] sm:text-[72px] font-medium tracking-[-0.06em] leading-none text-ink">
              1
            </b>
            <span className="text-[15px] text-muted">Team, start to finish</span>
          </div>
        </div>
      </section>

      {/* 4. Four rules we work by [data-section="beliefs"] */}
      <section className="bg-white" data-section="beliefs">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-7 lg:px-8 py-16 sm:py-20 lg:py-24">
          <span className="text-[14px] font-medium tracking-[-0.01em] text-muted">
            (What we believe)
          </span>
          <h2
            data-anim="split"
            className="text-[36px] sm:text-[48px] lg:text-[64px] font-medium leading-[0.95] tracking-[-0.05em] mt-2.5 mb-12 max-w-[900px]"
          >
            Four rules <span className="font-serif italic font-normal tracking-[-0.01em] text-[#8A8F86]">we work by.</span>
          </h2>

          <div className="border-t border-line">
            <div data-anim="row" className="grid grid-cols-1 md:grid-cols-[120px_minmax(0,1fr)] lg:grid-cols-[200px_minmax(0,1fr)_320px] gap-2 md:gap-6 items-start py-6 lg:py-8 border-b border-line">
              <span className="text-[14px] font-medium text-muted pt-0 lg:pt-3">rule 1</span>
              <h3 className="text-[40px] sm:text-[56px] lg:text-[76px] font-medium leading-[0.92] tracking-[-0.055em] m-0">Phones first</h3>
              <p className="text-[15px] leading-[1.5] text-[#5B6058] mt-2.5 md:col-start-2 lg:col-start-3">Most of your buyers shop on a phone. We design there first and scale up.</p>
            </div>

            <div data-anim="row" className="grid grid-cols-1 md:grid-cols-[120px_minmax(0,1fr)] lg:grid-cols-[200px_minmax(0,1fr)_320px] gap-2 md:gap-6 items-start py-6 lg:py-8 border-b border-line">
              <span className="text-[14px] font-medium text-muted pt-0 lg:pt-3">rule 2</span>
              <h3 className="text-[40px] sm:text-[56px] lg:text-[76px] font-medium leading-[0.92] tracking-[-0.055em] m-0">Fewer, better apps</h3>
              <p className="text-[15px] leading-[1.5] text-[#5B6058] mt-2.5 md:col-start-2 lg:col-start-3">Every app slows a store down. We add only what earns its place.</p>
            </div>

            <div data-anim="row" className="grid grid-cols-1 md:grid-cols-[120px_minmax(0,1fr)] lg:grid-cols-[200px_minmax(0,1fr)_320px] gap-2 md:gap-6 items-start py-6 lg:py-8 border-b border-line">
              <span className="text-[14px] font-medium text-muted pt-0 lg:pt-3">rule 3</span>
              <h3 className="text-[40px] sm:text-[56px] lg:text-[76px] font-medium leading-[0.92] tracking-[-0.055em] m-0">Plain language</h3>
              <p className="text-[15px] leading-[1.5] text-[#5B6058] mt-2.5 md:col-start-2 lg:col-start-3">No jargon in our reports or calls. You always know what we did and why.</p>
            </div>

            <div data-anim="row" className="grid grid-cols-1 md:grid-cols-[120px_minmax(0,1fr)] lg:grid-cols-[200px_minmax(0,1fr)_320px] gap-2 md:gap-6 items-start py-6 lg:py-8 border-b border-line">
              <span className="text-[14px] font-medium text-muted pt-0 lg:pt-3">rule 4</span>
              <h3 className="text-[40px] sm:text-[56px] lg:text-[76px] font-medium leading-[0.92] tracking-[-0.055em] m-0">We stay</h3>
              <p className="text-[15px] leading-[1.5] text-[#5B6058] mt-2.5 md:col-start-2 lg:col-start-3">We don't hand over a store and disappear. We help it sell.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Inside the work — drifting atmosphere photos 02–09 (U3) */}
      <section className="w-full overflow-hidden py-14 lg:py-20 bg-white/40 border-y border-line/60 select-none">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-7 lg:px-8 mb-6 flex justify-between items-center">
          <span className="lbl text-muted text-[13px] font-medium tracking-tight">
            Inside the studio &amp; field work
          </span>
          <span className="text-[12px] text-muted font-mono">Atmosphere</span>
        </div>

        <div className="relative w-full overflow-hidden">
          <div className="flex items-center gap-4 sm:gap-6 w-max animate-marquee hover:[animation-play-state:paused]">
            {/* First loop */}
            <div className="flex items-center gap-4 sm:gap-6">
              {[
                { id: '02', src: '/images/lifestyle/02-studio-moodboard.jpg', alt: 'Studio moodboard' },
                { id: '03', src: '/images/lifestyle/03-design-desk.jpg', alt: 'Design desk' },
                { id: '04', src: '/images/lifestyle/04-strategy-presentation.jpg', alt: 'Strategy presentation' },
                { id: '05', src: '/images/lifestyle/05-team-laptops.jpg', alt: 'Team collaboration' },
                { id: '06', src: '/images/lifestyle/06-dev-night.jpg', alt: 'Engineering sprint' },
                { id: '07', src: '/images/lifestyle/07-client-meeting.jpg', alt: 'Client consultation' },
                { id: '08', src: '/images/lifestyle/08-audio-session.jpg', alt: 'Sound and voiceover studio' },
                { id: '09', src: '/images/lifestyle/09-whiteboard-planning.jpg', alt: 'Architecture planning' },
              ].map((photo) => (
                <div
                  key={photo.id}
                  className="w-[240px] sm:w-[340px] lg:w-[420px] h-[200px] sm:h-[260px] lg:h-[320px] rounded-[16px] overflow-hidden relative flex-shrink-0 bg-[#E7E9E1] shadow-sm"
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 640px) 240px, 420px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>

            {/* Seamless duplicate loop for continuous drift */}
            <div aria-hidden="true" className="flex items-center gap-4 sm:gap-6">
              {[
                { id: 'dup-02', src: '/images/lifestyle/02-studio-moodboard.jpg', alt: 'Studio moodboard' },
                { id: 'dup-03', src: '/images/lifestyle/03-design-desk.jpg', alt: 'Design desk' },
                { id: 'dup-04', src: '/images/lifestyle/04-strategy-presentation.jpg', alt: 'Strategy presentation' },
                { id: 'dup-05', src: '/images/lifestyle/05-team-laptops.jpg', alt: 'Team collaboration' },
                { id: 'dup-06', src: '/images/lifestyle/06-dev-night.jpg', alt: 'Engineering sprint' },
                { id: 'dup-07', src: '/images/lifestyle/07-client-meeting.jpg', alt: 'Client consultation' },
                { id: 'dup-08', src: '/images/lifestyle/08-audio-session.jpg', alt: 'Sound and voiceover studio' },
                { id: 'dup-09', src: '/images/lifestyle/09-whiteboard-planning.jpg', alt: 'Architecture planning' },
              ].map((photo) => (
                <div
                  key={photo.id}
                  className="w-[240px] sm:w-[340px] lg:w-[420px] h-[200px] sm:h-[260px] lg:h-[320px] rounded-[16px] overflow-hidden relative flex-shrink-0 bg-[#E7E9E1] shadow-sm"
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 640px) 240px, 420px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Studio [data-section="studio"] */}
      <section className="max-w-[1440px] mx-auto px-5 sm:px-7 lg:px-8 py-16 sm:py-20 lg:py-24" data-section="studio">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-3">
          <div className="bg-ink text-white rounded-[24px] p-7 sm:p-9 flex flex-col justify-between gap-8 min-h-[420px]">
            <div>
              <span className="text-[14px] font-medium tracking-[-0.01em] text-[#9A9F96]">
                (Studio)
              </span>
              <h3 className="text-[36px] sm:text-[48px] font-medium tracking-[-0.05em] leading-none mt-3.5 mb-4">
                Come say hi in Gurugram.
              </h3>
              <div data-anim="img-reveal" className="relative h-[120px] rounded-[16px] overflow-hidden bg-white/10 mb-2">
                <Image
                  src="/images/lifestyle/07-client-meeting.jpg"
                  alt="Client consultation session at our Gurugram studio"
                  fill
                  sizes="400px"
                  className="object-cover"
                />
              </div>
            </div>
            <p className="text-[#B8BCB3] text-[16px] leading-[1.6] m-0">
              Sector 22, Gurugram<br />
              Haryana, India 122015<br />
              <br />
              support@adspeek.in<br />
              +91 87962 79223
            </p>
            <Button
              href="/contact"
              variant="light"
              className="self-start"
            >
              Book a visit
            </Button>
          </div>

          <div
            className="rounded-[24px] bg-[#E7E9E1] relative overflow-hidden min-h-[360px] sm:min-h-[420px] border border-line"
            style={{
              backgroundImage: 'linear-gradient(#DADBD4 1px, transparent 1px), linear-gradient(90deg, #DADBD4 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
            aria-label="Map placeholder"
          >
            {/* Map stylized roads */}
            <div
              className="absolute left-0 right-0 top-[46%] h-[18px] bg-white origin-center"
              style={{ transform: 'rotate(-8deg)' }}
            />
            <div
              className="absolute top-0 bottom-0 left-[58%] width-[14px] w-[14px] bg-white origin-center"
              style={{ transform: 'rotate(12deg)' }}
            />
            {/* Map pin */}
            <div
              data-anim="map-pin"
              className="absolute left-[54%] top-[40%] -translate-x-1/2 -translate-y-1/2 z-10 bg-ink text-white rounded-full px-4 py-2.5 text-[13px] font-semibold flex items-center gap-2 shadow-lg"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse" />
              <span>adspeek · Sector 22</span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CTA band [data-section="cta"] */}
      <CtaBand
        label="(Take the first step)"
        heading={
          <>
            Have a store<br />in mind?
          </>
        }
        description="Tell us what you sell and where you want to be. We reply on WhatsApp within 12 hours with next steps."
        primaryButtonText="Start a project"
        primaryButtonHref="/contact"
        secondaryButtonText="WhatsApp us"
        secondaryButtonHref="https://wa.me/918796279223"
      />
    </div>
  );
}
