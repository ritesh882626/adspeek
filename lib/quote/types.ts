import { Selection } from './pricing';

export const LEAD_SOURCES = [
  'Website quote',
  'Meta ads',
  'WhatsApp',
  'Instagram',
  'Referral',
  'LinkedIn',
  'Google',
  'Cold outreach',
  'Team',
  'Other',
] as const;

export type LeadSource = (typeof LEAD_SOURCES)[number];

export function detectLeadSourceFromParams(params: {
  fbclid?: string | null;
  gclid?: string | null;
  utm_source?: string | null;
}): LeadSource {
  const utm = (params.utm_source || '').trim().toLowerCase();
  if (params.fbclid || ['facebook', 'instagram', 'meta', 'ig'].includes(utm)) {
    return 'Meta ads';
  }
  if (params.gclid || utm === 'google') {
    return 'Google';
  }
  return 'Website quote';
}

export interface ClientDetails {
  name: string;
  business: string;
  email: string;
  whatsapp: string;
  country: string;
  state: string;
  address?: string;
  gstin?: string;
  source?: string;
  startTiming?: string;
  website?: string;
  notes?: string;
  hp?: string; // honeypot
}

export const DEFAULT_CLIENT: ClientDetails = {
  name: '',
  business: '',
  email: '',
  whatsapp: '+91 ',
  country: 'India',
  state: '',
  address: '',
  gstin: '',
  source: 'Website quote',
  startTiming: 'As soon as possible',
  website: '',
  notes: '',
  hp: '',
};

export interface QuoteSubmissionPayload {
  selection: Selection;
  client: ClientDetails;
  mode: 'customer' | 'team';
}

export interface QuoteApiResponse {
  ok: boolean;
  quoteNo?: string;
  error?: string;
}

export interface TeamUser {
  email: string;
  name: string;
  passwordHash: string;
}

export interface SessionUser {
  email: string;
  name: string;
}
