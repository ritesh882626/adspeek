'use client';

import React from 'react';
import { Star } from '@/components/icons';
import { SITE_CONFIG } from '@/content/site';
import { pushDataLayer } from '@/lib/analytics';
import { Button, Container, Label, Section } from '@/components/v4/ui';

export function Reviews() {
  return (
    <Section bg="dark" id="reviews">
      <Container>
        <div className="flex flex-col desk:flex-row desk:items-end justify-between gap-6 mb-12">
          <div>
            <Label tone="onDark" className="mb-4">
              What clients say
            </Label>
            <h2 className="isolate font-display uppercase text-[42px] tab:text-[64px] desk:text-[88px] leading-[0.98] text-white">
              In our clients&apos; <span className="text-v4-lime">words.</span>
            </h2>
          </div>

          <Button
            href={SITE_CONFIG.reviews.googleWriteUrl}
            external
            variant="lime"
            size="md"
            onClick={() => pushDataLayer('review_click', { action: 'leave_review' })}
          >
            Leave us a review
          </Button>
        </div>

        <div className="v4-hs grid grid-cols-1 tab:grid-cols-2 desk:grid-cols-3 gap-6">
          {SITE_CONFIG.reviews.placeholders.map((rev, idx) => (
            <div
              key={idx}
              data-rise
              data-rise-delay={idx * 0.06}
              className={`rounded-[24px] p-7 flex flex-col justify-between gap-8 min-h-[280px] ${
                rev.dark
                  ? 'bg-v4-card border border-v4-line-dark text-white'
                  : 'bg-v4-blue text-white v4-dots'
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-ui font-extrabold text-[11.5px] tracking-[0.14em] uppercase text-v4-lime">
                  {rev.source}
                </span>
                <div className="flex items-center gap-1" aria-hidden="true">
                  {[...Array(5)].map((_, s) => (
                    <Star key={s} size={15} color={rev.dark ? '#D7FF3A' : '#FFFFFF'} />
                  ))}
                </div>
              </div>

              <p className="text-[16px] leading-[1.65] text-white/90">{rev.quote}</p>

              <div className="pt-4 border-t border-white/15">
                <div className="font-ui font-bold text-[15px] text-white">{rev.name}</div>
                <div className="text-[13px] text-white/70">{rev.role}</div>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  );
}
