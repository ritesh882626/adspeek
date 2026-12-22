import React from 'react';
import { Container, Faq, Highlight, Section, type FaqItem } from '@/components/v4/ui';

export const HOME_FAQS: FaqItem[] = [
  {
    q: 'How do you price a project?',
    a: 'After a short discovery call we send a fixed quote in writing: scope, timeline and price on one page. No hourly billing and no surprise invoices.',
  },
  {
    q: 'Do you work with new or small brands?',
    a: 'Yes. We will tell you honestly which service makes sense at your stage, and what can wait.',
  },
  {
    q: 'Who owns the store, ad accounts and data?',
    a: 'You do, always. Everything is created in your name and we work as team members.',
  },
  {
    q: 'Do you lock clients into long contracts?',
    a: 'No. Marketing and retainers run month to month. You can stop with a short written notice.',
  },
  {
    q: 'How soon can ads go live?',
    a: 'Usually within a week of getting access to your accounts. We test creatives in small steps first, then scale what works.',
  },
  {
    q: 'Do you work outside India?',
    a: 'Yes. We work with brands across India and abroad, over calls and WhatsApp. See the Locations page for where we work most.',
  },
];

export function HomeFaq() {
  return (
    <Section bg="off" id="faq">
      <Container>
        <div className="max-w-[960px]">
          <Faq
            label="FAQ"
            heading={
              <>
                Questions we hear <Highlight>every week.</Highlight>
              </>
            }
            items={HOME_FAQS}
          />
        </div>
      </Container>
    </Section>
  );
}
