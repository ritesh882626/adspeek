'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { CrmLead } from '@/lib/crm/data/types';
import { QuietToast } from './ui';

export function LeadActionsClient({ lead }: { lead: CrmLead }) {
  const router = useRouter();
  const [status, setStatus] = useState(lead.status);
  const [lostReason, setLostReason] = useState(lead.lostReason || '');
  const [noteText, setNoteText] = useState('');
  const [noteType, setNoteType] = useState<'Call' | 'WhatsApp' | 'Note'>('WhatsApp');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const handleSaveStatus = async () => {
    if ((status === 'Lost' || status === 'Junk') && !lostReason.trim()) {
      setError('Lost or Junk requires a reason.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/crm/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save',
          requestId: crypto.randomUUID(),
          data: { leadId: lead.leadId, status, lostReason },
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Could not update lead.');
        return;
      }
      setToast('Lead updated');
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleLogNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/crm/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'log',
          requestId: crypto.randomUUID(),
          leadId: lead.leadId,
          type: noteType,
          text: noteText.trim(),
        }),
      });
      if (res.ok) {
        setNoteText('');
        setToast('Note added');
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold m-0">Actions</h2>
        <Link
          href={`/crm/quotes/new?leadId=${encodeURIComponent(lead.leadId)}`}
          className="min-h-[40px] px-4 rounded-xl bg-crm-ink text-white text-xs font-medium inline-flex items-center"
        >
          Create quote from lead
        </Link>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1 text-xs font-medium">
          Status
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="min-h-[40px] rounded-xl border border-crm-border px-3 text-sm bg-white"
          >
            {['New', 'Contacted', 'Qualified', 'Meeting booked', 'Quote sent', 'Won', 'Lost', 'Junk'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>

        {(status === 'Lost' || status === 'Junk') && (
          <label className="flex-1 min-w-[200px] flex flex-col gap-1 text-xs font-medium">
            Reason (required)
            <input
              value={lostReason}
              onChange={(e) => setLostReason(e.target.value)}
              placeholder="Why was this lost or junk?"
              className="min-h-[40px] rounded-xl border border-crm-border px-3 text-sm"
            />
          </label>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={handleSaveStatus}
          className="min-h-[40px] px-4 rounded-xl border border-crm-border bg-crm-panel hover:bg-white text-xs font-medium cursor-pointer"
        >
          Save status
        </button>
      </div>

      <form onSubmit={handleLogNote} className="border-t border-crm-border pt-4 flex flex-wrap gap-2">
        <select
          value={noteType}
          onChange={(e) => setNoteType(e.target.value as 'Call' | 'WhatsApp' | 'Note')}
          className="min-h-[40px] rounded-xl border border-crm-border px-3 text-xs bg-white"
        >
          <option value="WhatsApp">WhatsApp</option>
          <option value="Call">Call</option>
          <option value="Note">Note</option>
        </select>
        <input
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Log call, WhatsApp message, or follow-up note…"
          className="flex-1 min-w-[200px] min-h-[40px] rounded-xl border border-crm-border px-3 text-sm"
        />
        <button
          type="submit"
          disabled={busy}
          className="min-h-[40px] px-4 rounded-xl bg-crm-ink text-white text-xs font-medium cursor-pointer"
        >
          Log note
        </button>
      </form>

      {error && <div role="alert" className="text-xs text-red-700">{error}</div>}
      <QuietToast message={toast} />
    </div>
  );
}
