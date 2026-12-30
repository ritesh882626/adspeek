'use client';

import { useMemo, useState } from 'react';
import {
  Drawer,
  ErrorBanner,
  SearchBox,
  Select,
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
  const [sec, setSec] = useState('');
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

  const services = Array.from(new Set(items.map((i) => i.service as string)));
  const [pickSvc, setPickSvc] = useState<string>(services[0] ?? '');
  const groups = useMemo(() => {
    const map = new Map<string, any[]>();
    for (const i of filtered) { if (!q.trim() && i.service !== pickSvc) continue; const g = q.trim() ? `${i.service} · ${i.section || 'Other'}` : i.section || 'Other'; map.set(g, [...(map.get(g) ?? []), i]); }
    return [...map.entries()];
  }, [filtered, pickSvc, q]);
  const [it, setIt] = useState<any>(null);

  async function saveItem(e: React.FormEvent) {
    e.preventDefault();
    const was = items.find((x) => x.id === it.id); const set: any = {};
    for (const k of ['name', 'service', 'section', 'description', 'billing'] as const) if ((it[k] ?? '').trim() !== (was[k] ?? '')) set[k] = (it[k] ?? '').trim() || null;
    if (Number(it.price) !== Number(was.price)) set.price = Number(it.price);
    if (it.active !== was.active) set.active = it.active;
    if (!Object.keys(set).length) { setIt(null); return; }
    const res = await run('price.edit', { id: it.id, version: Number(was.version), set });
    if (res.ok) { show('Saved. Old quotes keep their price'); setIt(null); await refresh(); }
  }

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(price);
    if (!name.trim() || !Number.isFinite(num)) return;
    const res = await run('price.add', {
      service: svc.trim(),
      section: sec.trim() || null,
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
        <SearchBox label="Search prices" placeholder="Search item or service..." value={q} onChange={setQ} />
      </div>

      {!q.trim() ? <div className="fx" style={{ gap: 6, marginBottom: 12 }}>{services.map((x) => <button key={x} type="button" className={`tab brd${pickSvc === x ? ' on' : ''}`} aria-pressed={pickSvc === x} onClick={() => setPickSvc(x)}>{x} <span className="n sm">{items.filter((i) => i.service === x).length}</span></button>)}</div> : null}

      <div className="a lp-row" style={{ alignItems: 'flex-start' }}>
        <section className="card lp-list" style={{ padding: 0 }}>
          {groups.map(([g, list]) => (
            <div key={g}>
              <p className="sm" style={{ fontWeight: 600, padding: '12px 16px 4px', position: 'sticky', top: 0, background: '#FFFFFF' }}>{g} <span className="mu n">{list.length}</span></p>
              {list.map((x) => (
                <button key={x.id} type="button" className="li rowb" style={{ opacity: x.active ? 1 : 0.55 }} onClick={() => setIt({ ...x, price: String(Number(x.price)) })}>
                  <span className="grow" style={{ minWidth: 0 }}><strong style={{ fontWeight: 600 }}>{x.name}</strong>{x.description ? <span className="mu sm" style={{ display: 'block' }}>{x.description}</span> : null}</span>
                  {!x.active ? <Stage value="Off" /> : null}
                  <span style={{ textAlign: 'right' }}><strong className="n">{formatMoney(x.price)}</strong><span className="mu sm" style={{ display: 'block' }}>{x.billing}</span></span>
                </button>
              ))}
            </div>
          ))}
          {!groups.length ? <p className="mu" style={{ padding: 16 }}>Nothing found.</p> : null}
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
            <input id="pa-svc" className="inp" list="pa-svcs" required value={svc} onChange={(e) => setSvc(e.target.value)} />
            <datalist id="pa-svcs">{services.map((x) => <option key={x} value={x} />)}</datalist>
          </div>
          <div className="fld">
            <label htmlFor="pa-sec">Group inside the service</label>
            <input id="pa-sec" className="inp" list="pa-secs" placeholder="Sell more" value={sec} onChange={(e) => setSec(e.target.value)} />
            <datalist id="pa-secs">{Array.from(new Set(items.filter((i) => i.service === svc).map((i) => i.section).filter(Boolean))).map((x) => <option key={x} value={x} />)}</datalist>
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
              <Select
                id="pa-bl"
                className="sel"
                value={billing}
                onChange={(e) => setBilling(e.target.value as any)}
              >
                <option value="One-time">One-time</option>
                <option value="Setup">Setup</option>
                <option value="Monthly">Monthly</option>
              </Select>
            </div>
          </div>
        </form>
      </Drawer>

      <Drawer open={!!it} onClose={() => setIt(null)} title="Change item" footer={<><button type="button" className="btn" onClick={() => setIt(null)}>Cancel</button><button type="submit" form="c2-pe" className="btn bk" disabled={saving}>Save</button></>}>
        {it ? (
          <form id="c2-pe" onSubmit={saveItem} className="col" style={{ gap: 12 }}>
            <div className="fld"><label htmlFor="pe-n">Name</label><input id="pe-n" className="inp" required value={it.name} onChange={(e) => setIt({ ...it, name: e.target.value })} /></div>
            <div className="g2">
              <div className="fld"><label htmlFor="pe-p">Price in rupees</label><input id="pe-p" className="inp n" inputMode="numeric" required value={it.price} onChange={(e) => setIt({ ...it, price: e.target.value.replace(/\D/g, '') })} /></div>
              <div className="fld"><label htmlFor="pe-b">Paid</label><Select id="pe-b" value={it.billing} onChange={(e) => setIt({ ...it, billing: e.target.value })}><option value="One-time">One time</option><option value="Setup">Setup</option><option value="Monthly">Each month</option></Select></div>
              <div className="fld"><label htmlFor="pe-s">Service</label><Select id="pe-s" value={it.service} onChange={(e) => setIt({ ...it, service: e.target.value })}>{services.map((x) => <option key={x} value={x}>{x}</option>)}</Select></div>
              <div className="fld"><label htmlFor="pe-g">Group</label><input id="pe-g" className="inp" list="pe-gs" value={it.section ?? ''} onChange={(e) => setIt({ ...it, section: e.target.value })} /><datalist id="pe-gs">{Array.from(new Set(items.filter((i) => i.service === it.service).map((i) => i.section).filter(Boolean))).map((x) => <option key={x} value={x} />)}</datalist></div>
            </div>
            <div className="fld"><label htmlFor="pe-d">What the client gets (shown in the papers)</label><textarea id="pe-d" className="txa" value={it.description ?? ''} onChange={(e) => setIt({ ...it, description: e.target.value })} /></div>
            <label className="fx" style={{ gap: 8 }}><input type="checkbox" checked={it.active} onChange={(e) => setIt({ ...it, active: e.target.checked })} /><span>Can be used in new quotes</span></label>
          </form>
        ) : null}
      </Drawer>
    </div>
  );
}
