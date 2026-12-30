/** Every failure a person can see. `code` decides what the screen does, `text` is ready to show. */
export class CrmError extends Error {
  constructor(public code: string, text: string, public status = 400, public detail?: string) { super(text); }
}
const FIXED: [RegExp, string, string, number][] = [
  [/lost_needs_reason/, 'REASON', 'Write why this person is lost', 400],
  [/people_one_email/, 'ALREADY_THERE', 'Someone with this email is already in the list', 409],
  [/client_users_email/, 'ALREADY_THERE', 'This email already has a login', 409],
  [/row-level security|permission denied/, 'NOT_ALLOWED', 'Your role cannot do this', 403],
  [/invalid input syntax|out of range|violates check/, 'WRONG_INPUT', 'Something in this form looks wrong. Check it and try again', 400],
  [/statement timeout|canceling statement/, 'SLOW', 'This took too long. Nothing was changed. Try again', 503],
  [/tenant or user not found|password authentication|SASL|CERT/i, 'OFFLINE', 'The CRM cannot sign in to its database. The owner must check the database settings', 503],
  [/ECONN|CONNECT_TIMEOUT|terminat|ENOTFOUND|too many clients/i, 'OFFLINE', 'We cannot reach the database now. Nothing was changed. Try again in a minute', 503],
];
const STATUS: Record<string, number> = { NOT_ALLOWED: 403, CHANGED: 409, ALREADY_THERE: 409, MAYBE_TWICE: 409, GONE: 404 };
export function toCrmError(e: any): CrmError {
  if (e instanceof CrmError) return e;
  const m = String(e?.message || e);
  const own = m.match(/^([A-Z][A-Z_]+): ([\s\S]+)$/);
  if (own) { const t = own[2]; return new CrmError(own[1], t[0].toUpperCase() + t.slice(1), STATUS[own[1]] || 400, e?.detail); }
  const all = m + ' ' + (e?.constraint_name || e?.constraint || '') + ' ' + (e?.code || '');
  for (const [r, c, t, s] of FIXED) if (r.test(all)) return new CrmError(c, t, s);
  console.error('crm2', m); // the real reason goes to the server log only
  return new CrmError('BROKEN', 'Something went wrong. Nothing was changed. Try again', 500);
}
