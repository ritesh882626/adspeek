'use client';

import { useState } from 'react';

const Arrow = ({ back }: { back?: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={back ? 'M14 7l-5 5 5 5' : 'M10 7l5 5-5 5'} />
  </svg>
);

/** Which page numbers to show. 0 is the gap. */
function numbers(page: number, pages: number): number[] {
  if (pages <= 6) return Array.from({ length: pages }, (_, i) => i + 1);
  if (page < 4) return [1, 2, 3, 4, 0, pages];
  if (page > pages - 3) return [1, 0, pages - 3, pages - 2, pages - 1, pages];
  return [1, 0, page - 1, page, page + 1, 0, pages];
}

export function Pager({
  page,
  total,
  pageSize = 25,
  onPage,
}: {
  page: number;
  total: number;
  pageSize?: number;
  onPage: (next: number) => void;
}) {
  const [to, setTo] = useState('');
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize && page <= 1) return null;

  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(total, page * pageSize);
  const big = (n: number) => n.toLocaleString('en-IN');

  return (
    <nav className="fx sb pgr" style={{ marginTop: 14 }} aria-label="Pages">
      <div className="fx" style={{ gap: 8 }}>
        <button type="button" className="pga" aria-label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)}><Arrow back /></button>
        <div className="pgn">
          {numbers(page, pages).map((n, i) =>
            n ? (
              <button key={n} type="button" aria-label={`Page ${n}`} aria-current={n === page ? 'page' : undefined} onClick={() => n !== page && onPage(n)}>{big(n)}</button>
            ) : (
              <i key={`gap${i}`}>…</i>
            )
          )}
        </div>
        <button type="button" className="pga" aria-label="Next page" disabled={page >= pages} onClick={() => onPage(page + 1)}><Arrow /></button>
      </div>
      <div className="fx">
        <span className="mu sm n">{big(first)} to {big(last)} of {big(total)}</span>
        {pages > 6 ? (
          <form className="fx nw d" style={{ gap: 6 }} onSubmit={(e) => { e.preventDefault(); if (!to) return; onPage(Math.min(pages, Math.max(1, Number(to)))); setTo(''); }}>
            <input className="pgto" inputMode="numeric" aria-label="Go to page" placeholder="Page" value={to} onChange={(e) => setTo(e.target.value.replace(/\D/g, '').slice(0, 6))} />
            <button type="submit" className="pga go">Go</button>
          </form>
        ) : null}
      </div>
    </nav>
  );
}
