import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifySessionToken, COOKIE_NAME } from '@/lib/quote/auth';

const workspaceReqSchema = z.object({
  action: z.enum(['options', 'leads', 'quotes']),
});

export async function POST(req: NextRequest) {
  const sessionCookie = req.cookies.get(COOKIE_NAME)?.value;
  const rep = sessionCookie ? await verifySessionToken(sessionCookie) : null;
  if (!rep) {
    return NextResponse.json({ ok: false, error: 'Unauthorised' }, { status: 401 });
  }

  const raw = await req.json().catch(() => null);
  const parsed = workspaceReqSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'Invalid action. Allowed: options, leads, quotes.' },
      { status: 400 }
    );
  }

  const { action } = parsed.data;
  const appsScriptUrl = process.env.APPS_SCRIPT_URL;
  const appsScriptToken = process.env.APPS_SCRIPT_TOKEN;

  if (!appsScriptUrl || !appsScriptToken) {
    if (action === 'options') {
      return NextResponse.json({
        ok: true,
        plans: [
          {
            name: '50 / 50',
            payments: [
              { payment: 'Advance', share: 50, amount: 0, when: 'Before work starts', waits: 'Yes' },
              { payment: 'On delivery', share: 50, amount: 0, when: 'Before launch', waits: 'Yes' },
            ],
          },
          {
            name: 'Full advance',
            payments: [
              { payment: 'Full advance', share: 100, amount: 0, when: 'Before work starts', waits: 'Yes' },
            ],
          },
        ],
        normalPlan: '50 / 50',
        when: ['Before work starts', 'After design sign-off', 'Before launch', '30 days after launch'],
        timelines: [
          { service: 'shopify', days: 21 },
          { service: 'marketing', days: 7 },
          { service: 'automation', days: 10 },
          { service: 'website', days: 14 },
          { service: 'app', days: 45 },
        ],
        reasonAbove: 10,
        largestDiscount: 50,
        validity: 14,
      });
    }
    if (action === 'leads') {
      return NextResponse.json({ ok: true, leads: [] });
    }
    return NextResponse.json({ ok: true, open: [], projects: [] });
  }

  try {
    const res = await fetch(appsScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ token: appsScriptToken, action }),
      redirect: 'follow',
      signal: AbortSignal.timeout(20000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: `Workspace error (HTTP ${res.status})` },
        { status: 502 }
      );
    }

    const data = await res.json().catch(() => ({ ok: false, error: 'Invalid response' }));
    if (!data.ok) {
      return NextResponse.json(
        { ok: false, error: data.error || 'Workspace request failed' },
        { status: 400 }
      );
    }

    return NextResponse.json(data);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: msg }, { status: 502 });
  }
}
