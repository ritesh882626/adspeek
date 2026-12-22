import React from 'react';
import { ChatMock, Container, Highlight, Label, Section } from '@/components/v4/ui';

const POINTS = [
  {
    title: 'One WhatsApp group',
    desc: 'You, your lead and the specialists on your project.',
  },
  {
    title: 'A live preview link',
    desc: 'See the work as it is built, on your own phone.',
  },
  {
    title: 'A weekly written update',
    desc: 'What got done, what is next, and what we need from you.',
  },
];

export function WorkingWithUs() {
  return (
    <Section bg="off" id="working-with-us">
      <Container>
        <div className="grid grid-cols-1 desk:grid-cols-12 gap-12 items-center">
          <div className="desk:col-span-6">
            <Label tone="onLight" className="mb-4">
              Working with us
            </Label>
            <h2 className="isolate font-display uppercase text-[42px] tab:text-[64px] desk:text-[84px] leading-[0.98] text-v4-ink mb-6">
              Your project, <Highlight>in your pocket.</Highlight>
            </h2>
            <p className="text-[16.5px] md:text-[18px] leading-[1.65] text-v4-muted max-w-[540px] mb-8">
              No ticket systems and no chasing. You get one project lead on a WhatsApp group, a live
              preview link, and a short written update every week.
            </p>

            <div className="flex flex-col gap-5">
              {POINTS.map((p, idx) => (
                <div
                  key={p.title}
                  className="flex items-start gap-4 p-4 rounded-[18px] bg-white border border-v4-line-light"
                >
                  <span className="w-9 h-9 rounded-full bg-v4-blue text-white font-display text-[18px] grid place-items-center shrink-0">
                    0{idx + 1}
                  </span>
                  <div>
                    <h3 className="font-ui font-extrabold text-[17px] text-v4-ink">
                      {p.title}
                    </h3>
                    <p className="text-[14.5px] text-v4-muted mt-0.5">{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="desk:col-span-6 max-w-[520px] mx-auto w-full desk:max-w-none">
            <ChatMock />
          </div>
        </div>
      </Container>
    </Section>
  );
}
