'use client';

import { useState } from 'react';

export interface CoFilter { industry: string[]; country: string[]; source: string[]; has: string[]; stage: string[]; people: '' | 'none' | 'some' }
export const NO_FILTER: CoFilter = { industry: [], country: [], source: [], has: [], stage: [], people: '' };
export const HAS: Record<string, string> = { phone: 'Phone', email: 'Email', website: 'Website', linkedin: 'LinkedIn' };
export const filterCount = (f: CoFilter) => f.industry.length + f.country.length + f.source.length + f.has.length + f.stage.length + (f.people ? 1 : 0);
const flip = (l: string[], k: string) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]);
const n = (x: any) => Number(x ?? 0).toLocaleString('en-IN');

function Group({ title, rows, on, onPick, find }: { title: string; rows: { k: string; n: any }[]; on: string[]; onPick: (k: string) => void; find?: boolean }) {
  const [q, setQ] = useState(''); const [all, setAll] = useState(false);
  const s = q.trim().toLowerCase();
  const list = s ? rows.filter((r) => r.k.toLowerCase().includes(s)) : all ? rows : rows.filter((r, i) => i < 7 || on.includes(r.k));
  if (!rows.length) return null;
  return (
    <div>
      <p className="mu sm" style={{ fontWeight: 600, marginBottom: 6 }}>{title}</p>
      {find && rows.length > 7 ? <input className="inp" style={{ width: '100%', marginBottom: 5 }} placeholder={`Find ${title.toLowerCase()}`} aria-label={`Find ${title.toLowerCase()}`} value={q} onChange={(e) => setQ(e.target.value)} /> : null}
      <div className="col" style={{ gap: 3 }}>
        {list.map((r) => { const x = on.includes(r.k); return <button key={r.k} type="button" className="pop-item" aria-pressed={x} style={x ? { background: '#121318', color: '#FFF' } : undefined} onClick={() => onPick(r.k)}><span>{r.k}</span><span className="n sm">{n(r.n)}</span></button>; })}
        {s && !list.length ? <p className="mu sm">Nothing found</p> : null}
      </div>
      {!s && rows.length > 7 ? <button type="button" className="btn slim" style={{ marginTop: 5 }} onClick={() => setAll((v) => !v)}>{all ? 'Show less' : `Show all ${rows.length}`}</button> : null}
    </div>
  );
}

export function CompanyFilter({ f, facets, onChange }: { f: CoFilter; facets: any; onChange: (f: CoFilter) => void }) {
  const set = (k: 'industry' | 'country' | 'source' | 'has' | 'stage') => (v: string) => onChange({ ...f, [k]: flip(f[k], v) });
  const none = Number(facets?.all ?? 0) - Number(facets?.some ?? 0);
  return (
    <div className="col" style={{ gap: 16 }}>
      <div>
        <p className="mu sm" style={{ fontWeight: 600, marginBottom: 6 }}>People inside</p>
        <div className="fx" style={{ gap: 6 }}>{([['some', 'Has a person', facets?.some], ['none', 'Nobody yet', none]] as const).map(([k, l, c]) => <button key={k} type="button" className={`tab brd${f.people === k ? ' on' : ''}`} aria-pressed={f.people === k} onClick={() => onChange({ ...f, people: f.people === k ? '' : k })}>{l} <span className="n sm">{n(c)}</span></button>)}</div>
      </div>
      <div>
        <p className="mu sm" style={{ fontWeight: 600, marginBottom: 6 }}>We have their</p>
        <div className="fx" style={{ gap: 6 }}>{Object.keys(HAS).map((k) => <button key={k} type="button" className={`tab brd${f.has.includes(k) ? ' on' : ''}`} aria-pressed={f.has.includes(k)} onClick={() => set('has')(k)}>{HAS[k]} <span className="n sm">{n(facets?.has?.[k])}</span></button>)}</div>
      </div>
      <Group title="Industry" find rows={facets?.industry ?? []} on={f.industry} onPick={set('industry')} />
      <Group title="Country" find rows={facets?.country ?? []} on={f.country} onPick={set('country')} />
      <Group title="Source" rows={facets?.source ?? []} on={f.source} onPick={set('source')} />
      <div>
        <p className="mu sm" style={{ fontWeight: 600, marginBottom: 6 }}>Stage of the people</p>
        <div className="fx" style={{ gap: 6 }}>{['New', 'Ready', 'Contacted', 'Meeting', 'Quote sent', 'Won', 'Lost'].map((k) => <button key={k} type="button" className={`tab brd${f.stage.includes(k) ? ' on' : ''}`} aria-pressed={f.stage.includes(k)} onClick={() => set('stage')(k)}>{k}</button>)}</div>
      </div>
    </div>
  );
}
