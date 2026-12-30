'use client';

import { useState } from 'react';
import Link from 'next/link';
import { newId } from '@/lib/crm2/client';
import { BASE } from '@/lib/crm2/env';
import { SOURCES } from '../constants';
import { Drawer, ErrorBanner, Select, formatMoney, localDay, useSave } from '../ui';

interface Pay { key: string; amount: string; on: string; method: 'UPI' | 'Bank transfer' | 'Card' | 'Cash' | 'Other'; invoice: string }
const WORK = { Closed: 'Finished', Support: 'Live, in free support', Build: 'Still running' } as const;
const SERVICES = ['Shopify store', 'Website', 'Web & mobile apps', 'Meta Ads', 'Automations'] as const;

/** Work from before the portal, finished or still running, paid or not. With `client`, it is added to that client. */
export function OlderClientDrawer({ open, onClose, onDone, client }: { open: boolean; onClose: () => void; onDone: () => void; client?: { id: string; business: string } }) {
  return open ? <Inner onClose={onClose} onDone={onDone} client={client} /> : null;
}

function Inner({ onClose, onDone, client }: { onClose: () => void; onDone: () => void; client?: { id: string; business: string } }) {
  const { run, saving, error, clearError } = useSave();
  const [c, setC] = useState({ business: '', person: '', email: '', phone: '', city: '', source: 'Someone told us' });
  const [w, setW] = useState({ work: 'Shopify store', service: 'Shopify store' as string, stage: 'Closed' as keyof typeof WORK, started_on: '', finished_on: '', price: '', rest_on: '' });
  const [all, setAll] = useState(true);
  const row = (): Pay => ({ key: newId(), amount: '', on: '', method: 'UPI', invoice: '' });
  const [pays, setPays] = useState<Pay[]>([row()]);
  const [sure, setSure] = useState(false);
  const [done, setDone] = useState<any>(null);

  const price = Number(w.price) || 0;
  // "Everything is paid" with one row: the row takes the full price.
  const rows = all && pays.length === 1 ? [{ ...pays[0], amount: w.price }] : pays.filter((p) => p.amount);
  const got = rows.reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const wrong = !client && (!c.business.trim() || !c.person.trim()) ? 'write the business and the person' : !w.work.trim() ? 'write the work' : !price ? 'write the full price' : rows.some((p) => !p.on) ? 'choose the date of each payment' : got > price ? 'the payments are more than the price' : all && got !== price ? `the payments are ${formatMoney(price - got)} less than the price` : '';
  const setP = (k: string, x: Partial<Pay>) => setPays((l) => l.map((p) => (p.key === k ? { ...p, ...x } : p)));

  async function save(e: React.FormEvent) {
    e.preventDefault(); if (wrong) return;
    const r = await run('client.oldWork', {
      ...(client ? { client_id: client.id } : { client: { business: c.business.trim(), person: c.person.trim(), email: c.email.trim() || null, phone: c.phone.trim() || null, city: c.city.trim() || null, source: c.source as any, since: w.started_on || w.finished_on || null, sure } }),
      work: w.work.trim(), service: (w.service || null) as any, stage: w.stage, started_on: w.started_on || null, finished_on: w.stage === 'Build' ? null : w.finished_on || null, price, rest_on: got < price ? w.rest_on || null : null,
      payments: rows.map((p) => ({ amount: Number(p.amount), on: p.on, method: p.method, invoice: p.invoice.trim() || null })),
    });
    if (r.ok) { setDone(r.data); onDone(); }
  }

  if (done) return (
    <Drawer open onClose={onClose} title="Saved" footer={<><button type="button" className="btn" onClick={onClose}>Close</button><Link className="btn bk" href={`${BASE}/clients/${done.client_id}/`} onClick={onClose}>Open the client</Link></>}>
      <p>The client, the work and {rows.length === 1 ? 'the payment' : `${rows.length} payments`} are saved.</p>
      <div className="card">
        <div className="li"><span className="grow mu">Price</span><span className="n">{formatMoney(price)}</span></div>
        <div className="li"><span className="grow mu">Paid</span><span className="n">{formatMoney(got)}</span></div>
        <div className="li"><span className="grow mu">Still to collect</span><strong className="n">{formatMoney(Number(done.left))}</strong></div>
      </div>
      <p className="mu sm">The money counts in the month it was paid. No email was sent to the client.</p>
    </Drawer>
  );
  return (
    <Drawer open onClose={onClose} title={client ? `Add earlier work for ${client.business}` : 'Add an older client'} subtitle="Nothing is sent to the client"
      footer={<><span className="mu sm grow" role="status">{wrong ? `To save, ${wrong}` : got < price ? `${formatMoney(price - got)} is still to collect` : 'Everything is paid'}</span><button type="submit" form="c2-old" className="btn bk" disabled={saving || !!wrong}>{saving ? 'Saving...' : 'Save'}</button></>}>
      <ErrorBanner error={error} onDismiss={clearError} />
      {error?.code === 'ALREADY_THERE' ? <label className="fx sm" style={{ gap: 8 }}><input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} /><span>It is a different client. Save it anyway</span></label> : null}
      <form id="c2-old" onSubmit={save} className="col" style={{ gap: 14 }}>
        {!client ? (
          <section className="col" style={{ gap: 10 }}>
            <h2>Client</h2>
            <div className="g2">
              <div className="fld"><label htmlFor="oc-biz">Business name</label><input id="oc-biz" className="inp" value={c.business} onChange={(e) => setC({ ...c, business: e.target.value })} /></div>
              <div className="fld"><label htmlFor="oc-per">Contact person</label><input id="oc-per" className="inp" value={c.person} onChange={(e) => setC({ ...c, person: e.target.value })} /></div>
              <div className="fld"><label htmlFor="oc-em">Email</label><input id="oc-em" type="email" className="inp" value={c.email} onChange={(e) => setC({ ...c, email: e.target.value })} /></div>
              <div className="fld"><label htmlFor="oc-ph">Phone</label><input id="oc-ph" type="tel" className="inp" value={c.phone} onChange={(e) => setC({ ...c, phone: e.target.value })} /></div>
              <div className="fld"><label htmlFor="oc-city">City</label><input id="oc-city" className="inp" value={c.city} onChange={(e) => setC({ ...c, city: e.target.value })} /></div>
              <div className="fld"><label htmlFor="oc-src">How they found us</label><Select id="oc-src" value={c.source} onChange={(e) => setC({ ...c, source: e.target.value })}>{SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}</Select></div>
            </div>
          </section>
        ) : null}
        <section className="col" style={{ gap: 10 }}>
          <h2>Work</h2>
          <div className="g2">
            <div className="fld"><label htmlFor="oc-svc">Service</label><Select id="oc-svc" value={w.service} onChange={(e) => setW({ ...w, service: e.target.value, work: !w.work || w.work === w.service ? e.target.value : w.work })}>{SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}<option value="">Something else</option></Select></div>
            <div className="fld"><label htmlFor="oc-wn">What you made</label><input id="oc-wn" className="inp" value={w.work} onChange={(e) => setW({ ...w, work: e.target.value })} /></div>
          </div>
          <div className="fx" style={{ gap: 6 }} role="group" aria-label="Where the work is">{(Object.keys(WORK) as (keyof typeof WORK)[]).map((k) => <button key={k} type="button" className={`tab brd${w.stage === k ? ' on' : ''}`} aria-pressed={w.stage === k} onClick={() => setW({ ...w, stage: k })}>{WORK[k]}</button>)}</div>
          <div className="g2">
            <div className="fld"><label htmlFor="oc-so">Started on</label><input id="oc-so" type="date" max={localDay()} className="inp" value={w.started_on} onChange={(e) => setW({ ...w, started_on: e.target.value })} /></div>
            {w.stage !== 'Build' ? <div className="fld"><label htmlFor="oc-fo">{w.stage === 'Closed' ? 'Finished on' : 'Went live on'}</label><input id="oc-fo" type="date" max={localDay()} className="inp" value={w.finished_on} onChange={(e) => setW({ ...w, finished_on: e.target.value })} /></div> : null}
          </div>
        </section>
        <section className="col" style={{ gap: 10 }}>
          <h2>Money</h2>
          <div className="fld"><label htmlFor="oc-wa">Full price in rupees</label><input id="oc-wa" className="inp n" inputMode="numeric" value={w.price} onChange={(e) => setW({ ...w, price: e.target.value.replace(/\D/g, '') })} /></div>
          <label className="fx" style={{ gap: 8 }}><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /><strong>Everything is paid</strong></label>
          {pays.map((p, i) => (
            <div key={p.key} className="card col" style={{ gap: 8, padding: 12 }}>
              <div className="fx sb nw"><strong className="sm">{pays.length === 1 && all ? 'Payment' : `Payment ${i + 1}`}</strong>{pays.length > 1 || !all ? <button type="button" className="btn ic" aria-label={`Remove payment ${i + 1}`} onClick={() => setPays((l) => l.filter((x) => x.key !== p.key))}>×</button> : null}</div>
              <div className="g2">
                <div className="fld"><label htmlFor={`oc-a${i}`}>Amount</label><input id={`oc-a${i}`} className="inp n" inputMode="numeric" disabled={all && pays.length === 1} value={all && pays.length === 1 ? w.price : p.amount} onChange={(e) => setP(p.key, { amount: e.target.value.replace(/\D/g, '') })} /></div>
                <div className="fld"><label htmlFor={`oc-d${i}`}>Paid on</label><input id={`oc-d${i}`} type="date" max={localDay()} className="inp" value={p.on} onChange={(e) => setP(p.key, { on: e.target.value })} /></div>
                <div className="fld"><label>How</label><Select aria-label={`Payment ${i + 1}, how`} value={p.method} onChange={(e) => setP(p.key, { method: e.target.value as Pay['method'] })}>{['UPI', 'Bank transfer', 'Card', 'Cash', 'Other'].map((m) => <option key={m} value={m}>{m}</option>)}</Select></div>
                <div className="fld"><label htmlFor={`oc-i${i}`}>Old invoice number, if any</label><input id={`oc-i${i}`} className="inp" value={p.invoice} onChange={(e) => setP(p.key, { invoice: e.target.value })} /></div>
              </div>
            </div>
          ))}
          <div><button type="button" className="btn" onClick={() => setPays((l) => [...l, row()])}>+ Paid in more parts</button></div>
          {!all && got < price ? <div className="fld"><label htmlFor="oc-rest">The rest is due on</label><input id="oc-rest" type="date" className="inp" value={w.rest_on} onChange={(e) => setW({ ...w, rest_on: e.target.value })} /></div> : null}
        </section>
      </form>
    </Drawer>
  );
}
