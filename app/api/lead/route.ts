import { createHash } from 'crypto';
import { z } from 'zod';
import { websiteLead } from '@/lib/crm2/door';
import {
  checkRateLimit,
  forwardToSheet,
  getClientIp,
  isValidPhone,
  normalizePhone,
} from '@/lib/v4/forward';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || '2230033094610484';
const TOKEN = process.env.META_CAPI_TOKEN || '';
const API_VERSION = process.env.META_API_VERSION || 'v27.0';
const TEST_CODE = process.env.META_TEST_EVENT_CODE || '';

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

const v4LeadSchema = z.object({
  eventId: z.string().optional().default(''),
  source: z.string().optional().default(''),
  client: z.string().optional().default(''),
  services: z.array(z.string()).min(1, 'Pick at least one option'),
  goal: z.string().optional().default('NDA walkthrough'),
  when: z.string().optional().default('This month'),
  note: z.string().max(1000).optional().default(''),
  name: z.string().trim().min(2, 'Name is required'),
  phone: z
    .string()
    .trim()
    .refine(isValidPhone, 'Valid WhatsApp number (+91 or +country code) is required'),
  email: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Invalid email'),
  website: z.string().max(240).optional().default(''),
  whatsappOptIn: z.boolean().optional().default(true),
  page: z.string().optional().default('/start'),
  landingPage: z.string().optional().default(''),
  utm_source: z.string().optional().default(''),
  utm_medium: z.string().optional().default(''),
  utm_campaign: z.string().optional().default(''),
  utm_content: z.string().optional().default(''),
  utm_term: z.string().optional().default(''),
  gclid: z.string().optional().default(''),
  fbclid: z.string().optional().default(''),
  referrer: z.string().optional().default(''),
  device: z.string().optional().default(''),
  hp: z.string().optional().default(''),
  elapsedMs: z.number().optional(),
});

const str = (v: unknown, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const sha = (v: string) => createHash('sha256').update(v.trim().toLowerCase()).digest('hex');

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
          content_name: 'lead_form',
          lead_source: 'adspeek_start_form',
          business_type: b.business || 'v4',
        },
      },
    ],
  };
  if (TEST_CODE) body.test_event_code = TEST_CODE;

  try {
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
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    return Response.json(
      { ok: false, error: 'Too many requests. Please wait a minute and try again.' },
      { status: 429 }
    );
  }

  const ct = req.headers.get('content-type') || '';
  let raw: Record<string, unknown> = {};
  const isFormPost =
    ct.includes('application/x-www-form-urlencoded') || ct.includes('multipart/form-data');

  try {
    if (isFormPost) {
      const fd = await req.formData();
      raw = {
        services: fd.getAll('services').map(String),
        goal: String(fd.get('goal') || ''),
        when: String(fd.get('when') || 'This month'),
        note: String(fd.get('note') || ''),
        name: String(fd.get('name') || ''),
        phone: normalizePhone(String(fd.get('phone') || '')),
        email: String(fd.get('email') || ''),
        website: String(fd.get('website') || ''),
        page: String(fd.get('page') || '/start'),
        hp: String(fd.get('hp') || ''),
      };
    } else {
      raw = ((await req.json()) || {}) as Record<string, unknown>;
    }
  } catch {
    return Response.json({ ok: false, error: 'Invalid request body' }, { status: 400 });
  }

  // Honeypot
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

    const ua = (req.headers.get('user-agent') || '').slice(0, 400);
    const [meta, sheet] = await Promise.allSettled([
      sendLeadToMeta(b, ip, ua),
      forwardToSheet('lead', { ...b, ip, userAgent: ua }),
      websiteLead({
        name: b.name,
        phone: b.phone,
        email: b.email,
        website: b.storeLink,
        source: b.fbclid || /^(fb|ig|meta|facebook|instagram)/i.test(b.utm_source || '') ? 'Meta ads' : 'Website',
        campaign: b.utm_campaign,
        needs: [b.business, b.product].filter(Boolean).join(', '),
        note: [b.sales && `Sales: ${b.sales}`, b.timeline && `Start: ${b.timeline}`, b.storeLink && `Store: ${b.storeLink}`, b.pageUrl].filter(Boolean).join('. '),
      }),
    ]);
    return Response.json({
      ok: true,
      meta: meta.status === 'fulfilled' && meta.value,
      sheet: sheet.status === 'fulfilled' && sheet.value.ok,
    });
  }

  // v4 LeadForm branch
  if (typeof raw.phone === 'string') {
    raw.phone = normalizePhone(raw.phone);
  }

  // Drop silently if submitted faster than 3s (bot trap)
  if (typeof raw.elapsedMs === 'number' && raw.elapsedMs < 3000) {
    return Response.json({ ok: true });
  }

  const parsed = v4LeadSchema.safeParse(raw);
  if (!parsed.success) {
    const errMsg = parsed.error.errors.map((e) => e.message).join(', ');
    return Response.json({ ok: false, error: errMsg }, { status: 400 });
  }

  const ua = (req.headers.get('user-agent') || '').slice(0, 400);
  const eventId = parsed.data.eventId || `lead_${Date.now()}`;

  const p = parsed.data;
  const [sheetResult, , inPortal] = await Promise.all([
    forwardToSheet('lead', {
      ...parsed.data,
      eventId,
      timestamp: new Date().toISOString(),
      ip,
      userAgent: ua,
    }),
    sendLeadToMeta(
      {
        leadId: eventId,
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email,
        pageUrl: `https://www.adspeek.in${parsed.data.page}`,
      },
      ip,
      ua
    ),
    websiteLead({
      name: p.name,
      phone: p.phone,
      email: p.email,
      website: p.website,
      source: p.fbclid || /^(fb|ig|meta|facebook|instagram)/i.test(p.utm_source) ? 'Meta ads' : p.gclid ? 'Google search' : 'Website',
      campaign: p.utm_campaign,
      needs: p.services.join(', '),
      note: [p.goal, `Start: ${p.when}`, p.website && `Site: ${p.website}`, p.note, `Page: ${p.page}`].filter(Boolean).join('. '),
    }),
  ]);

  if (!sheetResult.ok && !inPortal) {
    return Response.json(
      { ok: false, error: sheetResult.error || 'Could not save your request.' },
      { status: 502 }
    );
  }

  if (isFormPost) {
    return new Response(
      '<!doctype html><html><body style="font-family:sans-serif;padding:40px;text-align:center"><h1>Got it!</h1><p>We will WhatsApp you within 1 working day.</p><a href="/">Back to home</a></body></html>',
      { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }

  return Response.json({ ok: true, eventId });
}
