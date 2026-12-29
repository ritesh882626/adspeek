'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { QuietToast } from './ui';

export function ExpensesClient() {
  const router = useRouter();
  const [item, setItem] = useState('');
  const [category, setCategory] = useState('Software');
  const [amount, setAmount] = useState('');
  const [quoteNo, setQuoteNo] = useState('');
  const [vendor, setVendor] = useState('');
  const [gstClaimable, setGstClaimable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item.trim() || Number(amount) <= 0) return;
    setBusy(true);
    try {
      const res = await fetch('/api/crm/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: crypto.randomUUID(),
          item: item.trim(),
          category,
          amount: Number(amount),
          quoteNo: quoteNo.trim(),
          vendor: vendor.trim(),
          gstClaimable,
        }),
      });
      if (res.ok) {
        setItem('');
        setAmount('');
        setQuoteNo('');
        setToast('Expense saved');
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleAdd} className="bg-white border border-crm-border rounded-2xl p-5 flex flex-wrap gap-3 items-end">
      <label className="flex-1 min-w-[160px] flex flex-col gap-1 text-xs font-medium">
        Item
        <input value={item} onChange={(e) => setItem(e.target.value)} required placeholder="App / contractor / ads" className="min-h-[42px] rounded-xl border border-crm-border px-3 text-sm" />
      </label>
      <label className="w-32 flex flex-col gap-1 text-xs font-medium">
        Category
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="min-h-[42px] rounded-xl border border-crm-border px-2.5 text-sm bg-white">
          <option value="Software">Software</option>
          <option value="Freelancer">Freelancer</option>
          <option value="Ads">Ads</option>
          <option value="Other">Other</option>
        </select>
      </label>
      <label className="w-28 flex flex-col gap-1 text-xs font-medium">
        Amount (₹)
        <input type="number" required value={amount} onChange={(e) => setAmount(e.target.value)} className="min-h-[42px] rounded-xl border border-crm-border px-3 text-sm font-mono" />
      </label>
      <label className="w-36 flex flex-col gap-1 text-xs font-medium">
        Quote # (optional)
        <input value={quoteNo} onChange={(e) => setQuoteNo(e.target.value)} placeholder="TESTQ-..." className="min-h-[42px] rounded-xl border border-crm-border px-3 text-sm font-mono" />
      </label>
      <label className="flex items-center gap-2 text-xs min-h-[42px]">
        <input type="checkbox" checked={gstClaimable} onChange={(e) => setGstClaimable(e.target.checked)} />
        GST claimable
      </label>
      <button type="submit" disabled={busy} className="min-h-[42px] px-4 rounded-xl bg-crm-ink text-white text-xs font-medium cursor-pointer">
        {busy ? 'Saving…' : 'Add expense'}
      </button>
      <QuietToast message={toast} />
    </form>
  );
}
