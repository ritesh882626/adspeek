export type SafeguardCard = {
  number: string;
  title: string;
  text: string;
  icon: 'scope' | 'plan' | 'eye' | 'gate' | 'chat' | 'check' | 'watch' | 'key';
};

export type SafeguardGroup = {
  step: number;
  title: string;
  cards: SafeguardCard[];
};

export const SAFEGUARDS_INTRO = {
  eyebrow: 'How we work',
  headingLead: 'Built so your project',
  headingHighlight: "doesn't fail.",
  lead: "We're a young studio, so we don't lead with big numbers. We lead with a process that makes the usual agency problems, like missed deadlines, surprise bills and broken launches, very hard to happen.",
};

export const SAFEGUARDS_GROUPS: SafeguardGroup[] = [
  {
    step: 1,
    title: 'Before we build',
    cards: [
      {
        number: '01',
        title: 'Scope in writing',
        text: 'One page that lists what you get, what you don’t, and who does what. Signed before any work starts.',
        icon: 'scope',
      },
      {
        number: '02',
        title: 'A plan built from your numbers',
        text: 'We look at your store, ads and tracking first, then pick the few changes that matter most.',
        icon: 'plan',
      },
    ],
  },
  {
    step: 2,
    title: 'While we build',
    cards: [
      {
        number: '03',
        title: 'A live preview link',
        text: 'Watch the work on a private link as it happens, not through screenshots at the end.',
        icon: 'eye',
      },
      {
        number: '04',
        title: 'You approve each stage',
        text: 'Design, build and launch are separate gates. Nothing moves on without your yes.',
        icon: 'gate',
      },
      {
        number: '05',
        title: 'One lead, one WhatsApp group',
        text: 'A single person owns your project and answers you in plain language.',
        icon: 'chat',
      },
    ],
  },
  {
    step: 3,
    title: 'At launch & after',
    cards: [
      {
        number: '06',
        title: 'A launch checklist',
        text: 'Payments, COD, taxes, shipping, pixels, speed and mobile, tested on real phones before go-live.',
        icon: 'check',
      },
      {
        number: '07',
        title: 'Launch-day watch',
        text: 'We stay on orders, payments and tracking through launch week and fix anything fast.',
        icon: 'watch',
      },
      {
        number: '08',
        title: 'Everything in your name',
        text: 'Store, domain, ad accounts, code and files belong to you from day one.',
        icon: 'key',
      },
    ],
  },
];
