'use client';

import { newId } from '@/lib/crm2/client';
import { Select, formatMoney } from '../ui';

export interface PayPart { key: string; name: string; share: string; gate: 'None' | 'Start' | 'Build' | 'Support' }
const P = (name: string, share: number, gate: PayPart['gate']): PayPart => ({ key: newId(), name, share: String(share), gate });
export const PRESETS: Record<string, () => PayPart[]> = {
  '25 / 50 / 25': () => [P('To start', 25, 'Start'), P('Design approved', 50, 'Build'), P('Before launch', 25, 'Support')],
  '50 / 50': () => [P('To start', 50, 'Start'), P('Before launch', 50, 'Support')],
  'All at start': () => [P('Full payment', 100, 'Start')],
};
export const WHEN: Record<PayPart['gate'], string> = { Start: 'Before we start', Build: 'When the design is approved', Support: 'Before launch', None: 'Later, I set the date' };

export function PartsEditor({ parts, total, onChange }: { parts: PayPart[]; total: number; onChange: (p: PayPart[]) => void }) {
  const sum = parts.reduce((s, p) => s + (Number(p.share) || 0), 0); const ok = Math.abs(sum - 100) < 0.001;
  const set = (k: string, x: Partial<PayPart>) => onChange(parts.map((p) => (p.key === k ? { ...p, ...x } : p)));
  const amount = (i: number) => (i === parts.length - 1 && ok ? total - parts.slice(0, -1).reduce((s, p) => s + Math.round((total * (Number(p.share) || 0)) / 100), 0) : Math.round((total * (Number(parts[i].share) || 0)) / 100));
  return (
    <section className="card col" style={{ gap: 10 }}>
      <h2>How they pay</h2>
      <div className="fx" style={{ gap: 6 }}>{Object.keys(PRESETS).map((k) => <button key={k} type="button" className={`tab brd${parts.map((p) => p.share).join(' / ') === (k === 'All at start' ? '100' : k) ? ' on' : ''}`} onClick={() => onChange(PRESETS[k]())}>{k}</button>)}</div>
      {parts.map((p, i) => (
        <div key={p.key} className="qln">
          <div className="fx nw" style={{ gap: 6 }}>
            <input className="inp grow" style={{ minWidth: 0 }} aria-label={`Part ${i + 1} name`} value={p.name} onChange={(e) => set(p.key, { name: e.target.value })} />
            <input className="inp n" style={{ width: 58, textAlign: 'right' }} inputMode="decimal" aria-label={`Part ${i + 1} percent`} value={p.share} onChange={(e) => set(p.key, { share: e.target.value.replace(/[^\d.]/g, '') })} /><span>%</span>
            <button type="button" className="btn ic" aria-label={`Remove part ${i + 1}`} disabled={parts.length === 1} onClick={() => onChange(parts.filter((x) => x.key !== p.key))}>×</button>
          </div>
          <div className="fx nw" style={{ gap: 8, marginTop: 6 }}>
            <Select aria-label={`Part ${i + 1}, when`} style={{ flex: 1, minWidth: 0 }} value={p.gate} onChange={(e) => set(p.key, { gate: e.target.value as PayPart['gate'] })}>{(Object.keys(WHEN) as PayPart['gate'][]).map((g) => <option key={g} value={g}>{WHEN[g]}</option>)}</Select>
            <span className="n" style={{ fontWeight: 600, minWidth: 74, textAlign: 'right' }}>{formatMoney(amount(i))}</span>
          </div>
        </div>
      ))}
      <div className="fx sb">
        <button type="button" className="btn" disabled={parts.length >= 6} onClick={() => onChange([...parts, P(`Payment ${parts.length + 1}`, Math.max(0, Math.round((100 - sum) * 100) / 100), 'None')])}>+ Add a part</button>
        <span className="sm n" style={{ color: ok ? '#0F5132' : '#8A1C10', fontWeight: 600 }}>{ok ? 'Together 100%' : `Together ${sum}%, must be 100%`}</span>
      </div>
    </section>
  );
}
