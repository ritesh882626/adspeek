'use client';

import React, { useState } from 'react';
import type { CrmQuote } from '@/lib/crm/data/types';
import { formatHumanDateWithYear } from '@/lib/crm/format';
import { CrmBadge } from './ui';

export function QuoteAcceptClient({
  token,
  status,
  quote,
}: {
  token: string;
  status: 'active' | 'accepted' | 'outdated' | 'expired' | 'invalid';
  quote: CrmQuote;
}) {
  const [name, setName] = useState(quote.clientName || '');
  const [email, setEmail] = useState(quote.email || '');
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ quoteNo: string; version: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !agreed) {
      setError('Type your full name and tick the agreement box.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/q/${encodeURIComponent(token)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), agreed }),
      });
      const json = (await res.json()) as { ok: boolean; quoteNo?: string; version?: number; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Could not accept quote.');
        return;
      }
      setDone({ quoteNo: json.quoteNo || quote.quoteNo, version: json.version || quote.version });
    } catch {
      setError('Network error.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 md:py-12 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <span className="text-lg font-semibold tracking-tight">adspeek</span>
        <span className="font-mono text-xs text-crm-muted">
          {quote.quoteNo} · v{quote.version}
        </span>
      </div>

      {status === 'outdated' && (
        <div role="alert" className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-900">
          This quote was updated to v{quote.version}. Ask your AdsPeek contact for the latest link before signing.
        </div>
      )}

      {status === 'expired' && (
        <div role="alert" className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-800">
          This quote expired on {quote.validUntil}. Ask your AdsPeek contact to extend or resend it.
        </div>
      )}

      <div className="bg-white border border-crm-border rounded-2xl p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-semibold m-0">{quote.business || quote.clientName}</h1>
            <p className="text-xs text-crm-muted mt-1 m-0">
              Prepared for {quote.clientName} · Valid until {formatHumanDateWithYear(quote.validUntil)} · {quote.workingDays} working days
            </p>
          </div>
          <CrmBadge tone={quote.status === 'Won' ? 'ok' : 'accent'}>{quote.status}</CrmBadge>
        </div>

        {quote.clientRequest && (
          <div className="bg-crm-panel border border-crm-border rounded-xl p-3.5 text-sm text-crm-ink">
            <div className="text-xs font-medium text-crm-muted mb-1">What you asked for</div>
            {quote.clientRequest}
          </div>
        )}

        <div>
          <h2 className="text-sm font-semibold m-0 mb-2">Included scope</h2>
          <div className="flex flex-col divide-y divide-crm-border/60">
            {quote.items.map((it, idx) => (
              <div key={idx} className="py-2.5 flex items-start justify-between gap-4 text-sm">
                <div>
                  <div className="font-medium">{it.item}</div>
                  <div className="text-xs text-crm-muted">
                    {it.service} · {it.billing}
                    {it.detail ? ` · ${it.detail}` : ''}
                  </div>
                </div>
                <span className="font-mono shrink-0">
                  ₹{it.amount.toLocaleString('en-IN')}
                  {it.billing === 'Monthly' ? '/mo' : ''}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-crm-border pt-4 flex flex-col gap-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-crm-muted">One-time + setup total</span>
            <span className="font-mono font-semibold text-base">₹{quote.total.toLocaleString('en-IN')}</span>
          </div>
          {quote.monthly > 0 && (
            <div className="flex justify-between">
              <span className="text-crm-muted">Monthly services</span>
              <span className="font-mono">₹{quote.monthly.toLocaleString('en-IN')}/mo</span>
            </div>
          )}
        </div>

        {quote.payments.length > 0 && (
          <div className="border-t border-crm-border pt-4">
            <h2 className="text-sm font-semibold m-0 mb-2">Payment schedule ({quote.paymentPlan})</h2>
            <div className="flex flex-col gap-2">
              {quote.payments.map((p, idx) => (
                <div key={idx} className="bg-crm-panel rounded-xl px-3.5 py-2.5 flex items-center justify-between text-sm">
                  <span>
                    Part {idx + 1} of {quote.payments.length}: <strong>{p.payment}</strong> ({p.share}%, {p.when})
                  </span>
                  <span className="font-mono font-medium">₹{p.amount.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Agreement + acceptance */}
      {done || status === 'accepted' || quote.status === 'Won' ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-sm text-emerald-900">
          <strong>Accepted{quote.signedOn ? ` on ${formatHumanDateWithYear(quote.signedOn)}` : ''}</strong> — Quote {done?.quoteNo || quote.quoteNo} (v{done?.version || quote.version}) signed
          {quote.signedBy ? ` by ${quote.signedBy}` : ''}.
        </div>
      ) : status === 'active' ? (
        <form onSubmit={handleAccept} className="bg-white border border-crm-border rounded-2xl p-6 flex flex-col gap-4">
          <h2 className="text-base font-semibold m-0">Agreement &amp; acceptance</h2>
          <div className="bg-crm-panel border border-crm-border rounded-xl p-4 text-xs text-crm-muted leading-relaxed flex flex-col gap-2">
            <div>
              <strong>Refund rule:</strong> If you cancel, payments already made are not refunded. If we fail to deliver, we refund 100% of what you paid.
            </div>
            <div>
              <strong>Included:</strong> 2 design rounds included · 15 days free fixes after handover · Working days exclude Sundays and public holidays ({quote.workingDays} working days estimated).
            </div>
            <div>
              By signing below, you confirm the scope and payment schedule above for {quote.quoteNo} v{quote.version}. Store, domain, ad accounts, code, and files belong to you.{' '}
              <a href="/terms" target="_blank" rel="noopener noreferrer" className="underline text-crm-ink">
                Read full agreement
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium">
              Full name
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="min-h-[44px] rounded-xl border border-crm-border px-3 text-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium">
              Email
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[44px] rounded-xl border border-crm-border px-3 text-sm"
              />
            </label>
          </div>

          <label className="flex items-start gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 w-4 h-4"
            />
            <span>I agree to the scope, timeline, and payment schedule for version {quote.version}.</span>
          </label>

          {error && (
            <div role="alert" className="text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="min-h-[48px] rounded-xl bg-crm-ink text-white text-sm font-semibold hover:bg-black disabled:opacity-50 cursor-pointer"
          >
            {busy ? 'Signing…' : `Accept & sign ${quote.quoteNo} v${quote.version}`}
          </button>
        </form>
      ) : null}
    </div>
  );
}
