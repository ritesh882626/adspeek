'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Button from '@/components/shared/Button';
import MarqueeBand from '@/components/shared/MarqueeBand';
import { gsap, DrawSVGPlugin, useGSAP } from '@/lib/motion/gsap';

export const HomeCta: React.FC = () => {
  const ctaSectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = ctaSectionRef.current;
      if (!section) return;

      const path = section.querySelector('.cta-draw-path path');
      if (path) {
        const mm = gsap.matchMedia();

        mm.add('(max-width: 1023px)', () => {
          gsap.fromTo(
            path,
            { drawSVG: '0%' },
            {
              drawSVG: '100%',
              duration: 0.5,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: section,
                start: 'top 88%',
                once: true,
              },
            }
          );
        });

        mm.add('(min-width: 1024px)', () => {
          gsap.fromTo(
            path,
            { drawSVG: '0%' },
            {
              drawSVG: '100%',
              duration: 1.1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: section,
                start: 'top 75%',
                once: true,
              },
            }
          );
        });
      }
    },
    { scope: ctaSectionRef }
  );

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
      <section ref={ctaSectionRef} className="wrap py-16 sm:py-20 lg:py-28" data-section="cta">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-stretch min-h-0 lg:min-h-[560px]">
          {/* Left Column: Heading + Button + Contact line */}
          <div className="flex flex-col justify-between items-center sm:items-start text-center sm:text-left gap-10">
            <span className="lbl text-muted self-start">(Take the first step)</span>

            <div className="flex flex-col items-center sm:items-start gap-8 my-auto">
              <h2
                data-anim="split-lines"
                className="serif text-[52px] sm:text-[72px] lg:text-[84px] leading-[0.98] tracking-[-0.02em] font-normal text-ink m-0"
              >
                Have a store
                <br />
                <span className="relative inline-block">
                  <em className="italic text-muted">in mind?</em>
                  <svg
                    viewBox="0 0 240 24"
                    fill="none"
                    aria-hidden="true"
                    className="cta-draw-path absolute -bottom-2 left-0 w-full h-[18px] pointer-events-none"
                  >
                    <path
                      d="M 5,14 Q 70,5 140,12 T 235,10"
                      stroke="var(--accent, #C8F03C)"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>
              <Button href="/contact" variant="dark">
                Start a project
              </Button>
            </div>

            <span className="lbl text-muted self-start">
              +91 87962 79223 &middot; support@adspeek.in
            </span>
          </div>

          {/* Right Column: Lifestyle CTA Image (U2) */}
          <div
            data-anim="img-reveal"
            className="relative w-full aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:min-h-[520px] rounded-[20px] overflow-hidden bg-line shadow-sm"
          >
            <Image
              src="/images/lifestyle/01-camera-shoot.jpg"
              alt="Photographer framing a street fashion shoot"
              fill
              sizes="(max-width: 1024px) 100vw, 640px"
              className="w-full h-full object-cover object-[center_30%]"
            />
          </div>
        </div>
      </section>
    </>
  );
};

export default HomeCta;
