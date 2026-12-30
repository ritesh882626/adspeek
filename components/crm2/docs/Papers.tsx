'use client';

import type { ReactNode } from 'react';
import { formatMoney } from '../ui';

/** The four papers in one style: quotation, proposal, agreement, invoice. Styles are in portal.css under "papers". */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function longDay(v?: string | null) {
  if (!v) return '';
  const s = String(v).length > 10 ? new Date(new Date(v).getTime() + 330 * 60000).toISOString() : String(v);
  const [y, m, d] = s.slice(0, 10).split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
const clock = (v: string) => new Date(new Date(v).getTime() + 330 * 60000).toISOString().slice(11, 16) + ' IST';
const share = (n: unknown) => `${Number(n)}%`;
const many = (n: unknown, one: string) => `${n} ${one}${Number(n) === 1 ? '' : 's'}`;

function Sheet({ children, foot }: { children: ReactNode; foot?: ReactNode }) {
  return <section className="sheet"><div className="sheet-in">{children}</div>{foot ? <footer className="sheet-ft">{foot}</footer> : null}</section>;
}
function Name({ label, no, small }: { label: string; no: string; small?: boolean }) {
  return (
    <header className={small ? 'pp-head sm' : 'pp-head'}>
      <p className="pp-name">adspeek</p>
      <div className="pp-no">{small ? <h2>{label}</h2> : <h1>{label}</h1>}<span>{no}</span></div>
    </header>
  );
}
function Party({ us, to, children }: { us: any; to: any; children?: ReactNode }) {
  return (
    <div className="pp-who">
      <div><h2>From</h2><p>adspeek</p><p>{us.address}</p>{us.phone ? <p>{us.phone}</p> : null}<p>{us.email}</p>{us.gst_number ? <p>GST {us.gst_number}</p> : null}</div>
      <div><h2>To</h2>{to.person ? <p>{to.person}</p> : null}{to.business && to.business !== to.person ? <p>{to.business}</p> : null}{to.address ? <p>{to.address}</p> : null}{to.email ? <p>{to.email}</p> : null}{to.gstin ? <p>GST {to.gstin}</p> : null}</div>
      <div>{children}</div>
    </div>
  );
}
const Fact = ({ k, children }: { k: string; children: ReactNode }) => <><h2>{k}</h2><p className="pp-fact">{children}</p></>;
const Sum = ({ k, v, big }: { k: string; v: ReactNode; big?: boolean }) => <div className={big ? 'big' : undefined}><span>{k}</span><span>{v}</span></div>;

function Items({ d, detail }: { d: any; detail?: boolean }) {
  return (
    <table className="pp-items">
      <thead><tr><th scope="col">{d.title}</th><th scope="col">Qty</th><th scope="col">Amount</th></tr></thead>
      <tbody>
        {d.items.map((i: any, n: number) => (
          <tr key={n}><td>{i.name}{i.billing !== 'One-time' ? <em> {i.billing === 'Monthly' ? 'each month' : 'setup'}</em> : null}{detail && i.detail ? <small>{i.detail}</small> : null}</td><td>{i.qty}</td><td>{formatMoney(i.amount)}</td></tr>
        ))}
      </tbody>
    </table>
  );
}
function Totals({ d }: { d: any }) {
  const cut = Number(d.list_once) - Number(d.once), once = Number(d.total) > 0;
  return (
    <div className="pp-sum">
      {cut > 0 ? <><Sum k="Price" v={formatMoney(d.list_once)} /><Sum k={`Discount (${share(d.discount_pct)})`} v={`-${formatMoney(cut)}`} /></> : null}
      {Number(d.gst) > 0 ? <><Sum k="Before GST" v={formatMoney(d.once)} /><Sum k={`GST (${share(d.gst_pct)})`} v={formatMoney(d.gst)} /></> : null}
      {once ? <Sum big k="Total" v={formatMoney(d.total)} /> : null}
      {Number(d.monthly) > 0 ? <Sum big={!once} k="Each month" v={formatMoney(d.monthly)} /> : null}
    </div>
  );
}
const Parts = ({ parts }: { parts: any[] }) => parts.length ? <div className="pp-parts">{parts.map((p, i) => <div key={i}><span>{p.name} ({share(p.share)})</span><strong>{formatMoney(p.amount)}</strong></div>)}</div> : null;

export function Qr({ pay }: { pay: any }) {
  return <svg className="pp-qr" viewBox={`-2 -2 ${pay.size + 4} ${pay.size + 4}`} role="img" aria-label={`QR code to pay ${formatMoney(pay.amount)} by UPI`} shapeRendering="crispEdges"><rect x="-2" y="-2" width={pay.size + 4} height={pay.size + 4} fill="#fff" /><path d={pay.path} fill="#111" /></svg>;
}
function PayFoot({ pay, terms, soon, when }: { pay: any; terms: string; soon?: string; when?: string }) {
  return (
    <div className={pay ? 'pp-pay' : 'pp-pay no'}>
      {pay ? <Qr pay={pay} /> : null}
      <div><h2>Terms</h2><p>{terms}</p></div>
      {pay ? <div><h2>{soon || 'Scan to pay'}</h2><p className="pp-amt">{formatMoney(pay.amount)}</p><p>{pay.label}{when ? `, ${when}` : ''}</p><p>UPI: {pay.upi}</p></div> : null}
    </div>
  );
}
const REFUND = 'If you cancel, payments are not refunded. If we fail to deliver, you get 100% back.';
const terms = (d: any) => `${many(d.us.rounds, 'design round')} included. Paid apps, themes, domain, Shopify plan and ad budget are extra. We fix our own mistakes free for ${many(d.us.fix_days, 'day')} after launch. ${REFUND}`;
const no = (d: any) => `${d.number}${Number(d.revision) > 1 ? ` v${d.revision}` : ''}`;

export function QuotationPaper({ d }: { d: any }) {
  return (
    <article className="paper">
      <Sheet foot={<PayFoot pay={d.pay} terms={terms(d)} />}>
        <Name label="Quotation N°" no={no(d)} />
        <Party us={d.us} to={d.to}><Fact k="Date">{longDay(d.date)}</Fact><Fact k="Valid until">{longDay(d.valid_until)}</Fact></Party>
        <Items d={d} /><div className="pp-keep"><Totals d={d} /><Parts parts={d.parts} /></div>
      </Sheet>
    </article>
  );
}

const STEPS = [
  ['Start', 'You pay the first part. We open your project page and ask for your logo, products and details.'],
  ['Design', 'We design the main pages. You approve them or ask for changes.'],
  ['Build', 'Work starts after your approval and the payment for this step.'],
  ['Test and launch', 'We test on phone and computer. After the last payment, it goes live.'],
];
export function ProposalPaper({ d }: { d: any }) {
  const who = d.to.business || d.to.person; const deliver = d.doc?.deliver || d.items.map((i: any) => i.name).join(', ') + '.';
  const steps = Number(d.total) > 0 ? [...STEPS, ['After launch', `We fix our own mistakes free for ${many(d.us.fix_days, 'day')}.`]] : [];
  return (
    <article className="paper">
      <Sheet foot={<div className="pp-two"><div><h2>Prepared by</h2><p>{d.us.sign_name}, adspeek</p><p>{d.us.email}</p></div><div><h2>Valid until</h2><p>{longDay(d.valid_until)}</p></div></div>}>
        <Name label="Proposal N°" no={no(d)} />
        <Party us={d.us} to={d.to}><Fact k="Date">{longDay(d.date)}</Fact></Party>
        <p className="pp-cover">{d.title}<br /><span>for {who}</span></p>
      </Sheet>
      <Sheet>
        <Name small label="Your project" no={no(d)} />
        {d.doc?.asked ? <div className="pp-text"><h2>What you asked for</h2><p>{d.doc.asked}</p></div> : null}
        <div className="pp-text"><h2>What we will deliver</h2><p>{deliver}</p></div>
        <div className="pp-text"><h2>About us</h2><p>We are a studio in Gurugram. We build Shopify stores, websites and apps, and run ads on Meta and Google. One team looks after your build and your marketing.</p></div>
        {steps.length ? <><h2 className="pp-h">How it works{d.doc?.days ? <span>{many(d.doc.days, 'working day')} after your content is complete</span> : null}</h2><ol className="pp-steps">{steps.map(([a, b], i) => <li key={a}><strong>{i + 1}</strong><b>{a}</b><span>{b}</span></li>)}</ol></> : null}
      </Sheet>
      <Sheet foot={<PayFoot pay={d.pay} terms={terms(d)} soon="Scan to pay" />}>
        <Name small label="Work and price" no={no(d)} />
        <Items d={d} detail /><div className="pp-keep"><Totals d={d} /><Parts parts={d.parts} /></div>
      </Sheet>
    </article>
  );
}

export function AgreementPaper({ a, signed }: { a: any; signed?: any }) {
  const total = Number(a.total) > 0;
  return (
    <article className="paper">
      <Sheet>
        <Name label="Agreement N°" no={a.number} />
        <Party us={a.us} to={a.to}><Fact k="Date">{longDay(a.date)}</Fact><Fact k={a.kind}>{a.quote}</Fact></Party>
        <div className="pp-lines">
          <div><b>Work</b><span>{a.title}: {a.work.join(', ')}</span></div>
          {total ? <div><b>Price</b><span>{formatMoney(a.total)}{Number(a.gst_pct) > 0 ? `, GST ${share(a.gst_pct)} included` : ''}</span></div> : null}
          {Number(a.monthly) > 0 ? <div><b>Each month</b><span>{formatMoney(a.monthly)}{Number(a.gst_pct) > 0 ? ` plus GST ${share(a.gst_pct)}` : ''}</span></div> : null}
          {a.days ? <div><b>Time</b><span>{many(a.days, 'working day')} from the day your content is complete</span></div> : null}
          <div><b>Design rounds</b><span>{a.rounds} included</span></div>
          <div><b>Approver</b><span>{a.to.person || a.to.business}</span></div>
        </div>
        <Parts parts={a.parts} />
      </Sheet>
      <Sheet>
        <Name small label="Terms" no={a.number} />
        <ol className="pp-clauses">{a.clauses.map(([t, b]: [string, string], i: number) => <li key={i}><b>{i + 1}. {t}</b><span>{b}</span></li>)}</ol>
        <div className="pp-sign">
          <div><h2>For {a.to.business || a.to.person}</h2>{signed ? <><p className="pp-hand">{signed.name}</p><p>{signed.name}, {signed.email}</p><p>Signed online on {longDay(signed.at)}, {clock(signed.at)}</p></> : <><p className="pp-hand empty">Not signed yet</p><p>{a.to.person}</p></>}</div>
          <div><h2>For adspeek</h2><p className="pp-hand">{a.us.sign_name}</p><p>{a.us.sign_name}, {a.us.email}</p><p>Offered on {longDay(a.date)}</p></div>
        </div>
        {signed ? <p className="pp-print">Record {signed.fingerprint}</p> : null}
      </Sheet>
    </article>
  );
}

export function InvoicePaper({ d }: { d: any }) {
  const left = Number(d.price) - Number(d.paid);
  return (
    <article className="paper">
      <Sheet foot={<PayFoot pay={d.pay} soon="Next payment" when={d.next?.due_on ? `due ${longDay(d.next.due_on)}` : 'when this step starts'} terms={`Thank you. We have received this payment. ${REFUND} Questions? Write to ${d.us.email}.`} />}>
        <Name label="Invoice N°" no={d.number} />
        <Party us={d.us} to={d.to}><Fact k="Paid on">{longDay(d.paid_on)}</Fact><Fact k="Paid by">{d.method}{d.reference ? <><br />{d.reference}</> : null}</Fact>{d.quote ? <Fact k="Quotation">{d.quote}</Fact> : null}</Party>
        <table className="pp-items two">
          <thead><tr><th scope="col">{d.work || 'Payment'}</th><th scope="col">Amount</th></tr></thead>
          <tbody>{d.lines.map((l: any, i: number) => <tr key={i}><td>{l.name}{l.share ? ` (${share(l.share)})` : ''}</td><td>{formatMoney(l.amount)}</td></tr>)}{Number(d.advance) > 0 ? <tr><td>Kept as advance</td><td>{formatMoney(d.advance)}</td></tr> : null}</tbody>
        </table>
        <div className="pp-sum pp-keep">
          <Sum big k="Total paid" v={formatMoney(d.amount)} />
          {Number(d.price) > 0 ? <><Sum k="Project price" v={formatMoney(d.price)} /><Sum k="Paid so far" v={formatMoney(d.paid)} /><Sum k="Balance left" v={formatMoney(Math.max(0, left))} /></> : null}
        </div>
      </Sheet>
    </article>
  );
}

/** Opens the browser's print box. "Save as PDF" is one of the printers there. */
export function printPaper(name: string) {
  const old = document.title; document.title = `AdsPeek ${name}`.replace(/[^\w .-]/g, ' ');
  window.print(); setTimeout(() => { document.title = old; }, 1000);
}
export const SaveButton = ({ name, main }: { name: string; main?: boolean }) => <button type="button" className={main ? 'btn bk' : 'btn'} onClick={() => printPaper(name)}>Print or save as PDF</button>;
