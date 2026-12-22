export const SITE_CONFIG = {
  brand: 'adspeek',
  domain: 'https://www.adspeek.in',
  tagline:
    'Shopify stores, apps, performance marketing and tracking for growing brands in India and abroad.',
  contact: {
    email: 'hello@adspeek.in',
    phone: '+91 87962 79223',
    phoneDisplay: '+91 87962 79223',
    city: 'Gurugram, India',
    officeAddress: 'Sector 22, Gurugram 122015, Haryana, India',
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '918796279223',
    replyHours: '[X]',
  },
  office: {
    line: 'Sector 22, Gurugram 122015',
    mapsUrl: 'https://maps.google.com/?q=Sector+22+Gurugram+122015',
  },
  reviews: {
    googleWriteUrl: 'https://g.page/r/adspeek/review',
    trustpilotUrl: 'https://www.trustpilot.com/',
    placeholders: [
      {
        source: 'VIA GOOGLE',
        quote:
          '[Real review text from a client goes here. What problem they had, what adspeek did, and what changed in numbers.]',
        name: '[Client name]',
        role: 'Founder, [Brand]',
        dark: true,
      },
      {
        source: 'VIA TRUSTPILOT',
        quote:
          '[Real review text from a client goes here. What problem they had, what adspeek did, and what changed in numbers.]',
        name: '[Client name]',
        role: 'Founder, [Brand]',
        dark: false,
      },
      {
        source: 'VIA GOOGLE',
        quote:
          '[Real review text from a client goes here. What problem they had, what adspeek did, and what changed in numbers.]',
        name: '[Client name]',
        role: 'Founder, [Brand]',
        dark: true,
      },
    ],
  },
  ratings: {
    google: { score: '[4.9]', count: '[X]' },
    trustpilot: { score: '[4.8]', label: 'Excellent', count: '[X]' },
  },
  stats: {
    specialists: '[X]+',
    projects: '[X]+',
    sinceYear: '[YEAR]',
    roas: '[X]x',
    reached: '[X]M+',
  },
  socials: {
    instagram: 'https://www.instagram.com/adspeek/',
    linkedin: 'https://www.linkedin.com/in/adspeek-marketing-agency-74a742366/',
  },
} as const;

export function getWhatsAppUrl(message: string): string {
  const num = SITE_CONFIG.contact.whatsappNumber;
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}
