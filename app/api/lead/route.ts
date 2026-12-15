// app/api/lead/route.ts
// Handles both:
//  1) New 3-question LeadForm ({ services[], goal, note, name, phone, email, page, utm_*, referrer, timestamp }) -> LEAD_WEBHOOK_URL
//  2) Legacy /start quiz ({ leadId, business, ... }) -> Meta CAPI + LEAD_SHEET_URL
// Also supports application/x-www-form-urlencoded for the no-JS <form> fallback.

import { createHash } from 'crypto';
import { z } from 'zod';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || '2230033094610484';
const TOKEN = process.env.META_CAPI_TOKEN || '';
const API_VERSION = process.env.META_API_VERSION || 'v27.0';
const TEST_CODE = process.env.META_TEST_EVENT_CODE || '';
const SHEET_URL = process.env.LEAD_SHEET_URL || '';
const WEBHOOK_URL = process.env.LEAD_WEBHOOK_URL || SHEET_URL;

type LeadBody = {
  leadId?: string;
  name?: string;
  phone?: string;
  email?: string;
  storeLink?: string;
  business?: string;
  product?: string;
  sales?: string;
  timeline?: string;
  quality?: string;
  variant?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  fbclid?: string;
  fbp?: string;
  fbc?: string;
  pageUrl?: string;
  device?: string;
  hp?: string;
};

const newLeadSchema = z.object({
  services: z.array(z.string()).min(1, 'Pick at least one service'),
  goal: z.string().min(1, 'Pick your main goal'),
  note: z.string().max(1000).optional().default(''),
  name: z.string().trim().min(2, 'Name is required'),
  phone: z
    .string()
    .trim()
    .regex(/^\+91[6-9]\d{9}$/, 'Valid Indian WhatsApp number (+91...) is required'),
  email: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Invalid email'),
  page: z.string().optional().default('/'),
  landingPage: z.string().optional().default(''),
  utm_source: z.string().optional().default(''),
  utm_medium: z.string().optional().default(''),
  utm_campaign: z.string().optional().default(''),
  utm_content: z.string().optional().default(''),
  utm_term: z.string().optional().default(''),
  gclid: z.string().optional().default(''),
  fbclid: z.string().optional().default(''),
  referrer: z.string().optional().default(''),
  timestamp: z.string().optional(),
  hp: z.string().optional().default(''),
  elapsedMs: z.number().optional(),
});

const str = (v: unknown, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const sha = (v: string) => createHash('sha256').update(v.trim().toLowerCase()).digest('hex');

function clientIp(req: Request): string {
  const h = req.headers;
  const xff = h.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return h.get('x-real-ip') || h.get('cf-connecting-ip') || '';
}

function normalizePhoneServer(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]/.test(digits.slice(2))) return `+${digits}`;
  if (digits.length === 11 && digits.startsWith('0') && /^[6-9]/.test(digits.slice(1))) return `+91${digits.slice(1)}`;
  return raw.trim();
}

async function forwardToWebhook(payload: Record<string, unknown>): Promise<boolean> {
  if (!WEBHOOK_URL) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn('[lead] LEAD_WEBHOOK_URL missing — accepting lead in dev mode');
      return true;
    }
    console.warn('[lead] LEAD_WEBHOOK_URL missing');
    return false;
  }
  try {
    const res = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
    });
    return res.ok;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[lead] Webhook error:', msg);
    return false;
  }
}

