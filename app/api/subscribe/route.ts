import { z } from 'zod';
import { checkRateLimit, forwardToSheet, getClientIp } from '@/lib/v4/forward';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const subscribeSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  page: z.string().optional().default('/'),
  source: z.string().optional().default('footer'),
  utm_source: z.string().optional().default(''),
  utm_campaign: z.string().optional().default(''),
  hp: z.string().optional().default(''),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    return Response.json(
      { ok: false, error: 'Too many requests. Please try again in a minute.' },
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

  const parsed = subscribeSchema.safeParse(raw);
  if (!parsed.success) {
    const errMsg = parsed.error.errors.map((e) => e.message).join(', ');
    return Response.json({ ok: false, error: errMsg }, { status: 400 });
  }

  const result = await forwardToSheet('newsletter', {
    ...parsed.data,
    timestamp: new Date().toISOString(),
    ip,
  });

  if (!result.ok) {
    return Response.json(
      { ok: false, error: result.error || 'Subscription failed.' },
      { status: 502 }
    );
  }

  return Response.json({ ok: true });
}
