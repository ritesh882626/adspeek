import crypto from 'node:crypto';
import qrcode from './qr/qrcode.mjs';

/** Server only. Adds the payment QR and the agreement text to what the database knows about a quote or an invoice. */
export interface Pay { upi: string; amount: number; label: string; size: number; path: string }

export function upiLink(id: string, name: string, amount: number, note: string) {
  const p = (s: string) => encodeURIComponent(s);
  return `upi://pay?pa=${id.replace(/[^\w.@-]/g, '')}&pn=${p(name)}&am=${amount.toFixed(2)}&cu=INR&tn=${p(note.replace(/[^\w .-]/g, ''))}`;
}
export function qrPath(text: string) {
  const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) { let w = 1; while (x + w < n && q.isDark(y, x + w)) w++; d += `M${x} ${y}h${w}v1h-${w}z`; x += w - 1; }
  return { size: n, path: d };
}
function pay(us: any, amount: unknown, label: string, note: string): Pay | null {
  const n = Number(amount); if (!us?.upi_id || !(n > 0)) return null;
  return { upi: us.upi_id, amount: n, label, ...qrPath(upiLink(us.upi_id, us.upi_name || 'AdsPeek', n, note)) };
}

export function withPay(d: any) {
  if (!d) return d;
  // After the yes, only a payment that is really open gets a QR code, so nobody pays the same part twice.
  if (d.status === 'Accepted') return { ...d, pay: d.next ? pay(d.us, d.next.amount, d.next.name, d.number) : null };
  const first = d.parts?.[0];
  return { ...d, pay: first ? pay(d.us, first.amount, first.name, d.number) : Number(d.monthly) > 0 ? pay(d.us, d.monthly, 'First month', d.number) : null };
}
export const duePay = (us: any, due: any) => pay(us, Number(due.amount) - Number(due.paid), due.name, due.name);
export function invoiceWithPay(d: any) { return d ? { ...d, pay: d.next ? pay(d.us, d.next.amount, d.next.name, d.quote || d.number) : null } : d; }

const plural = (n: unknown, one: string) => `${n} ${one}${Number(n) === 1 ? '' : 's'}`;
/** The words of the agreement. Change them here; agreements that are already signed keep their own copy. */
export function agreementBody(d: any) {
  const kind = String(d.doc?.kind || 'Quotation').toLowerCase(), rounds = d.us.rounds, fix = d.us.fix_days;
  const clauses: [string, string][] = [
    ['What we do', `We do the work listed in ${kind} ${d.number}. Anything not listed there is extra work and is covered by clause 8.`],
    ['When we start', 'Work starts after this agreement is signed and the first payment is received. The working days start on the day your content is complete.'],
    ['Your content', 'You give us correct text, prices, photos, logos and legal details. You confirm that you own them or may use them, and that your product claims are true.'],
    ['Time and pauses', 'The clock stops while we wait for your content, approval or payment, and the finish date moves by the same time. We tell you the new date.'],
    ['Design rounds', `${plural(rounds, 'design round')} ${Number(rounds) === 1 ? 'is' : 'are'} included. One round is one complete list of changes. Further rounds are quoted first.`],
    ['Approvals', 'Your approver approves the design and the finished work in writing. If there is no reply for 5 working days after two reminders, we may treat the item as approved and continue.'],
    ['Payments', 'You pay as shown in this agreement. We may stop work while a due payment is unpaid. Taxes are added as shown on each invoice.'],
    ['Extra work and upgrades', 'We send an offer with the price and extra days. It becomes part of this agreement when you accept it in writing. Work on it starts after its payment.'],
    ['Costs paid to others', 'Shopify, domains, paid apps, themes, payment provider charges and ad budgets are paid by you directly and are not part of our price.'],
    ['Store and access', 'If we build a store, we build it under our partner account and transfer it to your email. We do not ask for your passwords. You can remove our access at any time after handover.'],
    ['Transfer and launch', 'The work is transferred and made live after all payments, including extra work, are complete. For a store, you then choose the Shopify plan and enter your own bank details.'],
    ['Ownership', 'The finished work becomes yours when all payments are complete. Until then it stays ours. We may reuse general code and methods that are not specific to your brand.'],
    ['Your information', 'We use your information only for this project. We may use trusted tools, including AI tools, to do the work. After handover we delete or return it if you ask in writing.'],
    ['Customer data', 'You are responsible for your customers’ personal data. We look at it only when it is needed to do the work, and keep it private.'],
    ['Confidentiality', 'Each side keeps the other’s business information private during the project and after it ends.'],
    ['Free fixes', `For ${plural(fix, 'day')} after launch we repair faults in our work free. This does not cover new requests, or faults caused by changes made by others.`],
    ['If you go quiet', 'After 14 days without a reply we pause the project. After 45 days we may close it. Restarting can have a fee, which we tell you first, and depends on our schedule.'],
    ['Ending early and refunds', 'Either side may end this agreement in writing. If you cancel, payments already made are not refunded. If we fail to deliver the agreed work, we refund 100% of what you paid for it.'],
    ['Results', 'We work with care and skill. Sales, leads and advertising results depend on many things, so we do not guarantee specific results.'],
    ['After handover', 'You are responsible for prices, stock, taxes, policies, legal claims and renewals.'],
    ['Liability', 'Our total liability is limited to the fees you paid for the work concerned. Neither side is liable for delay caused by events outside its control.'],
    ['Portfolio', 'We may show the finished work in our portfolio, unless you ask us not to in writing.'],
    ['Law', 'Indian law applies. The courts in Gurugram, Haryana have jurisdiction. Both sides first try to settle any dispute by talking.'],
  ];
  return { v: 1, number: `AGR-${d.number}${Number(d.revision) > 1 ? `-${d.revision}` : ''}`, date: d.date, kind: d.doc?.kind || 'Quotation', quote: d.number, title: d.title, to: d.to, us: { address: d.us.address, email: d.us.email, sign_name: d.us.sign_name },
    work: d.items.map((i: any) => (Number(i.qty) > 1 ? `${i.name} × ${i.qty}` : i.name)), total: d.total, gst_pct: d.gst_pct, monthly: d.monthly, days: d.doc?.days ?? null, rounds, parts: d.parts.map((p: any) => ({ name: p.name, share: p.share, amount: p.amount })), clauses };
}
const sorted = (v: any): any => Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v;
export const fingerprint = (body: unknown) => crypto.createHash('sha256').update(JSON.stringify(sorted(body))).digest('hex');
