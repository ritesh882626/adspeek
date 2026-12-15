'use client';

const UTM_STORAGE_KEY = 'adspeek_attribution_v1';

export interface AttributionData {
  landingPage?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  gclid?: string;
  fbclid?: string;
  referrer?: string;
}

export function captureAttribution(): AttributionData {
  if (typeof window === 'undefined') return {};
  try {
    const existingRaw = sessionStorage.getItem(UTM_STORAGE_KEY);
    const existing: AttributionData = existingRaw ? JSON.parse(existingRaw) : {};

    const sp = new URLSearchParams(window.location.search);
    const updated: AttributionData = {
      landingPage: existing.landingPage || window.location.pathname,
      utm_source: sp.get('utm_source') || existing.utm_source || '',
      utm_medium: sp.get('utm_medium') || existing.utm_medium || '',
      utm_campaign: sp.get('utm_campaign') || existing.utm_campaign || '',
      utm_content: sp.get('utm_content') || existing.utm_content || '',
      utm_term: sp.get('utm_term') || existing.utm_term || '',
      gclid: sp.get('gclid') || existing.gclid || '',
      fbclid: sp.get('fbclid') || existing.fbclid || '',
      referrer: existing.referrer || document.referrer || '',
    };

    sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return {};
  }
}

export function pushDataLayer(event: string, data: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return;
  const w = window as unknown as { dataLayer?: Array<Record<string, unknown>> };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event, ...data });
}
