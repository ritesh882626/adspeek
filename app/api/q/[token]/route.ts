import { NextResponse } from 'next/server';
import { verifySameOrigin } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { isCrmEnabled } from '@/lib/crm/env';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  if (!isCrmEnabled()) {
    return new NextResponse('Not Found', { status: 404 });
  }
  const { token } = await params;
  try {
    const result = await getCrmData().getQuoteByLink(token);
    const { internalNotes: _internalNotes, discountNote: _discountNote, ...safeQuote } = result.quote;
    return NextResponse.json({ ok: true, ...result, quote: safeQuote });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Invalid link' },
      { status: 404 }
    );
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  if (!isCrmEnabled()) {
    return new NextResponse('Not Found', { status: 404 });
  }
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: 'Invalid origin' }, { status: 403 });
  }
  const { token } = await params;
  try {
    const body = (await req.json()) as { name?: string; email?: string; agreed?: boolean };
    const res = await getCrmData().acceptQuoteByLink(token, {
      name: String(body.name || ''),
      email: String(body.email || ''),
      agreed: Boolean(body.agreed),
    });
    return NextResponse.json({ ok: true, ...res });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Could not accept quote' },
      { status: 400 }
    );
  }
}
