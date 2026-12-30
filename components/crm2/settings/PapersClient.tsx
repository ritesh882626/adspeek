'use client';

import { useState } from 'react';
import { ErrorBanner, useSave, useToast } from '../ui';
import { SettingsTabs } from './SettingsTabs';

const FIELDS = [
  ['company_address', 'Address', 'Shows under "From"'],
  ['company_phone', 'Phone', 'Empty = not shown'],
  ['gst_number', 'GST number', 'Empty = not shown'],
  ['sign_name', 'Who signs for adspeek', 'Your full name, on proposals and agreements'],
  ['upi_id', 'UPI ID', 'Makes the payment QR code. Empty = no QR code'],
  ['upi_name', 'Name on the UPI account', 'The client sees this name when paying'],
] as const;
type Key = (typeof FIELDS)[number][0];

export default function PapersClient({ initial }: { initial: any }) {
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  const start = Object.fromEntries(FIELDS.map(([k]) => [k, String((initial?.settings ?? []).find((s: any) => s.key === k)?.value ?? '')])) as Record<Key, string>;
  const [was, setWas] = useState(start);
  const [now, setNow] = useState(start);
  const changed = FIELDS.map(([k]) => k).filter((k) => now[k].trim() !== was[k]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    for (const key of changed) {
      const value = now[key].trim();
      const r = await run('setting.save', { key, value: value || null } as any);
      if (!r.ok) return;
      setWas((w) => ({ ...w, [key]: value })); setNow((n) => ({ ...n, [key]: value }));
    }
    show('Saved');
  }
  return (
    <div>
      <ErrorBanner error={error} onDismiss={clearError} />
      <h1 style={{ marginBottom: 14 }}>Papers</h1>
      <div style={{ marginBottom: 14 }}><SettingsTabs /></div>
      <form onSubmit={save} className="card col" style={{ gap: 14, maxWidth: 560 }}>
        <p className="mu">These details show on quotations, proposals, agreements and invoices. Signed agreements keep the old details.</p>
        {FIELDS.map(([k, l, h]) => (
          <div className="fld" key={k}>
            <label htmlFor={`pp-${k}`}>{l}</label>
            <input id={`pp-${k}`} className="inp" value={now[k]} aria-describedby={`pp-${k}-h`} onChange={(e) => setNow({ ...now, [k]: e.target.value })} />
            <span id={`pp-${k}-h`} className="mu sm">{h}</span>
          </div>
        ))}
        <div><button type="submit" className="btn bk" disabled={saving || changed.length === 0}>{saving ? 'Saving...' : 'Save'}</button></div>
      </form>
    </div>
  );
}
