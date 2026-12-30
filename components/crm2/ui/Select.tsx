'use client';

import { Children, isValidElement, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { Pop } from './Pop';

interface Opt { value: string; label: string; disabled?: boolean }

const textOf = (n: ReactNode): string =>
  Children.toArray(n).map((x) => (typeof x === 'string' || typeof x === 'number' ? String(x) : isValidElement(x) ? textOf((x as ReactElement<any>).props.children) : '')).join('');

function optionsOf(children: ReactNode, out: Opt[] = []): Opt[] {
  Children.forEach(children, (c) => {
    if (!isValidElement(c)) return;
    const el = c as ReactElement<any>;
    if (el.type === 'option') out.push({ value: String(el.props.value ?? textOf(el.props.children)), label: textOf(el.props.children).trim(), disabled: el.props.disabled });
    else optionsOf(el.props.children, out);
  });
  return out;
}

const DOT: Record<string, string> = {
  New: '#E8A100', Ready: '#E8A100', Contacted: '#2540FF', Meeting: '#7A4DFF', 'Quote sent': '#0091A8', Won: '#12925A', Lost: '#C93A3A',
  'To do': '#9AA0AB', Doing: '#2540FF', Stuck: '#C93A3A', 'Ready to check': '#E8A100', Done: '#12925A',
  Waiting: '#E8A100', 'Sent by client': '#2540FF', 'Not needed': '#9AA0AB', Active: '#12925A', Paused: '#E8A100', Past: '#9AA0AB',
};
export const Dot = ({ of }: { of: string }) => (DOT[of] ? <span className="dot" style={{ background: DOT[of] }} aria-hidden="true" /> : null);

export const Chevron = () => (
  <svg className="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 9l6 6 6-6" />
  </svg>
);
const Tick = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

/** Works like a normal <select> with <option> children: same value, same onChange. Arrow keys, Enter, Escape and typing work. */
export function Select({
  value,
  onChange,
  children,
  className = '',
  style,
  id,
  disabled,
  look = 'box',
  width,
  'aria-label': aria,
}: {
  value: string;
  onChange: (e: { target: { value: string } }) => void;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  id?: string;
  disabled?: boolean;
  /** 'chip' is the small coloured label used inside rows. */
  look?: 'box' | 'chip';
  width?: number;
  'aria-label'?: string;
}) {
  const opts = useMemo(() => optionsOf(children), [children]);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [hot, setHot] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const typed = useRef({ s: '', t: 0 });
  const uid = useId();
  const long = opts.length > 8;
  const cur = opts.find((o) => o.value === value);
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const shown = words.length ? opts.filter((o) => words.every((w) => o.label.toLowerCase().includes(w))) : opts;

  useEffect(() => {
    if (!open) return;
    setQ('');
    setHot(Math.max(0, opts.findIndex((o) => o.value === value)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  useEffect(() => {
    list.current?.querySelector('[data-hot="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [hot, open, q]);

  function pick(o?: Opt) {
    if (!o || o.disabled) return;
    setOpen(false);
    btn.current?.focus();
    if (o.value !== value) onChange({ target: { value: o.value } });
  }
  function step(d: number) {
    let i = hot;
    for (let n = 0; n < shown.length; n++) {
      i = (i + d + shown.length) % shown.length;
      if (!shown[i]?.disabled) break;
    }
    setHot(i);
  }
  function key(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') { e.preventDefault(); step(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); step(-1); }
    else if (e.key === 'Home' && !long) { e.preventDefault(); setHot(0); }
    else if (e.key === 'End' && !long) { e.preventDefault(); setHot(shown.length - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); pick(shown[hot]); }
    else if (e.key === 'Tab') setOpen(false);
    else if (!long && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      const now = Date.now();
      typed.current = { s: (now - typed.current.t < 700 ? typed.current.s : '') + e.key.toLowerCase(), t: now };
      const i = shown.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.s));
      if (i >= 0) setHot(i);
    }
  }

  return (
    <>
      <button
        ref={btn}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${uid}-l` : undefined}
        aria-label={aria}
        disabled={disabled}
        className={look === 'chip' ? `pickchip ${className}` : `sel pickbox ${className.replace(/\bsel\b/, '')}`}
        style={style}
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}
        onKeyDown={(e) => { if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); setOpen(true); } }}
      >
        {cur ? <Dot of={cur.value} /> : null}
        <span className={`pickval${cur?.value ? '' : ' mu'}`}>{cur?.label ?? 'Choose'}</span>
        <Chevron />
      </button>
      <Pop anchor={btn} open={open} onClose={() => setOpen(false)} width={width ?? (long ? 230 : undefined)}>
        {long ? (
          <div className="popfind">
            <input autoFocus className="inp" placeholder="Type to find" aria-label="Find in list" value={q} onChange={(e) => { setQ(e.target.value); setHot(0); }} onKeyDown={key} />
          </div>
        ) : null}
        <div ref={(el) => { const first = el && !list.current; list.current = el; if (first && !long) el.focus({ preventScroll: true }); }} id={`${uid}-l`} role="listbox" aria-label={aria} tabIndex={-1} className="poplist" onKeyDown={key} aria-activedescendant={shown[hot] ? `${uid}-${hot}` : undefined}>
          {shown.length === 0 ? <p className="mu sm" style={{ padding: '8px 10px' }}>Nothing found</p> : null}
          {shown.map((o, i) => (
            <button key={o.value + i} id={`${uid}-${i}`} type="button" role="option" aria-selected={o.value === value} data-hot={i === hot} disabled={o.disabled} tabIndex={-1} className="popopt" onMouseMove={() => i !== hot && setHot(i)} onClick={() => pick(o)}>
              <Dot of={o.value} />
              <span className="pickval">{o.label}</span>
              {o.value === value ? <Tick /> : null}
            </button>
          ))}
        </div>
      </Pop>
    </>
  );
}
