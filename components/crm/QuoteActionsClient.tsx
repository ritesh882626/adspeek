'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export function CopyLinkButton({ path, label = 'Copy link' }: { path: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(`${window.location.origin}${path}`);
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
        } catch {
          window.prompt('Copy this link', `${window.location.origin}${path}`);
        }
      }}
      className="min-h-[44px] px-4 rounded-xl border border-crm-border bg-white text-sm font-medium cursor-pointer"
    >
      {copied ? 'Copied' : label}
    </button>
  );
}

export function QuoteActionsClient({ quoteNo, open, won }: { quoteNo: string; open: boolean; won: boolean }) {
  const [path, setPath] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const makeLink = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/crm/quotes/link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quoteNo }),
      });
      const json = (await res.json()) as { ok: boolean; token?: string; error?: string };
      if (!res.ok || !json.ok || !json.token) {
        setError(json.error || 'Could not make a link');
        return;
      }
      setPath(`/q/${json.token}`);
    } catch {
      setError('Could not make a link. Check your connection.');
    } finally {
      setBusy(false);
    }
  };

  if (!open && !won) return null;
  const button = 'min-h-[44px] px-4 rounded-xl text-sm font-medium inline-flex items-center cursor-pointer';
  return (
    <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {open && !path && (
          <button type="button" disabled={busy} onClick={makeLink} className={`${button} bg-crm-ink text-white disabled:opacity-50`}>
            {busy ? 'Making link…' : 'Get client link'}
          </button>
        )}
        {path && <CopyLinkButton path={path} label="Copy client link" />}
        {path && (
          <a href={path} target="_blank" rel="noopener noreferrer" className={`${button} border border-crm-border`}>
            See what the client sees
          </a>
        )}
        {open && (
          <Link href={`/crm/quotes/new?revise=${encodeURIComponent(quoteNo)}`} className={`${button} border border-crm-border`}>
            Change this quote
          </Link>
        )}
        {won && (
          <Link href={`/crm/quotes/new?upgrade=${encodeURIComponent(quoteNo)}`} className={`${button} border border-crm-border`}>
            Add extra work
          </Link>
        )}
      </div>
      {path && <p className="text-xs text-crm-muted m-0">Send this link to the client on WhatsApp or email. They can read and sign the quote there.</p>}
      {error && <div role="alert" className="text-xs text-red-700">{error}</div>}
    </div>
  );
}
