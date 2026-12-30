'use client';

import { Fragment, useRef, useState, type ReactNode } from 'react';
import { Pop } from './Pop';

export interface RowAction { label: string; icon: ReactNode; go: () => void; line?: boolean }

/** The three dots at the end of a row. */
export function RowMenu({ name, actions }: { name: string; actions: RowAction[] }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={btn} type="button" className="btn ic" aria-label={`More for ${name}`} aria-haspopup="menu" aria-expanded={open} onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg>
      </button>
      <Pop anchor={btn} open={open} onClose={() => setOpen(false)} width={236} align="right">
        <div className="poplist" role="menu" aria-label={`What you can do with ${name}`}>
          {actions.map((a) => (
            <Fragment key={a.label}>
              {a.line ? <div className="popln" /> : null}
              <button type="button" role="menuitem" className="popopt lead" onClick={() => { setOpen(false); a.go(); }}>{a.icon}<span className="pickval">{a.label}</span></button>
            </Fragment>
          ))}
        </div>
      </Pop>
    </>
  );
}
