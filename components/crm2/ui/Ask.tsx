'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

export interface AskFor {
  title: string;
  hint?: string;
  label?: string;
  choices?: readonly string[];
  /** 'none' only asks yes or no. */
  type?: 'text' | 'long' | 'money' | 'none';
  start?: string;
  optional?: boolean;
  noOther?: boolean;
  ok?: string;
  danger?: boolean;
}
const Ctx = createContext<(a: AskFor) => Promise<string | null>>(async () => null);
/** Asks one question in our own box. Gives the text, or null when the person cancels. */
export const useAsk = () => useContext(Ctx);

export function AskProvider({ children }: { children: ReactNode }) {
  const [a, setA] = useState<AskFor | null>(null);
  const [v, setV] = useState('');
  const [other, setOther] = useState(false);
  const done = useRef<(s: string | null) => void>(() => {});
  const ask = useCallback((x: AskFor) => new Promise<string | null>((res) => { done.current(null); done.current = res; setV(x.start ?? ''); setOther(!x.choices); setA(x); }), []);
  const end = useCallback((s: string | null) => { const d = done.current; done.current = () => {}; setA(null); d(s); }, []);
  useEffect(() => {
    if (!a) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(null); } };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [a, end]);
  const clean = v.trim();
  const good = a?.type === 'none' || a?.optional || (a?.type === 'money' ? /^\d+$/.test(clean) : clean.length > 0);
  return (
    <Ctx.Provider value={ask}>
      {children}
      {a ? (
        <div className="askbg" role="dialog" aria-modal="true" aria-label={a.title} onMouseDown={(e) => { if (e.target === e.currentTarget) end(null); }}>
          <form className="askbox" onSubmit={(e) => { e.preventDefault(); if (good) end(a.type === 'none' ? 'yes' : clean); }}>
            <h2>{a.title}</h2>
            {a.hint ? <p className="mu sm" style={{ whiteSpace: 'pre-line' }}>{a.hint}</p> : null}
            {a.choices ? (
              <div className="fx" style={{ gap: 6 }}>
                {a.choices.map((c) => (
                  <button key={c} type="button" className={`tab brd${!other && v === c ? ' on' : ''}`} aria-pressed={!other && v === c} onClick={() => { setOther(false); setV(c); }}>{c}</button>
                ))}
                {a.noOther ? null : <button type="button" className={`tab brd${other ? ' on' : ''}`} aria-pressed={other} onClick={() => { setOther(true); setV(''); }}>Other</button>}
              </div>
            ) : null}
            {other && a.type !== 'none' ? (
              a.type === 'long' ? (
                <textarea autoFocus className="txa" aria-label={a.label ?? a.title} placeholder={a.label} value={v} onChange={(e) => setV(e.target.value)} />
              ) : (
                <input autoFocus className="inp" inputMode={a.type === 'money' ? 'numeric' : undefined} aria-label={a.label ?? a.title} placeholder={a.label} value={v} onChange={(e) => setV(a.type === 'money' ? e.target.value.replace(/\D/g, '') : e.target.value)} />
              )
            ) : null}
            <div className="fx" style={{ justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn" onClick={() => end(null)}>Cancel</button>
              <button type="submit" className={`btn bk`} autoFocus={a.type === 'none'} disabled={!good}>{a.ok ?? 'Save'}</button>
            </div>
          </form>
        </div>
      ) : null}
    </Ctx.Provider>
  );
}

export const LOST_REASONS = ['Price too high', 'No reply', 'Chose someone else', 'No budget now', 'Not the right fit', 'Wrong number', 'Junk lead'] as const;
export const askLost = (ask: (a: AskFor) => Promise<string | null>, who: string) =>
  ask({ title: `Why is ${who} lost?`, hint: 'This shows in your reports, so you can see why leads do not buy.', label: 'Write the reason', choices: LOST_REASONS, ok: 'Mark as lost' });
