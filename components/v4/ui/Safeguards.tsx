import React from 'react';
import { SafeIcon } from '@/components/icons';
import { SAFEGUARDS_GROUPS, SAFEGUARDS_INTRO } from '@/content/v4/safeguards';
import { Container } from './Container';
import { Section } from './Section';
import { Label } from './Label';
import { Highlight } from './Highlight';

export function Safeguards() {
  return (
    <Section bg="dark" id="safeguards">
      <Container>
        <div className="grid grid-cols-1 desk:grid-cols-12 gap-8 items-end mb-12 md:mb-16">
          <div className="desk:col-span-7">
            <Label tone="onDark" className="mb-4">
              {SAFEGUARDS_INTRO.eyebrow}
            </Label>
            <h2 className="isolate font-display uppercase text-[42px] tab:text-[64px] desk:text-[88px] leading-[0.98] text-white">
              {SAFEGUARDS_INTRO.headingLead}{' '}
              <Highlight tone="lime">{SAFEGUARDS_INTRO.headingHighlight}</Highlight>
            </h2>
          </div>
          <p className="desk:col-span-5 text-[16px] md:text-[18px] leading-[1.65] text-white/75">
            {SAFEGUARDS_INTRO.lead}
          </p>
        </div>

        <div className="grid grid-cols-1 desk:grid-cols-3 gap-6 items-start">
          {SAFEGUARDS_GROUPS.map((group) => (
            <div
              key={group.step}
              className="h-fit rounded-[26px] bg-v4-card border border-v4-line-dark p-6 md:p-7 flex flex-col gap-5"
            >
              <div className="flex items-center gap-3 pb-4 border-b border-v4-line-dark">
                <span className="w-8 h-8 rounded-full bg-v4-lime text-v4-ink font-ui font-extrabold text-[14px] grid place-items-center shrink-0">
                  {group.step}
                </span>
                <h3 className="font-display uppercase text-[24px] md:text-[26px] tracking-wide text-white">
                  {group.title}
                </h3>
              </div>

              <div className="grid grid-cols-1 tab:grid-cols-2 desk:grid-cols-1 gap-4">
                {group.cards.map((card, cIdx) => (
                  <div
                    key={card.number}
                    data-rise
                    data-rise-delay={cIdx * 0.06}
                    className="rounded-[20px] bg-v4-off text-v4-ink p-5 flex flex-col gap-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="w-14 h-14 rounded-[16px] bg-white border border-v4-line-light grid place-items-center shrink-0">
                        <SafeIcon name={card.icon} size={36} color="#0E0F13" />
                      </span>
                      <span
                        className="font-display text-[36px] leading-none text-transparent select-none"
                        style={{ WebkitTextStroke: '1.5px #0E0F13' }}
                      >
                        {card.number}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-ui font-extrabold text-[18px] leading-snug mb-1.5">
                        {card.title}
                      </h4>
                      <p className="text-[14.5px] leading-[1.6] text-v4-muted">
                        {card.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  );
}
