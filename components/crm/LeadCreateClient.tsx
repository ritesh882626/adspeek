'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { QuietToast } from './ui';

export function LeadCreateClient() {
  const router = useRouter();
  const [openMode, setOpenMode] = useState<'none' | 'manual' | 'whatsapp'>('none');
  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [needs, setNeeds] = useState('Shopify store');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/crm/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: crypto.randomUUID(),
          name: name.trim(),
          business: business.trim(),
          whatsapp: whatsapp.trim(),
          email: email.trim(),
          needs: needs.trim(),
          notes: notes.trim(),
          source: openMode === 'whatsapp' ? 'WhatsApp' : 'Manual',
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Could not add lead');
        return;
      }
      setOpenMode('none');
      setName('');
      setBusiness('');
      setWhatsapp('');
      setEmail('');
      setNotes('');
      setToast('Lead added');
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setOpenMode(openMode === 'whatsapp' ? 'none' : 'whatsapp')}
          className="min-h-[38px] px-3.5 rounded-xl border border-crm-border bg-white text-xs font-medium text-crm-ink hover:bg-crm-panel cursor-pointer"
        >
          Add from WhatsApp
        </button>
        <button
          type="button"
          onClick={() => setOpenMode(openMode === 'manual' ? 'none' : 'manual')}
          className="min-h-[38px] px-3.5 rounded-xl bg-crm-ink text-white text-xs font-medium cursor-pointer"
        >
          Add lead
        </button>
      </div>

      {openMode !== 'none' && (
        <form onSubmit={handleSubmit} className="bg-white border border-crm-border rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="flex flex-col gap-1 text-xs font-medium">
            Name *
            <input value={name} onChange={(e) => setName(e.target.value)} required className="min-h-[38px] rounded-xl border border-crm-border px-3 text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium">
            Business
            <input value={business} onChange={(e) => setBusiness(e.target.value)} className="min-h-[38px] rounded-xl border border-crm-border px-3 text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium">
            WhatsApp
            <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="min-h-[38px] rounded-xl border border-crm-border px-3 text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium">
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="min-h-[38px] rounded-xl border border-crm-border px-3 text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium">
            Needs
            <input value={needs} onChange={(e) => setNeeds(e.target.value)} className="min-h-[38px] rounded-xl border border-crm-border px-3 text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium">
            {openMode === 'whatsapp' ? 'WhatsApp message' : 'Notes'}
            <input value={notes} onChange={(e) => setNotes(e.target.value)} className="min-h-[38px] rounded-xl border border-crm-border px-3 text-sm" />
          </label>
          <div className="sm:col-span-3 flex items-center justify-end gap-2">
            {error && <span className="text-xs text-red-700 mr-auto">{error}</span>}
            <button type="button" onClick={() => setOpenMode('none')} className="min-h-[36px] px-3 rounded-lg border border-crm-border text-xs cursor-pointer">
              Cancel
            </button>
            <button type="submit" disabled={busy} className="min-h-[36px] px-4 rounded-lg bg-crm-ink text-white text-xs font-medium cursor-pointer disabled:opacity-50">
              {busy ? 'Saving…' : 'Save lead'}
            </button>
          </div>
        </form>
      )}
      <QuietToast message={toast} />
    </div>
  );
}
