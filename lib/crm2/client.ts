'use client';
import type { ActionInput, ActionName } from './actions';

export interface Failure { ok: false; code: string; text: string; detail?: string }
export type Answer<T = any> = { ok: true; data: T } | Failure;
const OFFLINE: Failure = { ok: false, code: 'NO_INTERNET', text: 'No internet. Nothing is lost. Try again when it is back' };

async function send<T>(url: string, init?: RequestInit): Promise<Answer<T>> {
  try { const r = await fetch(url, { ...init, credentials: 'same-origin', cache: 'no-store' }); return (await r.json()) as Answer<T>; } catch { return OFFLINE; }
}
const post = <T>(url: string, b: unknown) => send<T>(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
export const newId = () => crypto.randomUUID();

/** Make `id` once when the form opens (newId()) and use the same one for every retry of that form. */
export const act = <N extends ActionName>(action: N, input: ActionInput<N>, id = newId()) => post<any>('/api/crm2/do/', { action, input, id });
export const get = <T = any>(name: string, params: Record<string, string | number | undefined | null> = {}) => {
  const u = new URLSearchParams({ name }); for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') u.set(k, String(v));
  return send<T>('/api/crm2/get/?' + u);
};
export const portalAct = (action: 'design' | 'work' | 'sent' | 'ask' | 'answer' | 'paid', input: unknown, id = newId()) => post<any>('/api/client2/do/', { action, input, id });
export const quoteAct = (action: 'accept' | 'change' | 'proposal' | 'sign', token: string, input: unknown) => post<any>('/api/q2/', { action, token, input });
export const askCode = (email: string) => post<{ text: string }>('/api/client2/code/', { email });
export const enterCode = (email: string, code: string) => post<null>('/api/client2/login/', { email, code });
export const signOut = (who: 'team' | 'client') => post<null>(who === 'team' ? '/api/crm2/auth/logout/' : '/api/client2/logout/', {});
export const localSignIn = (email: string) => post<null>('/api/crm2/local/', { email });
