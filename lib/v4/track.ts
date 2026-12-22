'use client';

const LANDING_KEY = 'adspeek_landing_page';
const UTM_KEY = 'adspeek_first_utms';

export type TrackingContext = {
  page: string;
  landingPage: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  gclid: string;
  fbclid: string;
  referrer: string;
  device: 'mobile' | 'desktop';
};

export function captureV4Attribution(): void {
  if (typeof window === 'undefined') return;
  try {
    if (!sessionStorage.getItem(LANDING_KEY)) {
      sessionStorage.setItem(LANDING_KEY, window.location.pathname + window.location.search);
    }
    const existingUtms = sessionStorage.getItem(UTM_KEY);
    if (!existingUtms) {
      const sp = new URLSearchParams(window.location.search);
      const data = {
        utm_source: sp.get('utm_source') || '',
        utm_medium: sp.get('utm_medium') || '',
        utm_campaign: sp.get('utm_campaign') || '',
        utm_content: sp.get('utm_content') || '',
        utm_term: sp.get('utm_term') || '',
        gclid: sp.get('gclid') || '',
        fbclid: sp.get('fbclid') || '',
      };
      sessionStorage.setItem(UTM_KEY, JSON.stringify(data));
    }
  } catch {
    // sessionStorage unavailable
  }
}

export function getTrackingContext(currentPage?: string): TrackingContext {
  if (typeof window === 'undefined') {
    return {
      page: currentPage || '/',
      landingPage: '',
      utm_source: '',
      utm_medium: '',
      utm_campaign: '',
      utm_content: '',
      utm_term: '',
      gclid: '',
      fbclid: '',
      referrer: '',
      device: 'desktop',
    };
  }

  captureV4Attribution();

  let utms = {
    utm_source: '',
    utm_medium: '',
    utm_campaign: '',
    utm_content: '',
    utm_term: '',
    gclid: '',
    fbclid: '',
  };
  let landingPage = window.location.pathname;

  try {
    landingPage = sessionStorage.getItem(LANDING_KEY) || window.location.pathname;
    const raw = sessionStorage.getItem(UTM_KEY);
    if (raw) utms = { ...utms, ...JSON.parse(raw) };
  } catch {
    // ignore
  }

  const isMobile = window.innerWidth <= 900 || /Mobi|Android|iPhone/i.test(navigator.userAgent);

  return {
    page: currentPage || window.location.pathname,
    landingPage,
    ...utms,
    referrer: document.referrer || '',
    device: isMobile ? 'mobile' : 'desktop',
  };
}
