'use client';

import { useState } from 'react';
import { newId } from '@/lib/crm2/client';
import { Select, formatMoney } from '../ui';

export interface QuoteLine { key: string; price_item_id: string | null; name: string; billing: 'One-time' | 'Setup' | 'Monthly'; qty: number; unit_price: number }

/** The items in the quote. The owner can change every box; a sales person changes how many and the order. */
export function LineEditor({ lines, prices, isOwner, onChange }: { lines: QuoteLine[]; prices: any[]; isOwner: boolean; onChange: (l: QuoteLine[]) => void }) {
  const [edit, setEdit] = useState<string | null>(null);
  const set = (k: string, x: Partial<QuoteLine>) => onChange(lines.map((l) => (l.key === k ? { ...l, ...x } : l)));
  const move = (i: number, d: number) => { const n = [...lines]; const [x] = n.splice(i, 1); n.splice(i + d, 0, x); onChange(n); };
  function own() { const k = `own-${newId()}`; onChange([...lines, { key: k, price_item_id: null, name: '', billing: 'One-time', qty: 1, unit_price: 0 }]); setEdit(k); }
  return (
    <section className="card">
      <div className="fx sb" style={{ marginBottom: 8 }}><h2>In this quote</h2>{isOwner ? <button type="button" className="btn" onClick={own}>+ Own item</button> : null}</div>
      {!lines.length ? <p className="mu sm">Nothing yet. Add items from the list.</p> : null}
      {lines.map((l, i) => {
        const list = prices.find((p) => p.id === l.price_item_id); const changed = list && Number(list.price) !== l.unit_price; const on = edit === l.key;
        return (
          <div key={l.key} className="qln">
            <div className="fx nw" style={{ gap: 8, alignItems: 'flex-start' }}>
              <div className="grow" style={{ minWidth: 0 }}>
                <p style={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{l.name || 'New item'}</p>
                <p className="mu sm n">{formatMoney(l.unit_price)} · {l.billing}{changed ? ` · list price ${formatMoney(list.price)}` : ''}</p>
              </div>
              <span className="n" style={{ fontWeight: 600, flex: 'none' }}>{formatMoney(l.unit_price * l.qty)}</span>
            </div>
            <div className="fx" style={{ gap: 5, marginTop: 7 }}>
              <button type="button" className="btn ic" aria-label={`One less ${l.name}`} disabled={l.qty <= 1} onClick={() => set(l.key, { qty: l.qty - 1 })}>−</button>
              <input className="inp n" style={{ width: 50, textAlign: 'center', padding: '0 4px' }} inputMode="numeric" aria-label={`How many ${l.name}`} value={l.qty || ''} onChange={(e) => set(l.key, { qty: Math.min(999, Number(e.target.value.replace(/\D/g, '')) || 0) })} onBlur={() => l.qty < 1 && set(l.key, { qty: 1 })} />
              <button type="button" className="btn ic" aria-label={`One more ${l.name}`} onClick={() => set(l.key, { qty: l.qty + 1 })}>+</button>
              <span className="grow" />
              {isOwner ? <button type="button" className={`btn${on ? ' lm' : ''}`} aria-expanded={on} onClick={() => setEdit(on ? null : l.key)}>{on ? 'Close' : 'Edit'}</button> : null}
              <button type="button" className="btn ic d" aria-label={`Move ${l.name} up`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
              <button type="button" className="btn ic d" aria-label={`Move ${l.name} down`} disabled={i === lines.length - 1} onClick={() => move(i, 1)}>↓</button>
              <button type="button" className="btn ic" aria-label={`Remove ${l.name}`} onClick={() => onChange(lines.filter((x) => x.key !== l.key))}>×</button>
            </div>
            {on ? (
              <div className="col" style={{ gap: 8, marginTop: 8 }}>
                <div className="fld"><label htmlFor={`n-${l.key}`}>Name</label><input id={`n-${l.key}`} autoFocus className="inp" value={l.name} onChange={(e) => set(l.key, { name: e.target.value })} /></div>
                <div className="fx nw" style={{ gap: 8, alignItems: 'flex-end' }}>
                  <div className="fld grow"><label htmlFor={`p-${l.key}`}>Price for one</label><input id={`p-${l.key}`} className="inp n" inputMode="numeric" value={l.unit_price || ''} placeholder="0" onChange={(e) => set(l.key, { unit_price: Math.min(999999999, Number(e.target.value.replace(/\D/g, '')) || 0) })} /></div>
                  <div className="fld grow"><label>Paid</label><Select aria-label="How it is paid" value={l.billing} onChange={(e) => set(l.key, { billing: e.target.value as QuoteLine['billing'] })}><option value="One-time">One time</option><option value="Setup">Setup</option><option value="Monthly">Each month</option></Select></div>
                </div>
                {changed || (list && list.name !== l.name) ? <div><button type="button" className="btn" onClick={() => set(l.key, { unit_price: Number(list.price), name: list.name, billing: list.billing })}>Back to the price list</button></div> : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </section>
  );
}
