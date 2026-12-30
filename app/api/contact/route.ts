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

const contactSchema = z.object({
  topic: z.string().min(1, 'Pick a topic'),
  name: z.string().trim().min(2, 'Name is required'),
  phone: z
    .string()
    .trim()
    .refine(isValidPhone, 'Valid phone / WhatsApp number is required'),
  email: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Invalid email'),
  message: z.string().trim().min(3, 'Message is required').max(1500),
  page: z.string().optional().default('/contact'),
  utm_source: z.string().optional().default(''),
  utm_medium: z.string().optional().default(''),
  utm_campaign: z.string().optional().default(''),
  referrer: z.string().optional().default(''),
  device: z.string().optional().default(''),
  hp: z.string().optional().default(''),
  elapsedMs: z.number().optional(),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    return Response.json(
      { ok: false, error: 'Too many requests. Please wait a minute and try again.' },
      { status: 429 }
    );
  }

  let raw: Record<string, unknown> = {};
  try {
    raw = ((await req.json()) || {}) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: 'Invalid request body' }, { status: 400 });
  }

  if (typeof raw.hp === 'string' && raw.hp.trim()) {
    return Response.json({ ok: true });
  }
  if (typeof raw.elapsedMs === 'number' && raw.elapsedMs < 3000) {
    return Response.json({ ok: true });
  }
  if (typeof raw.phone === 'string') {
    raw.phone = normalizePhone(raw.phone);
  }

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    const errMsg = parsed.error.errors.map((e) => e.message).join(', ');
    return Response.json({ ok: false, error: errMsg }, { status: 400 });
  }

  const p = parsed.data;
  const [result, inPortal] = await Promise.all([
    forwardToSheet('contact', { ...p, timestamp: new Date().toISOString(), ip }),
    websiteLead({ name: p.name, phone: p.phone, email: p.email, source: 'Website', campaign: p.utm_campaign, needs: p.topic, note: p.message }),
  ]);

  if (!result.ok && !inPortal) {
    return Response.json(
      { ok: false, error: result.error || 'Could not send message.' },
      { status: 502 }
    );
  }

  return Response.json({ ok: true });
}
