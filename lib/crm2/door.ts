import crypto from 'node:crypto';
import { asNobody, linkHash } from './session';

export interface DoorLead { name?: string; email?: string; phone?: string; company?: string; website?: string; city?: string; country?: string; source?: string; campaign?: string; needs?: string; budget?: string; note?: string }
const F = ['name', 'email', 'phone', 'company', 'website', 'city', 'country', 'source', 'campaign', 'needs', 'budget', 'note'] as const;
/** Keeps only the known boxes, as short text. */
export const cleanLead = (b: any): DoorLead => Object.fromEntries(F.map((k) => [k, typeof b?.[k] === 'string' || typeof b?.[k] === 'number' ? String(b[k]).trim().slice(0, k === 'note' ? 2000 : 200) : '']).filter(([, v]) => v));
export const doorLead = async (d: DoorLead) => (await asNobody((q) => q<{ r: any }>('select crm.door_lead($1::text::jsonb) r', [JSON.stringify(cleanLead(d))])))[0].r as { id: string; again: boolean };
export async function doorKeyOk(key: string) {
  if (!key || key.length < 24 || key.length > 200) return false;
  const v = (await asNobody((q) => q<{ v: string | null }>("select crm.setting_text('lead_key_hash') as v", [])))[0]?.v;
  const h = (s: string) => crypto.createHash('sha256').update(s).digest();
  return !!v && crypto.timingSafeEqual(h(v), h(linkHash(key)));
}
/** The website forms use this. A problem here never stops the visitor's form: it is written to the log and the form goes on. */
export async function websiteLead(d: DoorLead): Promise<boolean> {
  try { if (process.env.CRM2_ENABLED !== 'true') return false; await Promise.race([doorLead(d), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 5000))]); return true; } catch (e) { console.error('portal lead not saved', e instanceof Error ? e.message : ''); return false; }
}
