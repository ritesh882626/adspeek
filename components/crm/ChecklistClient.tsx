'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CRM_STEP_STATUSES, isStepFinished, type CrmChecklistItem, type CrmStepStatus } from '@/lib/crm/data/types';
import { formatHumanDate } from '@/lib/crm/format';

export function ChecklistClient({
  quoteNo,
  title,
  items,
  editable,
  showOwner,
}: {
  quoteNo: string;
  title: string;
  items: CrmChecklistItem[];
  editable: 'all' | 'build' | 'none';
  showOwner?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showDone, setShowDone] = useState(false);

  const open = items.filter((c) => !isStepFinished(c.status));
  const finished = items.filter((c) => isStepFinished(c.status));

  const save = async (no: string, status: CrmStepStatus) => {
    setBusy(no);
    setError(null);
    try {
      const res = await fetch('/api/crm/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quoteNo, requestId: crypto.randomUUID(), action: 'checklist', no, status }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Could not save');
        return;
      }
      router.refresh();
    } catch {
      setError('Could not save. Check your connection.');
    } finally {
      setBusy(null);
    }
  };

  const row = (c: CrmChecklistItem) => {
    const canEdit = editable === 'all' || (editable === 'build' && ['Antigravity', 'Developer'].includes(c.owner));
    const meta = [
      showOwner ? c.owner : '',
      c.askedOn && c.status === 'Waiting' ? `Asked ${formatHumanDate(c.askedOn)}, ${c.daysWaiting} ${c.daysWaiting === 1 ? 'day' : 'days'}` : '',
      c.blocksLaunch ? '' : 'Does not block launch',
    ].filter(Boolean);
    return (
      <div key={c.no} className="flex items-start justify-between gap-3 py-2.5 border-b border-crm-border/50 last:border-0 text-sm">
        <div className="min-w-0">
          <div className="font-medium">{c.item}</div>
          {meta.length > 0 && <div className="text-xs text-crm-muted mt-0.5">{meta.join(' · ')}</div>}
          {c.notes && <div className="text-xs text-crm-muted mt-0.5 break-words">{c.notes}</div>}
        </div>
        {canEdit ? (
          <select
            aria-label={`Status of ${c.item}`}
            value={c.status}
            disabled={busy !== null}
            onChange={(e) => save(c.no, e.target.value as CrmStepStatus)}
            className="min-h-[44px] shrink-0 rounded-xl border border-crm-border bg-white px-2 text-xs"
          >
            {CRM_STEP_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        ) : (
          <span className="shrink-0 text-xs text-crm-muted pt-0.5">{c.status}</span>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white border border-crm-border rounded-2xl p-5">
      <div className="flex items-center justify-between gap-2 mb-2">
        <h2 className="text-sm font-semibold m-0">{title}</h2>
        <span className="text-xs text-crm-muted">{open.length} open</span>
      </div>
      {open.length === 0 && <p className="text-sm text-crm-muted m-0">Nothing open.</p>}
      {open.map(row)}
      {finished.length > 0 && (
        <button type="button" onClick={() => setShowDone(!showDone)} className="min-h-[44px] text-xs underline cursor-pointer text-crm-muted">
          {showDone ? 'Hide finished' : `Show ${finished.length} finished`}
        </button>
      )}
      {showDone && finished.map(row)}
      {error && <div role="alert" className="text-xs text-red-700 mt-2">{error}</div>}
    </div>
  );
}
