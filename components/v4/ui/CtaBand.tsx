'use client';

import React from 'react';
import { getWhatsAppUrl } from '@/content/site';
import { pushDataLayer } from '@/lib/analytics';
import { Container } from './Container';
import { Button } from './Button';
import { Label } from './Label';

type Props = {
  service?: string;
  city?: string;
  heading?: React.ReactNode;
  subtext?: string;
};

export function CtaBand({
  service,
  city,
  heading = (
    <>
      Let&apos;s build something <span className="text-v4-lime">that sells.</span>
    </>
  ),
  subtext = 'Tell us what you are building or trying to grow. One senior lead replies within one working day.',
}: Props) {
  const params = new URLSearchParams();
  if (service) params.set('service', service);
  if (city) params.set('city', city);
  const startHref = params.toString() ? `/start?${params.toString()}` : '/start';
  const waHref = getWhatsAppUrl("Hi adspeek, I'd like to start a project.");

  return (
    <section data-hide-float className="py-[48px] md:py-[72px] bg-v4-off">
      <Container>
        <div className="relative rounded-[30px] bg-v4-blue text-white v4-dots p-8 sm:p-12 md:p-16 overflow-hidden flex flex-col desk:flex-row items-start desk:items-center justify-between gap-8">
          <div className="max-w-[680px]">
            <Label tone="onBlue" className="mb-4">
              Ready when you are
            </Label>
            <h2 className="isolate font-display uppercase text-[42px] tab:text-[60px] desk:text-[76px] leading-[0.96] mb-4">
              {heading}
            </h2>
            <p className="text-[16px] md:text-[18px] leading-[1.6] text-white/85 max-w-[560px]">
              {subtext}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full desk:w-auto">
            <Button
              href={startHref}
              variant="lime"
              onClick={() => pushDataLayer('cta_click', { location: 'cta_band', cta: 'start' })}
            >
              Start your project
            </Button>
            <Button
              href={waHref}
              external
              variant="outlineLight"
              onClick={() => pushDataLayer('cta_click', { location: 'cta_band', cta: 'whatsapp' })}
            >
              WhatsApp us
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
