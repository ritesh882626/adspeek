import { after } from 'next/server';
import { toCrmError, CrmError } from './errors';
import { sameSite } from './session';
import { sendWaiting } from './mail';

const head = { 'Cache-Control': 'no-store' };
/** { ok:true, data } or { ok:false, code, text, detail }. The screen shows `text` as it is. */
export async function answer(fn: () => Promise<unknown>) {
  try { return Response.json({ ok: true, data: (await fn()) ?? null }, { headers: head }); } catch (e) { const x = toCrmError(e); return Response.json({ ok: false, code: x.code, text: x.message, detail: x.detail }, { status: x.status, headers: head }); }
}
export async function body(req: Request) {
  if (!sameSite(req)) throw new CrmError('NOT_ALLOWED', 'Open this page again', 403);
  try { return (await req.json()) as Record<string, any>; } catch { throw new CrmError('WRONG_INPUT', 'Something is missing. Try again'); }
}
/** Sends waiting emails after the person already has the answer, so saving stays fast. */
export const mailLater = () => after(() => sendWaiting());
