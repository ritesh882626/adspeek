'use client';

import { useMemo, useState } from 'react';
import {
  Drawer,
  ErrorBanner,
  Stage,
  formatMoney,
  useList,
  useSave,
  useToast,
} from '../ui';
import { SettingsTabs } from './SettingsTabs';

export default function PricesClient({ initial }: { initial: any }) {
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  const { data, refresh } = useList<any>('settings.prices', {}, initial);

  const items: any[] = data?.items ?? initial?.items ?? [];
  const settingsRows: any[] = data?.settings ?? initial?.settings ?? [];

  const getSetting = (k: string) =>
    settingsRows.find((s) => s.key === k)?.value ?? '';

  const [q, setQ] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [svc, setSvc] = useState('Shopify store');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [billing, setBilling] = useState<'One-time' | 'Setup' | 'Monthly'>('One-time');

  const [gstPct, setGstPct] = useState(String(getSetting('gst_pct') ?? '0'));
  const [salesGoal, setSalesGoal] = useState(String(getSetting('sales_goal_month') || '150000'));
  const [researchGoal, setResearchGoal] = useState(String(getSetting('research_goal_day') || '15'));
  const [quoteDays, setQuoteDays] = useState(String(getSetting('quote_valid_days') || '14'));

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter(
      (i) =>
        i.name?.toLowerCase().includes(s) ||
        i.service?.toLowerCase().includes(s) ||
        i.section?.toLowerCase().includes(s)
    );
  }, [items, q]);

  async function toggleActive(it: any) {
    const res = await run('price.edit', {
      id: it.id,
      version: Number(it.version),
      active: !it.active,
    });
    if (res.ok) {
      show(it.active ? 'Turned off (old quotes keep their price)' : 'Turned on');
      await refresh();
    }
  }

  async function editPrice(it: any) {
    const next = window.prompt(`New price for ${it.name} (₹):`, String(it.price));
    if (next === null) return;
    const num = Number(next);
    if (!Number.isFinite(num) || num < 0) return;
    const res = await run('price.edit', {
      id: it.id,
      version: Number(it.version),
      price: num,
    });
    if (res.ok) {
      show('Price updated');
      await refresh();
    }
  }

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(price);
    if (!name.trim() || !Number.isFinite(num)) return;
    const res = await run('price.add', {
      service: svc.trim(),
      name: name.trim(),
      price: num,
      billing,
    });
    if (res.ok) {
      setAddOpen(false);
      setName('');
      setPrice('');
      show('Price item added');
      await refresh();
    }
  }

  async function saveSetting(key: string, value: string | number) {
    const res = await run('setting.save', { key, value } as any);
    if (res.ok) {
      show('Saved');
      await refresh();
    }
  }

  return (
    <div className="lp">
      <ErrorBanner error={error} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>Prices & rules</h1>
          <p className="mu sm">Old quotes keep their price when you change anything here.</p>
        </div>
        <button type="button" className="btn bk" onClick={() => setAddOpen(true)}>
          + Add item
        </button>
      </div>

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <SettingsTabs />
        <input
          type="search"
          className="inp"
          style={{ width: 220 }}
          aria-label="Search prices"
          placeholder="Search item or service..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="a lp-row" style={{ alignItems: 'flex-start' }}>
        <section className="card lp-list" style={{ padding: 0 }}>
          {filtered.map((it) => (
            <div key={it.id} className="li" style={{ padding: '11px 16px', opacity: it.active ? 1 : 0.55 }}>
              <div className="grow">
                <p style={{ fontWeight: 600 }}>{it.name}</p>
                <p className="mu sm">
                  {it.service}
                  {it.section ? ` · ${it.section}` : ''} · {it.billing}
                </p>
              </div>
              <button
                type="button"
                className="btn"
                onClick={() => void editPrice(it)}
              >
                {formatMoney(it.price)}
              </button>
              <button
                type="button"
                className="btn"
                disabled={saving}
                onClick={() => void toggleActive(it)}
              >
                <Stage value={it.active ? 'Active' : 'Off'} tone={it.active ? 'good' : ''} />
              </button>
            </div>
          ))}
        </section>

        <section className="card col" style={{ gap: 12 }}>
          <h2>Business rules</h2>
          <div className="fld">
            <label htmlFor="st-gst">GST %</label>
            <div className="fx" style={{ gap: 6 }}>
              <input
                id="st-gst"
                type="number"
                className="inp grow"
                value={gstPct}
                onChange={(e) => setGstPct(e.target.value)}
              />
              <button
                type="button"
                className="btn"
                onClick={() => void saveSetting('gst_pct', Number(gstPct))}
              >
                Save
              </button>
            </div>
          </div>

          <div className="fld">
            <label htmlFor="st-sg">Monthly sales goal (₹)</label>
            <div className="fx" style={{ gap: 6 }}>
              <input
                id="st-sg"
                type="number"
                className="inp grow"
                value={salesGoal}
                onChange={(e) => setSalesGoal(e.target.value)}
              />
              <button
                type="button"
                className="btn"
                onClick={() => void saveSetting('sales_goal_month', Number(salesGoal))}
              >
                Save
              </button>
            </div>
          </div>

          <div className="fld">
            <label htmlFor="st-rg">Daily research goal</label>
            <div className="fx" style={{ gap: 6 }}>
              <input
                id="st-rg"
                type="number"
                className="inp grow"
                value={researchGoal}
                onChange={(e) => setResearchGoal(e.target.value)}
              />
              <button
                type="button"
                className="btn"
                onClick={() => void saveSetting('research_goal_day', Number(researchGoal))}
              >
                Save
              </button>
            </div>
          </div>

          <div className="fld">
            <label htmlFor="st-qd">Quote valid days</label>
            <div className="fx" style={{ gap: 6 }}>
              <input
                id="st-qd"
                type="number"
                className="inp grow"
                value={quoteDays}
                onChange={(e) => setQuoteDays(e.target.value)}
              />
              <button
                type="button"
                className="btn"
                onClick={() => void saveSetting('quote_valid_days', Number(quoteDays))}
              >
                Save
              </button>
            </div>
          </div>
        </section>
      </div>

      <Drawer
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add price item"
        footer={
          <>
            <button type="button" className="btn" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button
              type="submit"
              form="c2-price-add"
              className="btn bk"
              disabled={saving || !name.trim() || !price}
            >
              Add item
            </button>
          </>
        }
      >
        <form id="c2-price-add" onSubmit={addItem} className="col" style={{ gap: 12 }}>
          <div className="fld">
            <label htmlFor="pa-svc">Service</label>
            <input
              id="pa-svc"
              className="inp"
              required
              value={svc}
              onChange={(e) => setSvc(e.target.value)}
            />
          </div>
          <div className="fld">
            <label htmlFor="pa-name">Item name</label>
            <input
              id="pa-name"
              className="inp"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="a b" style={{ marginBottom: 0 }}>
            <div className="fld">
              <label htmlFor="pa-pr">Price (₹)</label>
              <input
                id="pa-pr"
                type="number"
                className="inp"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div className="fld">
              <label htmlFor="pa-bl">Billing</label>
              <select
                id="pa-bl"
                className="sel"
                value={billing}
                onChange={(e) => setBilling(e.target.value as any)}
              >
                <option value="One-time">One-time</option>
                <option value="Setup">Setup</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>
          </div>
        </form>
      </Drawer>
    </div>
  );
}
