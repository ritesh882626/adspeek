'use client';

import { useMemo, useState } from 'react';
import { SearchBox, formatMoney } from '../ui';
import type { QuoteLine } from './LineEditor';

const ORDER = ['Shopify store', 'Website', 'Web & mobile apps', 'Meta Ads', 'Google Ads', 'Automations'];
const place = (s: string) => { const i = ORDER.indexOf(s); return i < 0 ? 99 : i; };
const base = (n: string) => n.replace(/ · monitoring$/i, '');
/** Inside "Leads", "Starter · Leads" is shown as "Starter". */
const short = (p: any) => (p.section ? p.name.replace(` · ${p.section}`, '').replace(`${p.section} · `, '') : p.name);
const each = (b: string) => (b === 'Monthly' ? 'each month' : b === 'Setup' ? 'one-time setup' : 'one time');

/** The price list, first by service, then by group. Search looks in everything. */
export function ItemPicker({ prices, lines, onAdd }: { prices: any[]; lines: QuoteLine[]; onAdd: (p: any) => void }) {
  const services = useMemo(() => Array.from(new Set(prices.map((p) => p.service || 'Other'))).sort((a, b) => place(a) - place(b) || a.localeCompare(b)), [prices]);
  const first = prices.find((p) => p.id === lines[0]?.price_item_id)?.service;
  const [svc, setSvc] = useState<string>(first ?? services[0] ?? '');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const qty = (id: string) => lines.filter((l) => l.price_item_id === id).reduce((n, l) => n + l.qty, 0);

  const groups = useMemo(() => {
    const map = new Map<string, any[]>();
    for (const p of prices) {
      if (words.length ? !words.every((w) => `${p.name} ${p.service} ${p.section ?? ''} ${p.description ?? ''} ${p.billing}`.toLowerCase().includes(w)) : (p.service || 'Other') !== svc) continue;
      const g = words.length ? `${p.service} · ${p.section || 'Other'}` : p.section || 'Other';
      map.set(g, [...(map.get(g) ?? []), p]);
    }
    for (const l of map.values()) { const at = new Map(l.map((p, i) => [base(p.name), i] as const).reverse()); l.sort((a, b) => (at.get(base(a.name)) ?? 0) - (at.get(base(b.name)) ?? 0)); }
    return [...map.entries()];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prices, svc, q]);
  const found = groups.reduce((n, [, l]) => n + l.length, 0);

  return (
    <section className="card col" style={{ gap: 12 }}>
      <div className="fx sb"><h2>Add items</h2><SearchBox label="Search items" placeholder="Search all services..." value={q} onChange={setQ} /></div>
      {!words.length ? (
        <div className="fx" style={{ gap: 6 }} role="tablist" aria-label="Services">
          {services.map((x) => { const n = prices.filter((p) => p.service === x).reduce((c, p) => c + (qty(p.id) ? 1 : 0), 0); return <button key={x} type="button" role="tab" aria-selected={svc === x} className={`tab brd${svc === x ? ' on' : ''}`} onClick={() => setSvc(x)}>{x}{n ? <span className="ct" style={{ marginLeft: 6 }}>{n}</span> : null}</button>; })}
        </div>
      ) : <p className="mu sm">{found ? `${found} found` : 'No item with these words.'}</p>}
      <div className="pick">
        {groups.map(([g, items], i) => {
          const k = `${svc}|${g}`; const show = words.length > 0 || (open[k] ?? (i === 0 || groups.length === 1)); const n = items.filter((p) => qty(p.id)).length;
          return (
            <div key={k} className="grp">
              <button type="button" className="grph" aria-expanded={show} onClick={() => setOpen((o) => ({ ...o, [k]: !show }))}>
                <span className="grow">{g}</span>{n ? <span className="chip good">{n} added</span> : null}<span className="mu sm n">{items.length}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: show ? 'rotate(180deg)' : 'none' }}><path d="M6 9l6 6 6-6" /></svg>
              </button>
              {show ? items.map((p) => (
                <div key={p.id} className="li">
                  <div className="grow" style={{ minWidth: 0 }}><p style={{ fontWeight: 500 }}>{short(p)}</p>{p.description ? <p className="mu sm">{p.description}</p> : null}</div>
                  <div style={{ textAlign: 'right', flex: 'none' }}><p className="n" style={{ fontWeight: 600 }}>{formatMoney(p.price)}</p><p className="mu sm">{each(p.billing)}</p></div>
                  <button type="button" className={`btn${qty(p.id) ? ' lm' : ''}`} style={{ flex: 'none', minWidth: 66 }} aria-label={`Add ${p.name}`} onClick={() => onAdd(p)}>{qty(p.id) ? `${qty(p.id)} added` : '+ Add'}</button>
                </div>
              )) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