async function sendLeadToMeta(b: LeadBody, ip: string, ua: string): Promise<boolean> {
  if (!TOKEN) return false;
  const phoneDigits = (b.phone || '').replace(/\D/g, '');
  const [fn, ...rest] = (b.name || '').trim().split(/\s+/);
  const ln = rest.length ? rest[rest.length - 1] : '';

  const user_data: Record<string, unknown> = {
    ph: [sha(phoneDigits)],
    country: [sha('in')],
    external_id: [sha(phoneDigits)],
    client_user_agent: ua,
  };
  if (b.email) user_data.em = [sha(b.email)];
  if (fn) user_data.fn = [sha(fn)];
  if (ln) user_data.ln = [sha(ln)];
  if (ip) user_data.client_ip_address = ip;
  if (b.fbp) user_data.fbp = b.fbp;
  if (b.fbc) user_data.fbc = b.fbc;

  const body: Record<string, unknown> = {
    data: [
      {
        event_name: 'Lead',
        event_time: Math.floor(Date.now() / 1000),
        event_id: b.leadId,
        action_source: 'website',
        event_source_url: b.pageUrl,
        user_data,
        custom_data: {
          content_name: 'lead_quiz',
          lead_source: 'adspeek_start_form',
          business_type: b.business,
          product: b.product,
          monthly_sales: b.sales,
          start: b.timeline,
          lead_quality: b.quality,
        },
      },
    ],
  };
  if (TEST_CODE) body.test_event_code = TEST_CODE;

  const res = await fetch(
    `https://graph.facebook.com/${API_VERSION}/${PIXEL_ID}/events?access_token=${encodeURIComponent(TOKEN)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(4000),
    }
  );
  return res.ok;
}

export async function POST(req: Request) {
  const ct = req.headers.get('content-type') || '';
  let raw: Record<string, unknown> = {};
  const isFormPost = ct.includes('application/x-www-form-urlencoded') || ct.includes('multipart/form-data');

  try {
    if (isFormPost) {
      const fd = await req.formData();
      const services = fd.getAll('services').map(String);
      raw = {
        services,
        goal: String(fd.get('goal') || ''),
        note: String(fd.get('note') || ''),
        name: String(fd.get('name') || ''),
        phone: normalizePhoneServer(String(fd.get('phone') || '')),
        email: String(fd.get('email') || ''),
        page: String(fd.get('page') || '/'),
        hp: String(fd.get('hp') || ''),
      };
    } else {
      raw = ((await req.json()) || {}) as Record<string, unknown>;
    }
  } catch {
    return Response.json({ ok: false, error: 'Invalid request body' }, { status: 400 });
  }

  // Bot trap: honeypot
  if (str(raw.hp)) {
    return Response.json({ ok: true });
  }

  // Legacy /start quiz branch
  if (raw.business && raw.leadId) {
    const b: LeadBody = {
      leadId: str(raw.leadId, 80),
      name: str(raw.name, 80).replace(/\s+/g, ' '),
      phone: str(raw.phone, 20),
      email: str(raw.email, 120).toLowerCase(),
      storeLink: str(raw.storeLink, 200),
      business: str(raw.business, 60),
      product: str(raw.product, 60),
      sales: str(raw.sales, 30),
      timeline: str(raw.timeline, 30),
      quality: str(raw.quality, 30),
      variant: str(raw.variant, 40),
      utm_source: str(raw.utm_source, 100),
      utm_medium: str(raw.utm_medium, 100),
      utm_campaign: str(raw.utm_campaign, 150),
      utm_content: str(raw.utm_content, 150),
      utm_term: str(raw.utm_term, 100),
      fbclid: str(raw.fbclid, 300),
      fbp: str(raw.fbp, 200),
      fbc: str(raw.fbc, 400),
      pageUrl: str(raw.pageUrl, 300),
      device: str(raw.device, 200),
    };

    const valid =
      !!b.leadId &&
      (b.name || '').length >= 2 &&
      /^\+91[6-9]\d{9}$/.test(b.phone || '') &&
      (!b.email || /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(b.email)) &&
      !!b.business;
    if (!valid) return Response.json({ ok: false, error: 'invalid' }, { status: 400 });

    const ip = clientIp(req);
    const ua = (req.headers.get('user-agent') || '').slice(0, 400);
    const [meta, sheet] = await Promise.allSettled([
      sendLeadToMeta(b, ip, ua),
      forwardToWebhook({ ...b, ip, userAgent: ua }),
    ]);
    return Response.json({
      ok: true,
      meta: meta.status === 'fulfilled' && meta.value,
      sheet: sheet.status === 'fulfilled' && sheet.value,
    });
  }

  // New 3-question LeadForm branch
  if (typeof raw.phone === 'string') {
    raw.phone = normalizePhoneServer(raw.phone);
  }

  // Time-to-submit spam check (< 1.2s is likely automated)
  if (typeof raw.elapsedMs === 'number' && raw.elapsedMs < 1200) {
    return Response.json({ ok: true });
  }

  const parsed = newLeadSchema.safeParse(raw);
  if (!parsed.success) {
    const errMsg = parsed.error.errors.map((e) => e.message).join(', ');
    return Response.json({ ok: false, error: errMsg }, { status: 400 });
  }

  const ip = clientIp(req);
  const ua = (req.headers.get('user-agent') || '').slice(0, 400);
  const okWebhook = await forwardToWebhook({
    ...parsed.data,
    timestamp: parsed.data.timestamp || new Date().toISOString(),
    ip,
    userAgent: ua,
  });

  if (!okWebhook && process.env.NODE_ENV === 'production') {
    return Response.json(
      { ok: false, error: 'Could not reach our team right now. Please WhatsApp us.' },
      { status: 502 }
    );
  }

  if (isFormPost) {
    return new Response(
      '<!doctype html><html><body style="font-family:sans-serif;padding:40px;text-align:center"><h1>Got it!</h1><p>We will WhatsApp you within 1 working day.</p><a href="/">Back to home</a></body></html>',
      { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  return Response.json({ ok: true });
}
