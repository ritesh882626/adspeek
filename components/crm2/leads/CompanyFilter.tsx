'use client';

import { useRef, useState } from 'react';
import { Loading, Pop } from '../ui';

export interface CoFilter { industry: string[]; country: string[]; source: string[]; has: string[]; stage: string[]; people: '' | 'none' | 'some' }
export const NO_FILTER: CoFilter = { industry: [], country: [], source: [], has: [], stage: [], people: '' };
export const HAS: Record<string, string> = { phone: 'Phone', email: 'Email', website: 'Website', linkedin: 'LinkedIn' };
export const filterCount = (f: CoFilter) => f.industry.length + f.country.length + f.source.length + f.has.length + f.stage.length + (f.people ? 1 : 0);
const flip = (l: string[], k: string) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]);
const n = (x: any) => Number(x ?? 0).toLocaleString('en-IN');
const STAGES = ['New', 'Ready', 'Contacted', 'Meeting', 'Quote sent', 'Won', 'Lost'];

const Line = ({ d, w = 2 }: { d: string; w?: number }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

interface Choice { k: string; label: string; n?: any }
interface Group { title: string; rows: Choice[]; on: string[]; pick: (k: string) => void }

export function CompanyFilter({ f, facets, total, onChange }: { f: CoFilter; facets: any; total: number; onChange: (f: CoFilter) => void }) {
  const btn = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState('');
  const [q, setQ] = useState('');
  const count = filterCount(f);
  const list = (rows: any[]): Choice[] => (rows ?? []).map((r) => ({ k: r.k, label: r.k, n: r.n }));
  const many = (k: 'industry' | 'country' | 'source' | 'has' | 'stage') => (v: string) => onChange({ ...f, [k]: flip(f[k], v) });
  const groups: Group[] = [
    { title: 'Industry', rows: list(facets?.industry), on: f.industry, pick: many('industry') },
    { title: 'Country', rows: list(facets?.country), on: f.country, pick: many('country') },
    { title: 'We have their', rows: Object.keys(HAS).map((k) => ({ k, label: HAS[k], n: facets?.has?.[k] })), on: f.has, pick: many('has') },
    { title: 'People inside', rows: [{ k: 'some', label: 'Has a person', n: facets?.some }, { k: 'none', label: 'Nobody yet', n: Number(facets?.all ?? 0) - Number(facets?.some ?? 0) }], on: f.people ? [f.people] : [], pick: (k) => onChange({ ...f, people: f.people === k ? '' : (k as 'none' | 'some') }) },
    { title: 'Stage of the people', rows: STAGES.map((k) => ({ k, label: k })), on: f.stage, pick: many('stage') },
    { title: 'Source', rows: list(facets?.source), on: f.source, pick: many('source') },
  ];
  const group = groups.find((g) => g.title === at);
  const hit = (s: string) => s.toLowerCase().includes(q.trim().toLowerCase());
  const go = (t: string) => { setAt(t); setQ(''); };
  const close = () => { setOpen(false); go(''); };

  return (
    <>
      <button ref={btn} type="button" className="btn bk" aria-haspopup="dialog" aria-expanded={open} onClick={() => (open ? close() : setOpen(true))}>
        <Line d="M4 7h16M7 12h10M10 17h4" />Filters{count ? <span className="ct">{count}</span> : null}
      </button>
      <Pop anchor={btn} open={open} onClose={close} width={344} tall={520} align="right" label="Filters">
        <div className="fphd">
          {group ? <button type="button" className="btn ic" style={{ marginLeft: -14 }} aria-label="Back to all filters" onClick={() => go('')}><Line d="M14 7l-5 5 5 5" /></button> : null}
          <span className="grow">{group?.title ?? 'Filters'}</span>
          <button type="button" className="btn ic" aria-label="Close filters" onClick={close}><Line d="M7 7l10 10M17 7L7 17" /></button>
        </div>
        {!facets ? <div style={{ padding: 14 }}><Loading rows={3} /></div> : (
          <>
            {!group || group.rows.length > 7 ? (
              <div className="popfind" style={{ padding: '10px 12px 0' }}>
                <input key={at} className="inp" aria-label={group ? `Find in ${group.title.toLowerCase()}` : 'Find a filter'} placeholder={group ? `Search ${group.title.toLowerCase()}` : 'Search filters'} value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
            ) : null}
            <div className="poplist" style={{ flex: '1 1 auto', minHeight: 0 }}>
              {!group ? groups.filter((g) => g.rows.length && (hit(g.title) || (q.trim() && g.rows.some((r) => hit(r.label))))).map((g) => (
                <button key={g.title} type="button" className="popopt" onClick={() => go(g.title)}>
                  <span className="pickval">{g.title}</span>
                  {g.on.length ? <span className="ct" style={{ background: '#121318', color: '#FFFFFF' }}>{g.on.length}</span> : null}
                  <Line d="M10 7l5 5-5 5" />
                </button>
              )) : group.rows.filter((r) => hit(r.label)).map((r) => {
                const on = group.on.includes(r.k);
                return (
                  <button key={r.k} type="button" role="checkbox" aria-checked={on} className="popopt" onClick={() => group.pick(r.k)}>
                    <span className="fpck">{on ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : null}</span>
                    <span className="pickval">{r.label}</span>
                    {r.n === undefined ? null : <span className="num">{n(r.n)}</span>}
                  </button>
                );
              })}
              {group && !group.rows.some((r) => hit(r.label)) ? <p className="mu sm" style={{ padding: '10px 13px' }}>Nothing found</p> : null}
            </div>
          </>
        )}
        <div className="fpft">
          <button type="button" className="btn" disabled={!count} onClick={() => onChange(NO_FILTER)}>Clear all</button>
          <button type="button" className="btn bk" onClick={close}>Show {n(total)} companies</button>
        </div>
      </Pop>
    </>
  );
}
