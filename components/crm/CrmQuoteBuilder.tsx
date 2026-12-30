'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import type {
  CrmClient,
  CrmLead,
  CrmQuote,
  CrmQuoteItem,
  CrmQuotePaymentPart,
  CrmRole,
  CrmSettingsData,
} from '@/lib/crm/data/types';
import { computePaymentSchedule } from '@/lib/quote/workspace';
import { CopyLinkButton } from './QuoteActionsClient';
import { CrmBadge } from './ui';

export function CrmQuoteBuilder({
  role,
  settings,
  leads,
  clients,
  initialLead,
  initialRevise,
  initialUpgrade,
}: {
  role: CrmRole;
  settings: CrmSettingsData;
  leads: CrmLead[];
  clients: CrmClient[];
  initialLead?: CrmLead | null;
  initialRevise?: CrmQuote | null;
  initialUpgrade?: CrmQuote | null;
}) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [leadId, setLeadId] = useState<string>(initialLead?.leadId || '');
  const [reviseNo, setReviseNo] = useState<string>(initialRevise?.quoteNo || '');
  const [upgradeNo, setUpgradeNo] = useState<string>(initialUpgrade?.quoteNo || '');

  const [clientName, setClientName] = useState(initialRevise?.clientName || initialLead?.name || '');
  const [business, setBusiness] = useState(initialRevise?.business || initialLead?.business || '');
  const [email, setEmail] = useState(initialRevise?.email || initialLead?.email || '');
  const [whatsapp, setWhatsapp] = useState(initialRevise?.whatsapp || initialLead?.whatsapp || '+91 ');

  // Revise loads every saved line without dropping any
  const [items, setItems] = useState<CrmQuoteItem[]>(
    initialRevise ? initialRevise.items.map((i) => ({ ...i })) : []
  );
  const [customItemName, setCustomItemName] = useState('');
  const [customItemPrice, setCustomItemPrice] = useState('5000');
  const [customItemBilling, setCustomItemBilling] = useState<'One-time' | 'Monthly' | 'Setup'>('One-time');

  const [discountPct, setDiscountPct] = useState(initialRevise?.discountPct || 0);
  const [discountNote, setDiscountNote] = useState(initialRevise?.discountNote || '');
  const [gstPct, setGstPct] = useState(initialRevise?.gstPct ?? settings.defaultGst);
  const [planName, setPlanName] = useState(
    initialUpgrade ? 'Full advance' : initialRevise?.paymentPlan || settings.normalPlan
  );
  const [customMode, setCustomMode] = useState(false);
  const [customParts, setCustomParts] = useState<CrmQuotePaymentPart[]>(
    initialRevise?.payments?.length
      ? initialRevise.payments
      : settings.paymentPlans[0]?.payments || [
          { payment: 'Full advance', share: 100, amount: 0, when: 'On signing', waits: 'Yes' },
        ]
  );
  const [workingDays, setWorkingDays] = useState(initialRevise?.workingDays || 15);
  const [extraDays, setExtraDays] = useState(5);
  const [clientRequest, setClientRequest] = useState(initialRevise?.clientRequest || initialLead?.needs || '');
  const [internalNotes, setInternalNotes] = useState(initialRevise?.internalNotes || '');

  const serviceNames = useMemo(() => Array.from(new Set(settings.services.filter((s) => s.active).map((s) => s.service))), [settings.services]);
  const [serviceTab, setServiceTab] = useState(serviceNames[0] || '');
  const [find, setFind] = useState('');
  const shownServices = settings.services.filter(
    (s) => s.active && (find.trim() ? `${s.name} ${s.service}`.toLowerCase().includes(find.trim().toLowerCase()) : s.service === serviceTab)
  );

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ quoteNo: string; token: string; total: number } | null>(null);

  // Totals: payment plan covers one-time + setup only; monthly is separate
  const oneTimeSum = items.filter((i) => i.billing === 'One-time').reduce((a, i) => a + i.amount * i.quantity, 0);
  const setupSum = items.filter((i) => i.billing === 'Setup').reduce((a, i) => a + i.amount * i.quantity, 0);
  const monthlySum = items.filter((i) => i.billing === 'Monthly').reduce((a, i) => a + i.amount * i.quantity, 0);
  const netOneTime = Math.round((oneTimeSum + setupSum) * (1 - discountPct / 100));
  const gstAmt = Math.round((netOneTime * gstPct) / 100);
  const totalWithGst = netOneTime + gstAmt;

  const activeRows = useMemo(() => {
    if (customMode) return customParts;
    return settings.paymentPlans.find((p) => p.name === planName)?.payments || customParts;
  }, [customMode, customParts, planName, settings.paymentPlans]);

  const schedule = useMemo(
    () => computePaymentSchedule(totalWithGst, activeRows),
    [totalWithGst, activeRows]
  );

  const aboveSalesLimit = discountPct > settings.largestDiscount && role !== 'Owner';
  const needsDiscountReason = discountPct > settings.freeDiscount && !discountNote.trim();

  const toggleCatalogueItem = (svcItem: CrmSettingsData['services'][number]) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.itemId === svcItem.itemId);
      if (idx >= 0) return prev.filter((_, k) => k !== idx);
      return [
        ...prev,
        {
          itemId: svcItem.itemId,
          service: svcItem.service,
          item: svcItem.name,
          detail: '',
          billing: svcItem.billing,
          quantity: 1,
          listPrice: svcItem.price,
          amount: svcItem.price,
        },
      ];
    });
  };

  const handleSend = async () => {
    if (!schedule.isValid) {
      setError(schedule.error || 'Payment parts must add up to 100%.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/crm/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: crypto.randomUUID(),
          client: upgradeNo ? undefined : { name: clientName, business, email, whatsapp },
          items,
          leadId: leadId || undefined,
          reviseQuoteNo: reviseNo || undefined,
          parentQuoteNo: upgradeNo || undefined,
          type: upgradeNo ? 'Upgrade' : 'New',
          discountPct,
          discountNote,
          gstPct,
          currency: 'INR',
          paymentPlan: customMode ? 'Custom' : planName,
          payments: activeRows.map((r, idx) => ({
            ...r,
            amount: r.amount > 0 ? r.amount : 0,
            computedAmount: schedule.computedAmounts[idx],
          })),
          workingDays: upgradeNo ? undefined : workingDays,
          extraDays: upgradeNo ? extraDays : undefined,
          clientRequest,
          internalNotes,
        }),
      });
      const json = (await res.json()) as { ok: boolean; quoteNo?: string; token?: string; total?: number; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Failed to save quote.');
        return;
      }
      setResult({ quoteNo: json.quoteNo || '', token: json.token || '', total: json.total || totalWithGst });
    } catch {
      setError('Network error.');
    } finally {
      setBusy(false);
    }
  };

  if (result) {
    return (
      <div className="bg-white border border-crm-border rounded-2xl p-6 max-w-2xl flex flex-col gap-4">
        <CrmBadge tone="ok">Quote created</CrmBadge>
        <h1 className="text-xl font-semibold m-0">
          {result.quoteNo} — ₹{result.total.toLocaleString('en-IN')}
        </h1>
        <p className="text-sm text-crm-muted m-0">
          Private client approval link:{' '}
          <Link href={`/q/${result.token}`} className="font-mono text-crm-accentDark underline">
            open it
          </Link>
        </p>
        <div className="flex gap-3">
          <CopyLinkButton path={`/q/${result.token}`} label="Copy client link" />
          <Link href={`/crm/quotes/${result.quoteNo}`} className="min-h-[44px] px-4 rounded-xl bg-crm-ink text-white text-sm font-medium inline-flex items-center">
            View quote
          </Link>
          <Link href="/crm/quotes" className="min-h-[44px] px-4 rounded-xl border border-crm-border text-sm font-medium inline-flex items-center">
            All quotes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 max-w-4xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-crm-ink m-0">
            {reviseNo ? `Revise ${reviseNo}` : upgradeNo ? `Upgrade ${upgradeNo}` : 'New CRM quote'}
          </h1>
          <p className="text-xs text-crm-muted mt-0.5 m-0">Step {step} of 4</p>
        </div>
        <div className="flex gap-1.5">
          {([1, 2, 3, 4] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(s)}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-medium border cursor-pointer ${
                step === s ? 'bg-crm-ink text-white border-crm-ink' : 'bg-white border-crm-border text-crm-ink'
              }`}
            >
              {s}. {['Who', 'What', 'Price & payment', 'Check & send'][s - 1]}
            </button>
          ))}
        </div>
      </div>

      {/* Step 1: Who */}
      {step === 1 && (
        <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium">
              Pick from lead (optional)
              <select
                value={leadId}
                onChange={(e) => {
                  const id = e.target.value;
                  setLeadId(id);
                  const found = leads.find((l) => l.leadId === id);
                  if (found) {
                    setClientName(found.name);
                    setBusiness(found.business);
                    setEmail(found.email);
                    setWhatsapp(found.whatsapp);
                    setClientRequest(found.needs);
                  }
                }}
                className="min-h-[44px] rounded-xl border border-crm-border px-3 text-sm bg-white"
              >
                <option value="">— Manual / blank —</option>
                {leads.map((l) => (
                  <option key={l.leadId} value={l.leadId}>
                    {l.leadId} · {l.business || l.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium">
              Upgrade existing client (optional)
              <select
                value={upgradeNo}
                onChange={(e) => setUpgradeNo(e.target.value)}
                className="min-h-[44px] rounded-xl border border-crm-border px-3 text-sm bg-white"
              >
                <option value="">— None —</option>
                {clients.flatMap((c) =>
                  c.projects.map((p) => (
                    <option key={p} value={p}>
                      {p} · {c.business}
                    </option>
                  ))
                )}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium">
              Client name
              <input value={clientName} onChange={(e) => setClientName(e.target.value)} className="min-h-[44px] rounded-xl border border-crm-border px-3 text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium">
              Business name
              <input value={business} onChange={(e) => setBusiness(e.target.value)} className="min-h-[44px] rounded-xl border border-crm-border px-3 text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium">
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="min-h-[44px] rounded-xl border border-crm-border px-3 text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium">
              WhatsApp
              <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="min-h-[44px] rounded-xl border border-crm-border px-3 text-sm" />
            </label>
          </div>

          <button type="button" onClick={() => setStep(2)} className="self-end min-h-[44px] px-5 rounded-xl bg-crm-ink text-white text-sm font-medium cursor-pointer">
            Next: What →
          </button>
        </div>
      )}

      {/* Step 2: What */}
      {step === 2 && (
        <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-4">
          <h2 className="text-sm font-semibold m-0">Services &amp; packages (from Settings)</h2>
          <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search all items…" aria-label="Search all items" className="min-h-[44px] rounded-xl border border-crm-border px-3 text-sm" />
          {!find.trim() && (
            <div className="flex flex-wrap gap-2">
              {serviceNames.map((n) => {
                const count = items.filter((i) => i.service === n).length;
                return (
                  <button key={n} type="button" onClick={() => setServiceTab(n)} className={`min-h-[40px] px-3 rounded-xl text-xs font-medium border cursor-pointer ${serviceTab === n ? 'bg-crm-ink text-white border-crm-ink' : 'bg-white border-crm-border'}`}>
                    {n}{count > 0 ? ` (${count})` : ''}
                  </button>
                );
              })}
            </div>
          )}
          {shownServices.length === 0 && <p className="text-sm text-crm-muted m-0">No item matches. Add it as a custom item instead.</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {shownServices.map((svc) => {
              const selected = items.some((i) => i.itemId === svc.itemId);
              return (
                <button
                  key={svc.itemId}
                  type="button"
                  onClick={() => toggleCatalogueItem(svc)}
                  className={`text-left p-3.5 rounded-xl border text-sm cursor-pointer ${
                    selected ? 'border-crm-ink bg-crm-panel font-medium' : 'border-crm-border bg-white'
                  }`}
                >
                  <div className="flex justify-between gap-2">
                    <span>{svc.name}</span>
                    <span className="font-mono">₹{svc.price.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="text-xs text-crm-muted mt-0.5">{svc.service} · {svc.billing}</div>
                </button>
              );
            })}
          </div>

          <div className="border-t border-crm-border pt-4 flex flex-wrap gap-2 items-end">
            <label className="flex-1 min-w-[180px] flex flex-col gap-1 text-xs font-medium">
              Custom item
              <input value={customItemName} onChange={(e) => setCustomItemName(e.target.value)} placeholder="Custom deliverable" className="min-h-[44px] rounded-xl border border-crm-border px-3 text-sm" />
            </label>
            <label className="w-28 flex flex-col gap-1 text-xs font-medium">
              Price (₹)
              <input type="number" value={customItemPrice} onChange={(e) => setCustomItemPrice(e.target.value)} className="min-h-[44px] rounded-xl border border-crm-border px-3 text-sm font-mono" />
            </label>
            <button
              type="button"
              onClick={() => {
                if (!customItemName.trim()) return;
                setItems((prev) => [
                  ...prev,
                  {
                    itemId: `custom-${Date.now()}`,
                    service: 'Custom',
                    item: customItemName.trim(),
                    detail: 'Custom item',
                    billing: customItemBilling,
                    quantity: 1,
                    listPrice: Number(customItemPrice || 0),
                    amount: Number(customItemPrice || 0),
                  },
                ]);
                setCustomItemName('');
              }}
              className="min-h-[44px] px-4 rounded-xl border border-crm-border text-sm font-medium cursor-pointer"
            >
              + Add custom
            </button>
          </div>

          <div className="sticky bottom-0 -mx-5 -mb-5 px-5 py-3 bg-white border-t border-crm-border rounded-b-2xl flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm">
            {items.length} {items.length === 1 ? 'item' : 'items'} · ₹{(oneTimeSum + setupSum).toLocaleString('en-IN')}
            {monthlySum > 0 ? ` + ₹${monthlySum.toLocaleString('en-IN')}/month` : ''}
          </span>
          <button type="button" disabled={items.length === 0} onClick={() => setStep(3)} className="min-h-[44px] px-5 rounded-xl bg-crm-ink text-white text-sm font-medium cursor-pointer disabled:opacity-50">
            Next: Price &amp; payment →
          </button>
          </div>
        </div>
      )}

      {/* Step 3: Price & payment */}
      {step === 3 && (
        <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            {items.map((it, idx) => (
              <div key={idx} className="flex items-center justify-between gap-3 text-sm border-b border-crm-border/50 pb-2">
                <span className="flex-1 min-w-0">{it.item} ({it.billing})</span>
                <label className="flex items-center gap-1.5 text-xs text-crm-muted">
                  Qty
                  <input
                    type="number"
                    min={1}
                    value={it.quantity}
                    onChange={(e) => {
                      const q = Math.max(1, Math.floor(Number(e.target.value || 1)));
                      setItems((prev) => prev.map((x, k) => (k === idx ? { ...x, quantity: q } : x)));
                    }}
                    className="w-16 min-h-[40px] rounded-lg border border-crm-border px-2 text-sm text-crm-ink"
                  />
                </label>
                <input
                  type="number"
                  aria-label={`Price of ${it.item}`}
                  value={it.amount}
                  onChange={(e) => {
                    const val = Number(e.target.value || 0);
                    setItems((prev) => prev.map((x, k) => (k === idx ? { ...x, amount: val } : x)));
                  }}
                  className="w-28 min-h-[40px] rounded-lg border border-crm-border px-2.5 text-right font-mono"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium">
              Discount %
              <input type="number" value={discountPct} onChange={(e) => setDiscountPct(Number(e.target.value || 0))} className="min-h-[44px] rounded-xl border border-crm-border px-3 font-mono" />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium">
              GST %
              <input type="number" value={gstPct} onChange={(e) => setGstPct(Number(e.target.value || 0))} className="min-h-[44px] rounded-xl border border-crm-border px-3 font-mono" />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium">
              {upgradeNo ? 'Extra days' : 'Working days'}
              <input
                type="number"
                value={upgradeNo ? extraDays : workingDays}
                onChange={(e) => (upgradeNo ? setExtraDays(Number(e.target.value || 0)) : setWorkingDays(Number(e.target.value || 15)))}
                className="min-h-[44px] rounded-xl border border-crm-border px-3 font-mono"
              />
            </label>
          </div>

          {discountPct > settings.freeDiscount && (
            <label className="flex flex-col gap-1 text-xs font-medium">
              Discount reason (required above {settings.freeDiscount}%)
              <input value={discountNote} onChange={(e) => setDiscountNote(e.target.value)} className="min-h-[44px] rounded-xl border border-crm-border px-3 text-sm" />
            </label>
          )}

          <div className="border-t border-crm-border pt-4 flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              {settings.paymentPlans.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    setCustomMode(false);
                    setPlanName(p.name);
                  }}
                  className={`min-h-[40px] px-3 rounded-xl text-xs font-medium border cursor-pointer ${
                    !customMode && planName === p.name ? 'bg-crm-ink text-white border-crm-ink' : 'bg-white border-crm-border'
                  }`}
                >
                  {p.name}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setCustomMode(true)}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-medium border cursor-pointer ${
                  customMode ? 'bg-crm-ink text-white border-crm-ink' : 'bg-white border-crm-border'
                }`}
              >
                Custom
              </button>
            </div>

            {customMode && (
              <div className="flex flex-col gap-2">
                {customParts.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-3 gap-2">
                    <input value={row.payment} onChange={(e) => setCustomParts((p) => p.map((r, k) => (k === idx ? { ...r, payment: e.target.value } : r)))} className="min-h-[40px] rounded-lg border border-crm-border px-2.5 text-xs" />
                    <input type="number" value={row.share} onChange={(e) => setCustomParts((p) => p.map((r, k) => (k === idx ? { ...r, share: Number(e.target.value || 0), amount: 0 } : r)))} className="min-h-[40px] rounded-lg border border-crm-border px-2.5 text-xs font-mono" />
                    <input value={row.when} onChange={(e) => setCustomParts((p) => p.map((r, k) => (k === idx ? { ...r, when: e.target.value } : r)))} className="min-h-[40px] rounded-lg border border-crm-border px-2.5 text-xs" />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setCustomParts((p) => [...p, { payment: `Part ${p.length + 1}`, share: 0, amount: 0, when: 'Before transfer', waits: 'Yes' }])}
                  className="self-start text-xs underline cursor-pointer"
                >
                  + Add part
                </button>
              </div>
            )}

            <div className="text-xs font-mono text-crm-muted">
              Split total: {schedule.shareSum}% of 100% · One-time + setup: ₹{totalWithGst.toLocaleString('en-IN')}
              {monthlySum > 0 ? ` · Monthly (separate): ₹${monthlySum.toLocaleString('en-IN')}/mo` : ''}
            </div>
            {!schedule.isValid && <div className="text-xs text-red-700">{schedule.error}</div>}
          </div>

          <button type="button" onClick={() => setStep(4)} className="self-end min-h-[44px] px-5 rounded-xl bg-crm-ink text-white text-sm font-medium cursor-pointer">
            Next: Check &amp; send →
          </button>
        </div>
      )}

      {/* Step 4: Check & send */}
      {step === 4 && (
        <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-4">
          <h2 className="text-sm font-semibold m-0">Client preview before sending</h2>
          <div className="bg-crm-panel border border-crm-border rounded-xl p-4 text-sm flex flex-col gap-2">
            <div><strong>Recipient:</strong> {clientName} ({email})</div>
            <div><strong>Items:</strong> {items.length} · <strong>One-time + setup:</strong> ₹{totalWithGst.toLocaleString('en-IN')}</div>
            {monthlySum > 0 && <div><strong>Monthly:</strong> ₹{monthlySum.toLocaleString('en-IN')}/mo</div>}
            <div><strong>Parts:</strong> {activeRows.map((r, i) => `${r.payment} ₹${(schedule.computedAmounts[i] || 0).toLocaleString('en-IN')}`).join(' · ')}</div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium">
              What the client asked for (shown on quote)
              <textarea value={clientRequest} onChange={(e) => setClientRequest(e.target.value)} rows={2} className="rounded-xl border border-crm-border p-2.5 text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium">
              Internal notes (never shown to client)
              <textarea value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} rows={2} className="rounded-xl border border-crm-border p-2.5 text-sm" />
            </label>
          </div>

          {error && <div role="alert" className="text-xs text-red-700">{error}</div>}

          <button
            type="button"
            disabled={busy || !schedule.isValid || needsDiscountReason}
            onClick={handleSend}
            className="min-h-[48px] rounded-xl bg-crm-ink text-white text-sm font-semibold hover:bg-black disabled:opacity-50 cursor-pointer"
          >
            {busy ? 'Creating…' : aboveSalesLimit ? 'Ask the owner' : 'Create quote & private link'}
          </button>
        </div>
      )}
    </div>
  );
}
