'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CrmPayment } from '@/lib/crm/data/types';
import { ConfirmDialog, QuietToast } from './ui';

export function PaymentsActionClient({ payments }: { payments: CrmPayment[] }) {
  const router = useRouter();
  const unpaid = payments.filter((p) => p.balance > 0 && p.status !== 'Cancelled' && p.status !== 'Not agreed');
  const [selectedIds, setSelectedIds] = useState<string[]>(unpaid[0] ? [unpaid[0].paymentId] : []);
  const [amount, setAmount] = useState(unpaid[0] ? String(unpaid[0].balance) : '');
  const [method, setMethod] = useState('UPI');
  const [reference, setReference] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const claims = payments.filter((p) => p.status === 'Client says paid');
  const paidForRefund = payments.filter((p) => p.received > 0);
  const [refundMode, setRefundMode] = useState(false);
  const [refundPartId, setRefundPartId] = useState(paidForRefund[0]?.paymentId || '');
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [dismissedClaims, setDismissedClaims] = useState<string[]>([]);

  if (unpaid.length === 0 && claims.length === 0 && paidForRefund.length === 0) return null;

  const selectedParts = unpaid.filter((p) => selectedIds.includes(p.paymentId));
  const totalSelectedBalance = selectedParts.reduce((a, p) => a + p.balance, 0);

  let splitRem = Number(amount || 0);
  const splitPreview = selectedParts.map((p) => {
    const take = Math.min(p.balance, Math.max(0, splitRem));
    splitRem -= take;
    return { paymentId: p.paymentId, label: `${p.business} · ${p.payment}`, take, after: p.balance - take };
  });

  const togglePart = (id: string) => {
    const next = selectedIds.includes(id)
      ? selectedIds.filter((x) => x !== id)
      : [...selectedIds, id];
    setSelectedIds(next);
    const nextSum = unpaid.filter((p) => next.includes(p.paymentId)).reduce((a, p) => a + p.balance, 0);
    setAmount(String(nextSum));
  };

  const handleRecord = async () => {
    setBusy(true);
    setError(null);
    try {
      const numericTotal = Number(amount || 0);
      let remaining = numericTotal;
      const parts = selectedParts.map((p) => {
        const take = Math.min(p.balance, Math.max(0, remaining));
        remaining -= take;
        return { paymentId: p.paymentId, amount: take };
      }).filter((p) => p.amount > 0);

      const res = await fetch('/api/crm/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: crypto.randomUUID(),
          parts,
          date,
          method,
          reference,
        }),
      });
      const json = (await res.json()) as { ok: boolean; receiptNo?: string; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Could not record payment');
        return;
      }
      setConfirmOpen(false);
      setReference('');
      setToast(`Recorded (${json.receiptNo || 'ok'})`);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleClaimConfirm = async (p: CrmPayment) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/crm/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: crypto.randomUUID(),
          parts: [{ paymentId: p.paymentId, amount: p.balance }],
          date,
          method: 'UPI',
          reference: p.clientClaimRef || 'Client claim',
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Could not verify payment');
        return;
      }
      setToast('Confirmed in bank and recorded');
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleRefund = async () => {
    if (!refundPartId || Number(refundAmount) <= 0 || !refundReason.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/crm/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: crypto.randomUUID(),
          parts: [{ paymentId: refundPartId, amount: -Math.abs(Number(refundAmount)) }],
          date,
          method,
          reference: reference || `REF-${Date.now()}`,
          reason: refundReason.trim(),
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Could not issue refund');
        return;
      }
      setRefundAmount('');
      setRefundReason('');
      setRefundMode(false);
      setToast('Refund credit note issued');
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {claims.filter((c) => !dismissedClaims.includes(c.paymentId)).length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col gap-2">
          <div className="text-sm font-semibold text-amber-950">Client says paid — check bank</div>
          {claims
            .filter((c) => !dismissedClaims.includes(c.paymentId))
            .map((c) => (
              <div key={c.paymentId} className="flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 py-1.5 border-b border-amber-200/60 last:border-0">
                <span>
                  <strong>{c.business}</strong> · {c.payment} (₹{c.balance.toLocaleString('en-IN')}) · Ref: {c.clientClaimRef || '—'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleClaimConfirm(c)}
                    className="min-h-[34px] px-3 rounded-lg bg-emerald-700 text-white font-medium cursor-pointer"
                  >
                    It is in the bank
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setDismissedClaims((prev) => [...prev, c.paymentId]);
                      setToast('Marked not found in bank');
                    }}
                    className="min-h-[34px] px-3 rounded-lg border border-amber-300 bg-white text-amber-950 font-medium cursor-pointer"
                  >
                    Not found
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}

      <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold m-0">
            {refundMode ? 'Issue refund (credit note)' : 'Record payment (single or multi-part transfer)'}
          </h2>
          {paidForRefund.length > 0 && (
            <button
              type="button"
              onClick={() => setRefundMode((v) => !v)}
              className="min-h-[34px] px-3 rounded-lg border border-crm-border text-xs font-medium cursor-pointer"
            >
              {refundMode ? 'Back to record payment' : 'Refund'}
            </button>
          )}
        </div>

        {refundMode ? (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1 text-xs font-medium">
                Payment part
                <select value={refundPartId} onChange={(e) => setRefundPartId(e.target.value)} className="min-h-[40px] rounded-xl border border-crm-border px-3 text-sm bg-white">
                  {paidForRefund.map((p) => (
                    <option key={p.paymentId} value={p.paymentId}>
                      {p.business} · {p.payment} (received ₹{p.received.toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium">
                Refund amount (₹)
                <input type="number" value={refundAmount} onChange={(e) => setRefundAmount(e.target.value)} className="min-h-[40px] rounded-xl border border-crm-border px-3 font-mono text-sm" />
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium">
                Reason
                <input value={refundReason} onChange={(e) => setRefundReason(e.target.value)} placeholder="Why refunding?" className="min-h-[40px] rounded-xl border border-crm-border px-3 text-sm" />
              </label>
            </div>
            {error && <div role="alert" className="text-xs text-red-700">{error}</div>}
            <button
              type="button"
              disabled={busy || !refundPartId || Number(refundAmount) <= 0 || !refundReason.trim()}
              onClick={handleRefund}
              className="self-start min-h-[42px] px-4 rounded-xl bg-red-700 text-white text-xs font-medium cursor-pointer disabled:opacity-40"
            >
              Issue refund credit note
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
        {unpaid.map((p) => {
          const on = selectedIds.includes(p.paymentId);
          return (
            <button
              key={p.paymentId}
              type="button"
              onClick={() => togglePart(p.paymentId)}
              className={`min-h-[40px] px-3 rounded-xl border text-xs font-medium cursor-pointer ${
                on ? 'bg-crm-ink text-white border-crm-ink' : 'bg-crm-panel border-crm-border text-crm-ink'
              }`}
            >
              {p.business} · {p.payment} (₹{p.balance.toLocaleString('en-IN')})
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <label className="flex flex-col gap-1 text-xs font-medium">
          Amount (₹)
          <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="min-h-[44px] rounded-xl border border-crm-border px-3 font-mono text-sm" />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium">
          Method
          <select value={method} onChange={(e) => setMethod(e.target.value)} className="min-h-[44px] rounded-xl border border-crm-border px-3 text-sm bg-white">
            <option value="UPI">UPI</option>
            <option value="Bank transfer">Bank transfer</option>
            <option value="Razorpay">Razorpay</option>
            <option value="Cash">Cash</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium">
          Reference / UTR
          <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="UTR / txn id" className="min-h-[44px] rounded-xl border border-crm-border px-3 text-sm font-mono" />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium">
          Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="min-h-[44px] rounded-xl border border-crm-border px-3 text-sm font-mono" />
        </label>
      </div>

      {splitPreview.length > 0 && Number(amount) > 0 && (
        <div className="bg-crm-panel border border-crm-border rounded-xl p-3 text-xs flex flex-col gap-1">
          <div className="font-medium text-crm-ink">Split preview</div>
          {splitPreview.map((s) => (
            <div key={s.paymentId} className="flex justify-between text-crm-muted">
              <span>{s.label}</span>
              <span className="font-mono">₹{s.take.toLocaleString('en-IN')} (left: ₹{s.after.toLocaleString('en-IN')})</span>
            </div>
          ))}
        </div>
      )}

      {error && <div role="alert" className="text-xs text-red-700">{error}</div>}

      <button
        type="button"
        disabled={selectedParts.length === 0 || Number(amount) <= 0 || Number(amount) > totalSelectedBalance}
        onClick={() => setConfirmOpen(true)}
        className="self-start min-h-[44px] px-5 rounded-xl bg-crm-ink text-white text-sm font-medium disabled:opacity-40 cursor-pointer"
      >
        Preview &amp; record payment
      </button>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm payment receipt"
        message={`This will record ₹${Number(amount || 0).toLocaleString('en-IN')} across ${selectedParts.length} part(s), issue an invoice, email the client, and open any waiting stage.`}
        confirmLabel="Record payment"
        busy={busy}
        onConfirm={handleRecord}
        onCancel={() => setConfirmOpen(false)}
      />
      </>
      )}
      <QuietToast message={toast} />
    </div>
    </div>
  );
}
