'use client';

import React from 'react';
import Link from 'next/link';
import Button from '@/components/shared/Button';
import MarqueeBand from '@/components/shared/MarqueeBand';

export const HomeCta: React.FC = () => {
  return (
    <>
      {/* Big "Start a project" Marquee */}
      <Link href="/contact" className="block text-inherit no-underline group cursor-pointer">
        <MarqueeBand
          items={['Start a project', 'Start a project', 'Start a project', 'Start a project']}
          separator="✱"
          className="border-y border-white/10 !bg-night group-hover:!bg-[#151813] transition-colors py-6 sm:py-8"
          textClassName="text-[64px] sm:text-[104px] lg:text-[148px] font-medium tracking-tight group-hover:text-[#DADBD4] transition-colors"
        />
      </Link>

      {/* Have a store in mind? CTA */}
      <section className="wrap py-16 sm:py-20 lg:py-28" data-section="cta">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-stretch min-h-0 lg:min-h-[560px]">
          {/* Left Column: Heading + Button + Contact line */}
          <div className="flex flex-col justify-between items-center sm:items-start text-center sm:text-left gap-10">
            <span className="lbl text-muted self-start">(Take the first step)</span>

            <div className="flex flex-col items-center sm:items-start gap-8 my-auto">
              <h2 className="serif text-[52px] sm:text-[72px] lg:text-[84px] leading-[0.98] tracking-[-0.02em] font-normal text-ink m-0">
                Have a store
                <br />
                in mind?
              </h2>
              <Button href="/contact" variant="dark">
                Start a project
              </Button>
            </div>

            <span className="lbl text-muted self-start">
              +91 87962 79223 &middot; support@adspeek.in
            </span>
          </div>

          {/* Right Column: Brand Card Image */}
          <div
            data-anim="img-reveal"
            className="relative aspect-[4/3] lg:aspect-auto rounded-[20px] overflow-hidden bg-line shadow-sm"
          >
            <img
              src="/images/v2/brand-card.jpg"
              alt="adspeek card held in hand"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>
    </>
  );
};

export default HomeCta;
