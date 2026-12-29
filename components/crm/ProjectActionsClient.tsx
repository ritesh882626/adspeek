'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CrmChecklistItem, CrmPayment, CrmProject, CrmRole } from '@/lib/crm/data/types';
import { ConfirmDialog, CrmBadge, QuietToast } from './ui';

const getNextAllowedSteps = (project: CrmProject): string[] => {
  switch (project.stage) {
    case 'Content':
      return ['Content complete'];
    case 'Design': {
      const latest = project.designs[project.designs.length - 1];
      if (!latest || latest.status === 'Changes requested') return ['Send design'];
      if (latest.status === 'Waiting') return ['Design approved'];
      if (latest.status === 'Approved') return ['Start build'];
      return ['Start build'];
    }
    case 'Build':
      return ['Send preview'];
    case 'Approve':
      return ['Preview approved'];
    case 'Launch':
      return ['Store transferred'];
    case 'Handover':
      return ['Send handover'];
    default:
      return [];
  }
};

export function ProjectActionsClient({
  project,
  payments,
  role,
}: {
  project: CrmProject;
  payments: CrmPayment[];
  role: CrmRole;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [designLink, setDesignLink] = useState('');
  const [changeText, setChangeText] = useState('');
  const [changeType, setChangeType] = useState<'Bug' | 'Included round' | 'Small fix' | 'Paid extra'>('Included round');
  const [changePrice, setChangePrice] = useState('0');
  const [waText, setWaText] = useState('');
  const [overrideReason, setOverrideReason] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelRule, setCancelRule] = useState<'client_cancel' | 'adspeek_fail'>('client_cancel');
  const [missingDraft, setMissingDraft] = useState<string | null>(null);

  const openBlocking = project.checklist.filter((c) => c.blocksLaunch && c.status !== 'Done' && c.status !== 'N/A');
  const unpaidDue = payments.filter((p) => p.balance > 0 && p.status !== 'Cancelled');
  const readyToLaunch = openBlocking.length === 0 && unpaidDue.length === 0 && (project.stage === 'Launch' || project.stage === 'Approve');

  const postProject = async (payload: Record<string, unknown>, msg: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/crm/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quoteNo: project.quoteNo, requestId: crypto.randomUUID(), ...payload }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string; message?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Action failed');
        return;
      }
      setToast(json.message || msg);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const buildMissingDraft = () => {
    const openClient = project.checklist.filter((c) => c.owner === 'Client' && c.status !== 'Done');
    const lines = openClient.map((c) => `- ${c.item} (asked ${c.askedOn}, ${c.daysWaiting}d waiting)`);
    setMissingDraft(
      `Hi ${project.client},\n\nTo keep ${project.business} on track for launch (${project.currentLaunchDate || 'TBD'}), we still need:\n${lines.join('\n') || '- All items received!'}\n\nPlease upload them to your Drive folder: ${project.uploadFolder}`
    );
  };

  const allowedSteps = getNextAllowedSteps(project);
  const totalReceived = payments.reduce((a, p) => a + p.received, 0);

  return (
    <div className="flex flex-col gap-4">
      {/* Readiness + Stage actions */}
      <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">Launch readiness</span>
            <CrmBadge tone={readyToLaunch ? 'ok' : 'warn'}>
              {readyToLaunch ? 'Ready to launch' : `${openBlocking.length} checks · ${unpaidDue.length} unpaid`}
            </CrmBadge>
          </div>
          {role !== 'Developer' && (
            <button
              type="button"
              onClick={buildMissingDraft}
              className="min-h-[38px] px-3 rounded-xl border border-crm-border text-xs font-medium cursor-pointer"
            >
              Draft missing-items email
            </button>
          )}
        </div>

        {role !== 'Developer' && allowedSteps.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {allowedSteps.map((s) => (
              <button
                key={s}
                type="button"
                disabled={busy}
                onClick={() => postProject({ action: 'step', step: s }, s)}
                className="min-h-[42px] px-4 rounded-xl bg-crm-ink text-white text-xs font-medium cursor-pointer disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Quick checklist toggles */}
        <div className="border-t border-crm-border pt-3 flex flex-wrap gap-2">
          {project.checklist.map((c) => (
            <button
              key={c.no}
              type="button"
              disabled={busy}
              onClick={() => {
                const next: CrmChecklistItem['status'] = c.status === 'Done' ? 'Pending' : 'Done';
                postProject({ action: 'checklist', no: c.no, status: next }, `#${c.no} -> ${next}`);
              }}
              className="min-h-[36px] px-3 rounded-lg border border-crm-border bg-crm-panel text-xs cursor-pointer"
            >
              #{c.no} {c.item}: <strong>{c.status}</strong>
            </button>
          ))}
        </div>

        {error && <div role="alert" className="text-xs text-red-700 font-medium">{error}</div>}
      </div>

      {/* Design version + Change request + WhatsApp note */}
      {role !== 'Developer' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-crm-border rounded-2xl p-4 flex flex-col gap-2">
            <div className="text-xs font-semibold">Send design version</div>
            <div className="flex gap-2">
              <input value={designLink} onChange={(e) => setDesignLink(e.target.value)} placeholder="Figma / preview link" className="flex-1 min-h-[40px] rounded-xl border border-crm-border px-3 text-xs" />
              <button
                type="button"
                disabled={busy || !designLink.trim()}
                onClick={() => {
                  postProject({ action: 'design', link: designLink.trim() }, 'Design version sent');
                  setDesignLink('');
                }}
                className="min-h-[40px] px-3 rounded-xl bg-crm-ink text-white text-xs font-medium cursor-pointer"
              >
                Send
              </button>
            </div>
          </div>

          <div className="bg-white border border-crm-border rounded-2xl p-4 flex flex-col gap-2">
            <div className="text-xs font-semibold">Add change request / WhatsApp note</div>
            <div className="flex flex-wrap gap-2">
              <select value={changeType} onChange={(e) => setChangeType(e.target.value as typeof changeType)} className="min-h-[40px] rounded-xl border border-crm-border px-2.5 text-xs bg-white">
                <option value="Included round">Included round</option>
                <option value="Bug">Bug</option>
                <option value="Small fix">Small fix</option>
                <option value="Paid extra">Paid extra</option>
              </select>
              <input value={changeText} onChange={(e) => setChangeText(e.target.value)} placeholder="What was asked?" className="flex-1 min-w-[140px] min-h-[40px] rounded-xl border border-crm-border px-3 text-xs" />
              {changeType === 'Paid extra' && (
                <input type="number" value={changePrice} onChange={(e) => setChangePrice(e.target.value)} placeholder="₹" className="w-20 min-h-[40px] rounded-xl border border-crm-border px-2 text-xs font-mono" />
              )}
              <button
                type="button"
                disabled={busy || !changeText.trim()}
                onClick={() => {
                  postProject({ action: 'change', whatWasAsked: changeText.trim(), changeType, extraPrice: Number(changePrice || 0) }, 'Change recorded');
                  setChangeText('');
                }}
                className="min-h-[40px] px-3 rounded-xl border border-crm-border text-xs font-medium cursor-pointer"
              >
                Add change
              </button>
            </div>
            <div className="flex gap-2 mt-1">
              <input value={waText} onChange={(e) => setWaText(e.target.value)} placeholder="Paste WhatsApp message…" className="flex-1 min-h-[40px] rounded-xl border border-crm-border px-3 text-xs" />
              <button
                type="button"
                disabled={busy || !waText.trim()}
                onClick={() => {
                  postProject({ action: 'message', from: 'WhatsApp', text: waText.trim() }, 'WhatsApp saved');
                  setWaText('');
                }}
                className="min-h-[40px] px-3 rounded-xl border border-crm-border text-xs font-medium cursor-pointer"
              >
                Save note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Owner-only override & cancel */}
      {role === 'Owner' && (
        <div className="bg-white border border-crm-border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[240px]">
            <input value={overrideReason} onChange={(e) => setOverrideReason(e.target.value)} placeholder="Owner override reason (if skipping a gate)…" className="flex-1 min-h-[40px] rounded-xl border border-crm-border px-3 text-xs" />
            <button
              type="button"
              disabled={busy || !overrideReason.trim()}
              onClick={() => postProject({ action: 'override', toStage: 'Build', reason: overrideReason.trim() }, 'Stage overridden')}
              className="min-h-[40px] px-3 rounded-xl border border-crm-border text-xs font-medium cursor-pointer"
            >
              Override to Build
            </button>
          </div>
          <button
            type="button"
            onClick={() => setCancelOpen(true)}
            className="min-h-[40px] px-3 rounded-xl border border-red-200 text-red-700 text-xs font-medium cursor-pointer"
          >
            Cancel project
          </button>
        </div>
      )}

      {missingDraft !== null && (
        <div className="bg-white border border-crm-border rounded-2xl p-4 flex flex-col gap-2">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold">Missing items draft (edit before sending)</span>
            <button type="button" onClick={() => setMissingDraft(null)} className="text-xs underline cursor-pointer">Close</button>
          </div>
          <textarea value={missingDraft} onChange={(e) => setMissingDraft(e.target.value)} rows={6} className="rounded-xl border border-crm-border p-3 text-xs font-mono" />
        </div>
      )}

      {cancelOpen && (
        <div className="bg-red-50/70 border border-red-200 rounded-2xl p-4 flex flex-col gap-3">
          <div className="text-sm font-semibold text-red-900">Cancel project &amp; refund</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="flex flex-col gap-1 font-medium text-red-950">
              Reason (required)
              <input
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Client paused store launch"
                className="min-h-[40px] rounded-xl border border-red-200 bg-white px-3 text-sm"
              />
            </label>
            <label className="flex flex-col gap-1 font-medium text-red-950">
              Refund rule
              <select
                value={cancelRule}
                onChange={(e) => setCancelRule(e.target.value as 'client_cancel' | 'adspeek_fail')}
                className="min-h-[40px] rounded-xl border border-red-200 bg-white px-3 text-sm"
              >
                <option value="client_cancel">Client cancelled — ₹0 credit note</option>
                <option value="adspeek_fail">
                  We could not deliver — 100% credit note (₹{totalReceived.toLocaleString('en-IN')})
                </option>
              </select>
            </label>
          </div>
          <div className="flex items-center gap-2 justify-end">
            <button type="button" onClick={() => setCancelOpen(false)} className="min-h-[38px] px-3 rounded-xl border border-crm-border bg-white text-xs cursor-pointer">
              Keep project
            </button>
            <button
              type="button"
              disabled={busy || !cancelReason.trim()}
              onClick={() => {
                postProject({ action: 'cancel', reason: cancelReason.trim(), refundRule: cancelRule }, 'Project cancelled');
                setCancelOpen(false);
              }}
              className="min-h-[38px] px-4 rounded-xl bg-red-700 text-white text-xs font-medium cursor-pointer disabled:opacity-50"
            >
              Confirm cancel
            </button>
          </div>
        </div>
      )}

      <QuietToast message={toast} />
    </div>
  );
}
