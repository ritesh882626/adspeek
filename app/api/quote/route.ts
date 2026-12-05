import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { buildLines, getGstRates, Selection } from '@/lib/quote/pricing';
import { getCatalogue } from '@/lib/quote/catalogue';
import { itemKey, validatePriceAdjustments } from '@/lib/quote/adjust';
import { verifySessionToken, COOKIE_NAME } from '@/lib/quote/auth';
import { LEAD_SOURCES } from '@/lib/quote/types';

export const maxDuration = 60;

const submissionSchema = z.object({
  selection: z.object({
    cart: z.record(z.boolean()).default({}),
    plan: z.enum(['launch', 'growth', 'scale']).nullable().optional(),
    design: z.enum(['theme', 'premium', 'custom']).nullable().optional(),
    batches: z.number().default(1),
    collections: z.number().default(1),
    tools: z.record(z.boolean()).default({}),
    installs: z.number().default(0),
    sx: z.record(z.boolean()).default({}),
    startPoint: z.enum(['new', 'redesign', 'migrate']).default('new'),
    enterprise: z.boolean().default(false),
    goal: z.string().default('leads'),
    tier: z.enum(['starter', 'growth', 'scale']).default('starter'),
    creative: z.enum(['none', 'lite', 'standard', 'pro']).default('none'),
    bundles: z.record(z.boolean()).default({}),
    autos: z.record(z.boolean()).default({}),
    monitor: z.boolean().default(false),
    web: z.string().nullable().optional(),
    extraPages: z.number().default(0),
    webAdd: z
      .object({
        tracking: z.boolean().optional(),
        maint: z.boolean().optional(),
      })
      .default({}),
    appType: z.string().default('mvp'),
    appTier: z.enum(['essential', 'standard', 'advanced']).default('standard'),
    support: z.boolean().default(false),
    addons: z.record(z.number()).optional().default({}),
    gst: z.union([z.string(), z.number()]).optional(),
    currency: z.enum(['INR', 'USD', 'EUR']).default('INR'),
    discount: z.number().min(0).max(100).default(0),
    note: z.string().default(''),
  }),
  priceOverrides: z.record(z.number().min(0)).optional().default({}),
  client: z
    .object({
      name: z.string().min(2, 'Name must be at least 2 characters'),
      business: z.string().optional().default(''),
      email: z.string().email('Valid email is required'),
      whatsapp: z.string().min(5, 'Valid phone / WhatsApp is required'),
      country: z.string().default('India'),
      state: z.string().optional().default(''),
      address: z.string().optional().default(''),
      gstin: z.string().optional().default(''),
      source: z.enum(LEAD_SOURCES).optional(),
      startTiming: z.string().optional().default(''),
      website: z.string().optional().default(''),
      notes: z.string().max(1000, 'Notes must be at most 1000 characters').optional().default(''),
      hp: z.string().optional().default(''), // honeypot
    })
    .superRefine((val, ctx) => {
      if (val.country === 'India' && (!val.state || !val.state.trim())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Please choose your state',
          path: ['state'],
        });
      }
    }),
  mode: z.enum(['customer', 'team']).default('customer'),
});

// Simple rate limiter: max 5 quotes per IP per hour for customer submissions
const clientQuoteRateLimit = new Map<string, { count: number; resetAt: number }>();

function checkQuoteRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = clientQuoteRateLimit.get(ip);
  if (!entry || entry.resetAt < now) {
    clientQuoteRateLimit.set(ip, { count: 1, resetAt: now + 3600 * 1000 });
    return true;
  }
  if (entry.count >= 5) {
    return false;
  }
  entry.count += 1;
  return true;
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  const realIp = req.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return '127.0.0.1';
}

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json().catch(() => null);
    if (!raw) {
      return NextResponse.json({ ok: false, error: 'Invalid JSON request' }, { status: 400 });
    }

    const parseResult = submissionSchema.safeParse(raw);
    if (!parseResult.success) {
      const errorMsg = parseResult.error.errors.map((e) => e.message).join(', ');
      return NextResponse.json({ ok: false, error: errorMsg || 'Validation failed' }, { status: 400 });
    }

    const { selection, client, mode, priceOverrides } = parseResult.data;

    // 1. Bot Trap
    if (client.hp && client.hp.trim().length > 0) {
      // Pretend success
      return NextResponse.json({ ok: true, quoteNo: `DEV-${Date.now().toString().slice(-6)}` });
    }

    // 2. Customer rate limiting
    const ip = getClientIp(req);
    if (mode === 'customer') {
      if (!checkQuoteRateLimit(ip)) {
        return NextResponse.json(
          { ok: false, error: 'Rate limit reached. Please contact us on WhatsApp (+91 87962 79223).' },
          { status: 429 }
        );
      }
    }

    // 3. Discount & price override security verification
    if (mode === 'customer' && (selection.discount > 0 || Object.keys(priceOverrides).length > 0)) {
      return NextResponse.json(
        { ok: false, error: 'Customer quotes cannot change prices or apply discounts.' },
        { status: 400 }
      );
    }

    let createdBy = 'Customer';
    if (mode === 'team') {
      const token = req.cookies.get(COOKIE_NAME)?.value;
      const rep = token ? await verifySessionToken(token) : null;
      if (!rep) {
        return NextResponse.json(
          { ok: false, error: 'Unauthorised: representative session expired' },
          { status: 401 }
        );
      }
      createdBy = rep.name;

      if (selection.discount > 10 && !selection.note.trim()) {
        return NextResponse.json(
          { ok: false, error: 'Discounts above 10% require a reason note.' },
          { status: 400 }
        );
      }
    }

    // 4. Server-side reconstruction of lines from live catalogue (never trust client prices)
    const catalogue = await getCatalogue();
    const allowedGstRates = getGstRates(catalogue);
    const defaultGst = catalogue.settings?.defaultGst ?? 18;
    const gstNum =
      selection.gst !== undefined && selection.gst !== ''
        ? Number(selection.gst)
        : selection.currency === 'INR'
        ? defaultGst
        : 0;
    if (!Number.isFinite(gstNum) || !allowedGstRates.includes(gstNum)) {
      return NextResponse.json(
        { ok: false, error: `Invalid GST rate. Allowed rates: ${allowedGstRates.join(', ')}%` },
        { status: 400 }
      );
    }

    const rawLines = buildLines(selection as Selection, catalogue);
    if (rawLines.length === 0) {
      return NextResponse.json(
        { ok: false, error: 'Cannot create quote: no services selected.' },
        { status: 400 }
      );
    }

    // Apply team price overrides if any, and validate against freeDiscount
    const lines = rawLines.map((l) => {
      if (mode !== 'team' || l.quote) return l;
      const key = itemKey(l.itemId, l.quantity);
      const override = priceOverrides[key];
      return override !== undefined ? { ...l, amount: Math.max(0, Math.round(override)) } : l;
    });

    if (mode === 'team') {
      const freeDisc = catalogue.settings?.freeDiscount ?? 10;
      const adjCheck = validatePriceAdjustments(
        lines.map((l) => ({ list: l.listAmount, price: l.amount, quote: l.quote })),
        selection.note,
        mode,
        freeDisc
      );
      if (!adjCheck.ok) {
        return NextResponse.json(
          { ok: false, error: adjCheck.error || 'Reason note required.' },
          { status: 400 }
        );
      }
    }

    // 5. Build items for Apps Script (with itemId & listAmount)
    const items = lines.map((l) => ({
      itemId: l.itemId,
      service: l.service,
      item: l.item,
      detail: l.quote ? 'Quoted separately after a call' : l.detail,
      billing: l.billing,
      listAmount: l.quote ? 0 : l.listAmount,
      amount: l.quote ? 0 : l.amount,
    }));

    const appsScriptUrl = process.env.APPS_SCRIPT_URL;
    const appsScriptToken = process.env.APPS_SCRIPT_TOKEN;

    if (!appsScriptUrl || !appsScriptToken) {
      if (process.env.NODE_ENV === 'production') {
        console.error('[quote] Apps Script not configured');
        return NextResponse.json(
          { ok: false, error: 'Quotes are temporarily unavailable. Please WhatsApp us at +91 87962 79223.' },
          { status: 503 }
        );
      }
      console.warn('[quote] APPS_SCRIPT_URL or APPS_SCRIPT_TOKEN not set; returning development mock quote');
      const mockQuoteNo = `DEV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      return NextResponse.json({ ok: true, quoteNo: mockQuoteNo });
    }

    const payload = {
      action: 'createQuote',
      token: appsScriptToken,
      client: {
        name: client.name.trim(),
        business: client.business.trim(),
        email: client.email.trim(),
        whatsapp: client.whatsapp.trim(),
        address: client.address ? client.address.trim() : '',
        state: client.country === 'India' ? client.state.trim() : '',
        country: client.country || 'India',
        gstin: client.gstin ? client.gstin.trim() : '',
        source: client.source || (mode === 'team' ? 'Team' : 'Website quote'),
        startTiming: (client.startTiming || '').trim(),
        website: (client.website || '').trim(),
        notes: (client.notes || '').trim(),
      },
      items,
      opts: {
        createdBy,
        currency: selection.currency,
        gst: gstNum,
        discount: Number(selection.discount || 0),
        discountNote: selection.note || '',
      },
    };

    const res = await fetch(appsScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: AbortSignal.timeout(45000), // 45s timeout for Apps Script
    });

    if (!res.ok) {
      console.error('[quote] Apps Script HTTP error', res.status);
      return NextResponse.json(
        {
          ok: false,
          error: 'Failed to create quote with server. Please WhatsApp us at +91 87962 79223.',
        },
        { status: 502 }
      );
    }

    const data = await res.json().catch(() => ({}));
    if (!data.ok) {
      console.error('[quote] Apps Script returned error:', data.error);
      return NextResponse.json(
        {
          ok: false,
          error: data.error || 'Could not generate quote. Please message us on WhatsApp (+91 87962 79223).',
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, quoteNo: data.quoteNo });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[quote] Internal route error:', msg);
    return NextResponse.json(
      {
        ok: false,
        error: 'An unexpected error occurred. Please contact us on WhatsApp at +91 87962 79223.',
      },
      { status: 500 }
    );
  }
}
