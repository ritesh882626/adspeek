'use client';

import React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export function FilterBar({
  q = '',
  status = '',
  statuses = [],
  placeholder = 'Search…',
  page = 1,
  totalPages = 1,
}: {
  q?: string;
  status?: string;
  statuses?: string[];
  placeholder?: string;
  page?: number;
  totalPages?: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const updateParam = (key: string, val: string) => {
    const sp = new URLSearchParams(searchParams?.toString() || '');
    if (val) sp.set(key, val);
    else sp.delete(key);
    if (key !== 'page') sp.delete('page');
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2 flex-1">
        <input
          type="search"
          defaultValue={q}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              updateParam('q', (e.target as HTMLInputElement).value.trim());
            }
          }}
          onChange={(e) => {
            if (e.target.value === '') updateParam('q', '');
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          className="min-h-[44px] w-full sm:max-w-[280px] rounded-xl border border-crm-border bg-white px-3.5 text-sm text-crm-ink"
        />

        {statuses.length > 0 && (
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => updateParam('status', e.target.value)}
            className="min-h-[44px] rounded-xl border border-crm-border bg-white px-3 text-sm text-crm-ink"
          >
            <option value="">All statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-2 text-xs text-crm-muted">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => updateParam('page', String(page - 1))}
            className="min-h-[40px] px-3 rounded-lg border border-crm-border bg-white text-crm-ink disabled:opacity-40 cursor-pointer"
          >
            Prev
          </button>
          <span className="font-mono">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => updateParam('page', String(page + 1))}
            className="min-h-[40px] px-3 rounded-lg border border-crm-border bg-white text-crm-ink disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
