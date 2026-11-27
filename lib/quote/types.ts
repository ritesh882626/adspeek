import { Selection, Currency } from './pricing';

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
  source: 'Meta ads',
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
