'use client';

import React from 'react';
import Image from 'next/image';
import { SITE_CONFIG, getWhatsAppUrl } from '@/content/site';
import { pushDataLayer } from '@/lib/analytics';
import { Button, Container, Label } from '@/components/v4/ui';

export function LetsTalkBanner() {
  return (
    <section data-hide-float className="py-[48px] md:py-[72px] bg-v4-off">
      <Container>
        <div className="rounded-[30px] bg-v4-blue text-white v4-dots p-7 sm:p-12 md:p-14 grid grid-cols-1 desk:grid-cols-12 gap-10 items-center overflow-hidden">
          <div className="desk:col-span-7 flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-v4-lime text-v4-ink px-3.5 py-1 font-ui font-extrabold text-[12px] uppercase tracking-[0.1em]">
                Free audit
              </span>
              <span className="font-ui font-bold text-[12px] tracking-[0.14em] uppercase text-white/80">
                STORE · ADS · TRACKING
              </span>
            </div>

            <Label tone="onBlue">Let&apos;s talk</Label>

            <h2 className="isolate font-display uppercase text-[42px] tab:text-[60px] desk:text-[78px] leading-[0.96]">
              Let&apos;s build something that <span className="text-v4-lime">sells.</span>
            </h2>

            <p className="text-[16px] md:text-[18px] leading-[1.6] text-white/85 max-w-[540px]">
              Tell us about your brand in 3 quick questions. A strategist replies on WhatsApp
              within {SITE_CONFIG.contact.replyHours} working hours with a free audit.
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
              <Button
                href="/start?service=audit"
                variant="lime"
                onClick={() =>
                  pushDataLayer('cta_click', { location: 'lets_talk', cta: 'start' })
                }
              >
                Start your project
              </Button>
              <Button
                href={getWhatsAppUrl("Hi adspeek, I'd like to start a project.")}
                external
                variant="outlineLight"
                onClick={() =>
                  pushDataLayer('cta_click', { location: 'lets_talk', cta: 'whatsapp' })
                }
              >
                WhatsApp us
              </Button>
            </div>
          </div>

          <div className="desk:col-span-5 relative max-w-[520px] w-full mx-auto desk:max-w-none">
            <div className="relative aspect-[4/3] rounded-[24px] overflow-hidden border-[5px] border-white shadow-soft">
              <Image
                src="/v4/sofa-laptops.jpg"
                alt="adspeek team working on storefront and campaigns"
                fill
                sizes="(max-width: 768px) 92vw, 480px"
                className="object-cover"
              />
            </div>

            <div
              className="hidden sm:grid place-items-center absolute -left-8 -bottom-6 w-[112px] h-[112px] pointer-events-none select-none"
              aria-hidden="true"
            >
              <svg viewBox="0 0 132 132" width="112" height="112" className="v4-spin">
                <defs>
                  <path
                    id="talk-badge-path"
                    d="M66 66 m-50 0 a50 50 0 1 1 104 0 a50 50 0 1 1 -104 0"
                  />
                </defs>
                <circle cx="66" cy="66" r="64" fill="#0E0F13" />
                <text
                  fill="#FFFFFF"
                  style={{
                    fontFamily: 'var(--font-ui), Inter Tight, sans-serif',
                    fontSize: '10.5px',
                    fontWeight: 800,
                    letterSpacing: '0.18em',
                  }}
                >
                  <textPath href="#talk-badge-path">
                    FREE AUDIT • REPLY IN 1 DAY •
                  </textPath>
                </text>
              </svg>
              <span className="absolute w-3 h-3 rounded-full bg-v4-lime" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
