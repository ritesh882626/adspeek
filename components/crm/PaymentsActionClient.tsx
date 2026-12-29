'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CrmPayment } from '@/lib/crm/data/types';
import { ConfirmDialog, QuietToast } from './ui';

export function PaymentsActionClient({ payments }: { payments: CrmPayment[] }) {
  const router = useRouter();
  const unpaid = payments.filter((p) => p.balance > 0 && p.status !== 'Cancelled');
  const [selectedIds, setSelectedIds] = useState<string[]>(unpaid[0] ? [unpaid[0].paymentId] : []);
  const [amount, setAmount] = useState(unpaid[0] ? String(unpaid[0].balance) : '');
  const [method, setMethod] = useState('UPI');
  const [reference, setReference] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  if (unpaid.length === 0) return null;

  const selectedParts = unpaid.filter((p) => selectedIds.includes(p.paymentId));
  const totalSelectedBalance = selectedParts.reduce((a, p) => a + p.balance, 0);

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

  return (
    <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-4">
      <h2 className="text-sm font-semibold m-0">Record payment (single or multi-part transfer)</h2>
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
      <QuietToast message={toast} />
    </div>
  );
}
