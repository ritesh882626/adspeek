'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { SafeClientPortalPayload } from '@/lib/crm/client-portal';
import { formatHumanDate } from '@/lib/crm/format';
import { CrmBadge, QuietToast } from '@/components/crm/ui';

export function ClientHomeClient({
  data,
  section = 'home',
}: {
  data: SafeClientPortalPayload;
  section?: 'home' | 'payments' | 'files' | 'requests';
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reqText, setReqText] = useState('');
  const [paidRef, setPaidRef] = useState('');
  const [designComment, setDesignComment] = useState('');
  const [colName, setColName] = useState('');
  const [colEmail, setColEmail] = useState('');

  const project = data.projects[0];

  const postAction = async (payload: Record<string, unknown>, msg: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/client/home', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Could not save');
        return;
      }
      setToast(msg);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/client/logout', { method: 'POST' });
    router.push('/client/login');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 md:py-10 flex flex-col gap-5">
      {/* Header + Portal nav */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-crm-border pb-4">
        <div>
          <span className="text-base font-semibold tracking-tight">adspeek</span>
          <div className="text-xs text-crm-muted">Signed in as {data.contactName}</div>
        </div>
        <nav className="flex items-center gap-1.5 flex-wrap">
          {[
            { id: 'home', href: '/client', label: 'Home' },
            { id: 'payments', href: '/client/payments', label: 'Payments' },
            { id: 'files', href: '/client/files', label: 'Files' },
            { id: 'requests', href: '/client/requests', label: 'Requests' },
          ].map((nav) => (
            <Link
              key={nav.id}
              href={nav.href}
              className={`min-h-[40px] px-3 rounded-xl text-xs font-medium inline-flex items-center border ${
                section === nav.id ? 'bg-crm-ink text-white border-crm-ink' : 'bg-white border-crm-border text-crm-ink'
              }`}
            >
              {nav.label}
            </Link>
          ))}
          <button type="button" onClick={handleLogout} className="min-h-[40px] px-3 text-xs text-crm-muted underline cursor-pointer">
            Sign out
          </button>
        </nav>
      </header>

      {error && <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800">{error}</div>}

      {/* 1. Business, stage & launch date */}
      {project && (
        <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold m-0">{data.business}</h1>
            <div className="text-xs text-crm-muted mt-1">
              Target launch: {project.launchDate && project.launchDate !== 'TBD' ? formatHumanDate(project.launchDate) : 'we will confirm the date soon'}
            </div>
          </div>
          <CrmBadge tone="accent">{project.stage}</CrmBadge>
        </div>
      )}

      {project && project.paused && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-950">
          <strong>Paused:</strong> {project.doingNow}
        </div>
      )}

      {/* Home & section-specific views */}
      {(section === 'home' || section === 'files') && project && (
        <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold m-0">What we need from you</h2>
            {data.uploadFolder && (
              <a
                href={data.uploadFolder}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-3 rounded-xl bg-crm-ink text-white text-xs font-medium inline-flex items-center"
              >
                Open Drive upload folder
              </a>
            )}
          </div>
          {project.todo.length === 0 ? (
            <p className="text-sm text-crm-muted m-0">Nothing waiting from you right now.</p>
          ) : (
            project.todo.map((t) => (
              <div key={t.no} className="flex items-center justify-between gap-3 py-2 border-b border-crm-border/50 last:border-0 text-sm">
                <div>
                  <div className="font-medium">{t.item}</div>
                  <div className="text-xs text-crm-muted">Asked {formatHumanDate(t.askedOn)} · {t.status}</div>
                </div>
                {t.status !== 'Sent by client' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => postAction({ action: 'todoSent', quoteNo: project.quoteNo, no: t.no }, 'Marked as sent')}
                    className="min-h-[40px] shrink-0 whitespace-nowrap px-3 rounded-xl border border-crm-border text-xs font-medium cursor-pointer"
                  >
                    Done
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {section === 'home' && project && (
        <div className="bg-white border border-crm-border rounded-2xl p-5">
          <h2 className="text-sm font-semibold m-0 mb-1">What we are doing now</h2>
          <p className="text-sm text-crm-muted m-0">{project.doingNow}</p>
        </div>
      )}

      {/* 4. Approval card when waiting */}
      {section === 'home' && project?.waitingDesign && (
        <div className="bg-white border border-crm-accent/40 rounded-2xl p-5 flex flex-col gap-3">
          <h2 className="text-sm font-semibold m-0">Design version {project.waitingDesign.version} waiting for review</h2>
          <a href={project.waitingDesign.link} target="_blank" rel="noopener noreferrer" className="text-sm text-crm-accentDark underline">
            Open design link →
          </a>
          {data.canApprove ? (
            <div className="flex flex-col gap-2">
              <input
                value={designComment}
                onChange={(e) => setDesignComment(e.target.value)}
                placeholder="Optional feedback or change notes…"
                className="min-h-[40px] rounded-xl border border-crm-border px-3 text-sm"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => postAction({ action: 'designDecide', quoteNo: project.quoteNo, decision: 'approve', comment: designComment }, 'Design approved')}
                  className="min-h-[44px] px-4 rounded-xl bg-crm-ink text-white text-xs font-medium cursor-pointer"
                >
                  Approve design v{project.waitingDesign.version}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => postAction({ action: 'designDecide', quoteNo: project.quoteNo, decision: 'changes', comment: designComment }, 'Changes requested')}
                  className="min-h-[44px] px-4 rounded-xl border border-crm-border text-xs font-medium cursor-pointer"
                >
                  Ask for changes
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-crm-muted m-0">Only the main approver can approve designs.</p>
          )}
        </div>
      )}

      {/* 5. Payments */}
      {(section === 'home' || section === 'payments') && (
        <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-3">
          <h2 className="text-sm font-semibold m-0">Payments</h2>
          {data.payments.map((p) => (
            <div key={p.paymentId} className="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-crm-border/50 last:border-0 text-sm">
              <div>
                <div className="font-medium">{p.payment} ({p.dueWhen})</div>
                <div className="text-xs text-crm-muted font-mono">
                  Paid ₹{p.received.toLocaleString('en-IN')} of ₹{p.amount.toLocaleString('en-IN')} · {p.status}
                </div>
              </div>
              {p.balance > 0 && p.status !== 'Client says paid' && (
                <div className="flex items-center gap-2">
                  <input
                    value={paidRef}
                    onChange={(e) => setPaidRef(e.target.value)}
                    placeholder="UTR / ref"
                    className="w-28 min-h-[38px] rounded-lg border border-crm-border px-2 text-xs font-mono"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => postAction({ action: 'reportPaid', paymentId: p.paymentId, reference: paidRef }, 'Sent to accounts to verify')}
                    className="min-h-[38px] px-3 rounded-xl border border-crm-border text-xs font-medium cursor-pointer"
                  >
                    I have paid
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 7. Ask for a change or report a problem */}
      {(section === 'home' || section === 'requests') && project && (
        <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-3">
          <h2 className="text-sm font-semibold m-0">Ask for a change or report a problem</h2>
          <div className="flex gap-2">
            <input
              value={reqText}
              onChange={(e) => setReqText(e.target.value)}
              placeholder="Describe what you need…"
              className="flex-1 min-h-[44px] rounded-xl border border-crm-border px-3 text-sm"
            />
            <button
              type="button"
              disabled={busy || !reqText.trim()}
              onClick={() => {
                postAction({ action: 'addRequest', quoteNo: project.quoteNo, text: reqText.trim() }, 'Request submitted');
                setReqText('');
              }}
              className="min-h-[44px] px-4 rounded-xl bg-crm-ink text-white text-xs font-medium cursor-pointer"
            >
              Send request
            </button>
          </div>
          {project.requests.map((r) => (
            <div key={r.id} className="text-xs border-b border-crm-border/40 pb-2 last:border-0 flex justify-between">
              <span>{r.text}</span>
              <span className="text-crm-muted">{r.status}</span>
            </div>
          ))}
        </div>
      )}

      {/* Colleague access for main approver */}
      {section === 'home' && data.canApprove && (
        <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-3">
          <h2 className="text-sm font-semibold m-0">Team contacts on your portal</h2>
          <div className="flex flex-wrap gap-2">
            <input value={colName} onChange={(e) => setColName(e.target.value)} placeholder="Colleague name" className="min-h-[40px] rounded-xl border border-crm-border px-3 text-sm" />
            <input value={colEmail} onChange={(e) => setColEmail(e.target.value)} placeholder="colleague@brand.com" className="min-h-[40px] rounded-xl border border-crm-border px-3 text-sm" />
            <button
              type="button"
              disabled={busy || !colName.trim() || !colEmail.trim()}
              onClick={() => {
                postAction({ action: 'addColleague', colleagueName: colName.trim(), colleagueEmail: colEmail.trim() }, 'Colleague added');
                setColName('');
                setColEmail('');
              }}
              className="min-h-[40px] px-4 rounded-xl border border-crm-border text-xs font-medium cursor-pointer"
            >
              Add colleague
            </button>
          </div>
        </div>
      )}

      <QuietToast message={toast} />
    </div>
  );
}
