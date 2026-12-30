'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { get } from '@/lib/crm2/client';
import { BASE } from '@/lib/crm2/env';
import { IconSearch } from './icons';
import { Stage, formatMoney } from './ui';

interface Hit { group: string; title: string; sub: string; href: string; chip?: string }
const RECENT = 'crm2:recent';
const recent = (): string[] => { try { return JSON.parse(localStorage.getItem(RECENT) || '[]').slice(0, 5); } catch { return []; } };

function Mark({ text, q }: { text: string; q: string }) {
  const ws = q.trim().split(/\s+/).filter((w) => w.length > 1).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!ws.length) return <>{text}</>;
  return <>{text.split(new RegExp(`(${ws.join('|')})`, 'ig')).map((x, i) => (i % 2 ? <mark key={i}>{x}</mark> : x))}</>;
}

/** The search of the whole portal. Opens with a click, with "/" or with Ctrl + K (Cmd + K on a Mac). */
export function PortalSearch({ access, hint, mac }: { access: Record<string, { see: string; edit: string }>; hint: string; mac?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [data, setData] = useState<Record<string, any[]> | null>(null);
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  const [hot, setHot] = useState(0);
  const [old, setOld] = useState<string[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const see = (k: string) => access[k] && access[k].see !== 'none';
  const edit = (k: string) => access[k] && access[k].edit !== 'none';

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(t?.tagName) || t?.isContentEditable;
      if ((e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey)) { e.preventDefault(); setOpen(true); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  useEffect(() => { if (open) { setOld(recent()); setQ(''); setData(null); setHot(0); setState('idle'); } }, [open]);
  useEffect(() => {
    const s = q.trim();
    if (!open || s.length < 2) { setData(null); setState('idle'); return; }
    let off = false;
    setState('busy');
    const t = setTimeout(async () => {
      const r = await get<Record<string, any[]>>('search', { q: s });
      if (off) return;
      if (r.ok) { setData(r.data); setState('idle'); } else setState('failed');
      setHot(0);
    }, 180);
    return () => { off = true; clearTimeout(t); };
  }, [q, open]);

  const hits = useMemo<Hit[]>(() => {
    if (!data) return [];
    const j = (...x: unknown[]) => x.filter(Boolean).join(' · ');
    return [
      ...(data.people ?? []).map((p) => ({ group: 'Leads', title: p.name, sub: j(p.company, p.phone || p.email), href: `${BASE}/leads/people/?person=${p.id}`, chip: p.stage })),
      ...(data.clients ?? []).map((c) => ({ group: 'Clients', title: c.business, sub: c.person || '', href: `${BASE}/clients/${c.id}/`, chip: c.status })),
      ...(data.projects ?? []).map((p) => ({ group: 'Projects', title: p.business, sub: p.name, href: `${BASE}/projects/${p.id}/`, chip: p.stage })),
      ...(data.quotes ?? []).map((x) => ({ group: 'Quotes', title: x.who || x.number, sub: j(x.number, formatMoney(x.total)), href: `${BASE}/quotes/${x.id}/`, chip: x.status })),
      ...(data.invoices ?? []).map((x) => ({ group: 'Invoices', title: x.number, sub: j(x.business, formatMoney(x.amount)), href: `${BASE}/payments/invoice/${encodeURIComponent(x.number)}/` })),
      ...(data.tasks ?? []).map((t) => ({ group: 'Tasks', title: t.title, sub: t.business || '', href: `${BASE}/projects/tasks/?task=${t.id}`, chip: t.status })),
      ...(data.companies ?? []).map((c) => ({ group: 'Companies', title: c.name, sub: j(c.industry, c.city, c.country), href: `${BASE}/leads/companies/${c.id}/` })),
    ];
  }, [data]);
  const quick: Hit[] = [
    ...(edit('leads') ? [{ group: 'Do something', title: 'Add a lead', sub: '', href: `${BASE}/leads/people/?add=1` }] : []),
    ...(see('leads') ? [{ group: 'Do something', title: 'Leads to contact today', sub: '', href: `${BASE}/leads/people/?view=today` }] : []),
    ...(edit('quotes') ? [{ group: 'Do something', title: 'Make a quote', sub: '', href: `${BASE}/quotes/new/` }] : []),
    ...(access.money?.edit === 'all' ? [{ group: 'Do something', title: 'Record a payment', sub: '', href: `${BASE}/payments/?record=1` }] : []),
    ...(see('projects') ? [{ group: 'Do something', title: 'Open projects', sub: '', href: `${BASE}/projects/` }] : []),
  ];
  const typed = q.trim().length >= 2;
  const rows = typed ? hits : quick;

  function go(h?: Hit) {
    if (!h) return;
    if (typed) { try { localStorage.setItem(RECENT, JSON.stringify([q.trim(), ...recent().filter((x) => x !== q.trim())].slice(0, 5))); } catch { /* private window */ } }
    setOpen(false);
    router.push(h.href);
  }
  function key(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setHot((v) => (rows.length ? (v + 1) % rows.length : 0)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHot((v) => (rows.length ? (v - 1 + rows.length) % rows.length : 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (state !== 'busy') go(rows[hot]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (q) setQ(''); else setOpen(false); }
  }
  useEffect(() => { list.current?.querySelector('[data-hot="true"]')?.scrollIntoView({ block: 'nearest' }); }, [hot]);

  return (
    <>
      <button type="button" className="find findbtn d" onClick={() => setOpen(true)}><IconSearch /><span className="grow">{hint}</span><kbd>{mac ? '⌘ K' : 'Ctrl K'}</kbd></button>
      <button type="button" className="btn ic m findm" aria-label="Search" onClick={() => setOpen(true)}><IconSearch size={18} /></button>
      {open ? (
        <div className="palbg" role="dialog" aria-modal="true" aria-label="Search the portal" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="pal" onKeyDown={key}>
            <div className="palin">
              <IconSearch size={19} />
              <input autoFocus role="combobox" aria-expanded="true" aria-controls="pal-list" aria-label="Search" placeholder="Name, phone, company, quote number..." value={q} onChange={(e) => setQ(e.target.value)} />
              <button type="button" className="btn" onClick={() => setOpen(false)}>Close</button>
            </div>
            <div ref={list} id="pal-list" role="listbox" aria-label="Results" className="palls">
              {!typed && old.length ? <><p className="palh">Searched before</p><div className="fx" style={{ gap: 6, padding: '2px 10px 8px' }}>{old.map((x) => <button key={x} type="button" className="tab brd" onClick={() => setQ(x)}>{x}</button>)}</div></> : null}
              {typed && state === 'failed' ? <p className="mu" style={{ padding: 16 }}>Search did not work. Check the internet and type again.</p> : null}
              {typed && state === 'busy' && !hits.length ? <p className="mu" style={{ padding: 16 }}>Searching...</p> : null}
              {typed && state === 'idle' && data && !hits.length ? <p className="mu" style={{ padding: 16 }}>Nothing found for “{q.trim()}”. Try a phone number or one word of the name.</p> : null}
              {rows.map((h, i) => (
                <div key={h.group + h.href + i}>
                  {i === 0 || rows[i - 1].group !== h.group ? <p className="palh">{h.group}</p> : null}
                  <button type="button" role="option" aria-selected={i === hot} data-hot={i === hot} tabIndex={-1} className="palr" onMouseMove={() => i !== hot && setHot(i)} onClick={() => go(h)}>
                    <span className="grow" style={{ minWidth: 0 }}><span className="palt"><Mark text={h.title} q={typed ? q : ''} /></span>{h.sub ? <span className="mu sm palt"><Mark text={h.sub} q={typed ? q : ''} /></span> : null}</span>
                    {h.chip ? <Stage value={h.chip} /> : null}
                  </button>
                </div>
              ))}
            </div>
            <p className="palf d">Arrow keys to move, Enter to open, Esc to close</p>
          </div>
        </div>
      ) : null}
    </>
  );
}
