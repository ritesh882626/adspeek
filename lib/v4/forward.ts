export type SheetSubmissionType = 'lead' | 'contact' | 'newsletter';

const RATE_MAP = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 5;

export function getClientIp(req: Request): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return req.headers.get('x-real-ip') || req.headers.get('cf-connecting-ip') || 'unknown';
}

export function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const prev = (RATE_MAP.get(ip) || []).filter((ts) => now - ts < WINDOW_MS);
  if (prev.length >= MAX_REQUESTS) {
    RATE_MAP.set(ip, prev);
    return false;
  }
  prev.push(now);
  RATE_MAP.set(ip, prev);
  return true;
}

export function normalizePhone(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  // Explicit international format starting with + (e.g. +14155551234, +971501234567)
  if (trimmed.startsWith('+') && !trimmed.startsWith('+91')) {
    const digits = trimmed.replace(/\D/g, '');
    return `+${digits}`;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]/.test(digits.slice(2))) {
    return `+${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('0') && /^[6-9]/.test(digits.slice(1))) {
    return `+91${digits.slice(1)}`;
  }
  if (trimmed.startsWith('+')) return `+${digits}`;
  return trimmed;
}

export function isValidPhone(normalized: string): boolean {
  if (/^\+91[6-9]\d{9}$/.test(normalized)) return true;
  return /^\+[1-9]\d{7,14}$/.test(normalized);
}

export async function forwardToSheet(
  type: SheetSubmissionType,
  payload: Record<string, unknown>
): Promise<{ ok: boolean; error?: string }> {
  const url = process.env.LEAD_WEBHOOK_URL || process.env.LEAD_SHEET_URL || '';
  const token = process.env.LEAD_WEBHOOK_TOKEN || '';

  if (!url) {
    if (process.env.NODE_ENV !== 'production') {
      console.info(`[v4/forward] (${type}) LEAD_WEBHOOK_URL not set; dev-ok:`, payload);
      return { ok: true };
    }
    return { ok: false, error: 'LEAD_WEBHOOK_URL not configured' };
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token,
        type,
        ...payload,
      }),
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
    });

    const text = await res.text();
    let json: { ok?: boolean; error?: string } | null = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }

    if (!res.ok) {
      return { ok: false, error: json?.error || `HTTP ${res.status}` };
    }
    if (!json || json.ok !== true) {
      return { ok: false, error: json?.error || 'Apps Script rejected request' };
    }
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[v4/forward] (${type}) error:`, msg);
    return { ok: false, error: msg };
  }
}
