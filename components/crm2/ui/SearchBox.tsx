'use client';

import type { CSSProperties } from 'react';
import { IconSearch } from '../icons';

/** The search field above every list. Escape or the cross clears it. */
export function SearchBox({ value, onChange, placeholder, label, width = 240, style }: { value: string; onChange: (v: string) => void; placeholder: string; label: string; width?: number; style?: CSSProperties }) {
  return (
    <div className="find lfind" style={{ width, ...style }}>
      <IconSearch />
      <input type="search" aria-label={label} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape' && value) { e.stopPropagation(); onChange(''); } }} />
      {value ? (
        <button type="button" className="clr" aria-label="Clear search" onClick={() => onChange('')}>×</button>
      ) : null}
    </div>
  );
}
