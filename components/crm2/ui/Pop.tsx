'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';

/** A small panel next to a button. It sits above everything, so a scrolling list can never cut it off. On a phone it opens from the bottom. */
export function Pop({
  anchor,
  open,
  onClose,
  children,
  width,
  align = 'left',
  label,
  tall = 360,
}: {
  anchor: RefObject<HTMLElement | null>;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  width?: number;
  align?: 'left' | 'right';
  label?: string;
  /** The most height it may use. */
  tall?: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<{ left: number; top?: number; bottom?: number; width: number; max: number } | null>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useLayoutEffect(() => {
    if (!open) return setAt(null);
    const place = () => {
      const a = anchor.current?.getBoundingClientRect();
      if (!a) return;
      if (a.bottom < 0 || a.top > window.innerHeight) return close.current();
      const w = Math.max(width ?? 0, a.width, 150);
      const below = window.innerHeight - a.bottom - 12;
      const above = a.top - 12;
      const up = below < 220 && above > below;
      const left = Math.min(Math.max(8, align === 'right' ? a.right - w : a.left), window.innerWidth - w - 8);
      setAt({ left, width: w, max: Math.min(tall, up ? above : below), ...(up ? { bottom: window.innerHeight - a.top + 5 } : { top: a.bottom + 5 }) });
    };
    place();
    const onScroll = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) place();
    };
    window.addEventListener('resize', place);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [open, anchor, width, align, tall]);

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => {
      const t = e.target as Node;
      if (box.current?.contains(t) || anchor.current?.contains(t)) return;
      close.current();
    };
    // Escape closes only this panel, not the drawer behind it.
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      close.current();
      anchor.current?.focus();
    };
    document.addEventListener('mousedown', down);
    window.addEventListener('keydown', key, true);
    return () => {
      document.removeEventListener('mousedown', down);
      window.removeEventListener('keydown', key, true);
    };
  }, [open, anchor]);

  if (!open || !at) return null;
  return createPortal(
    <div className="c2 popl" onClick={(e) => e.stopPropagation()}>
      <div className="popl-bg" aria-hidden="true" onClick={() => close.current()} />
      <div
        ref={box}
        className="popx"
        role={label ? 'dialog' : undefined}
        aria-label={label}
        style={{ left: at.left, top: at.top, bottom: at.bottom, width: at.width, maxHeight: at.max }}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}
