'use client';

import { useState } from 'react';
import {
  Day,
  Empty,
  ErrorBanner,
  Pager,
  Select,
  useList,
} from '../ui';
import { SettingsTabs } from './SettingsTabs';

const FIELD_NAMES: Record<string, string> = {
  stage: 'stage',
  next_on: 'next step day',
  next_step: 'next step',
  owner_id: 'looked after by',
  source: 'source',
  status: 'status',
  launch_on: 'launch day',
  waiting_for: 'waiting for',
  paused: 'paused',
  discount_pct: 'discount',
  amount: 'amount',
  price: 'price',
};

function describeRow(h: any): string {
  const who = h.who || 'System';
  const target = h.name ? `${h.name}: ` : '';
  const ch = h.changes;
  if (ch && typeof ch === 'object') {
    const parts: string[] = [];
    for (const [k, v] of Object.entries(ch)) {
      if (v && typeof v === 'object' && ('from' in v || 'to' in v)) {
        const val = v as { from?: unknown; to?: unknown };
        const label = FIELD_NAMES[k] || k.replace(/_/g, ' ');
        const fromStr = val.from == null || val.from === '' ? 'empty' : String(val.from);
        const toStr = val.to == null || val.to === '' ? 'empty' : String(val.to);
        if (/^[0-9a-f-]{36}$/i.test(fromStr) || /^[0-9a-f-]{36}$/i.test(toStr)) {
          parts.push(`updated ${label}`);
        } else {
          parts.push(`changed ${label} from ${fromStr} to ${toStr}`);
        }
      }
    }
    if (parts.length > 0) {
      return `${who} — ${target}${parts.join(', ')}`;
    }
  }
  return `${who} — ${target}${h.action || 'updated'}`;
}

export default function HistoryClient({
  initial,
  team,
}: {
  initial: any;
  team: any[];
}) {
  const [page, setPage] = useState(1);
  const [who, setWho] = useState('');

  const isDefault = page === 1 && !who;
  const { data, error, refresh } = useList<any>(
    'settings.history',
    { page, ...(who ? { who } : {}) },
    isDefault ? initial : undefined
  );

  const rows: any[] = data?.rows ?? [];

  return (
    <div className="lp">
      <ErrorBanner error={error} onRetry={refresh} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>History</h1>
          <p className="mu sm">Recent changes across the workspace</p>
        </div>
        <Select
          className="sel"
          style={{ width: 180 }}
          aria-label="Filter by person"
          value={who}
          onChange={(e) => {
            setWho(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Everyone</option>
          {team.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </Select>
      </div>

      <div style={{ marginBottom: 14 }}>
        <SettingsTabs />
      </div>

      <section key={page} className="card lp-list" style={{ padding: '4px 16px' }}>
        {rows.length === 0 ? (
          <Empty title="No history found" />
        ) : (
          rows.map((h) => (
            <div key={h.id} className="li">
              <div className="grow">
                <p>{describeRow(h)}</p>
              </div>
              <span className="mu sm">
                <Day value={h.at} variant="long" />
              </span>
            </div>
          ))
        )}
      </section>

      <Pager
        page={page}
        total={rows.length === 25 ? page * 25 + 1 : (page - 1) * 25 + rows.length}
        onPage={setPage}
      />
    </div>
  );
}
