'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export function ClientLoginClient({ allowMockHint }: { allowMockHint: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState(allowMockHint ? 'rohan@example.com' : '');
  const [code, setCode] = useState('');
  const [sentMsg, setSentMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/client/code/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = (await res.json()) as { ok: boolean; message?: string; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Could not send code');
        return;
      }
      setSentMsg(json.message || 'If this email is registered, a code is on its way.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/client/code/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Invalid or expired code');
        return;
      }
      router.push('/client');
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-[380px] bg-white border border-crm-border rounded-[18px] p-8 flex flex-col gap-4">
        <div className="text-[17px] font-semibold tracking-tight">adspeek</div>
        <div>
          <h1 className="text-2xl font-semibold m-0">Client sign-in</h1>
          <p className="text-sm text-crm-muted mt-1 m-0">
            Enter your email to receive a 6-digit sign-in code.
          </p>
        </div>

        {error && <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">{error}</div>}
        {sentMsg && <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900">{sentMsg}</div>}

        {!sentMsg ? (
          <form onSubmit={handleRequest} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium">
              Email address
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@brand.com"
                className="min-h-[44px] rounded-xl border border-crm-border px-3 text-sm"
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="min-h-[48px] rounded-[10px] bg-crm-ink text-white text-sm font-medium hover:bg-black cursor-pointer disabled:opacity-50"
            >
              {busy ? 'Sending…' : 'Send sign-in code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium">
              6-digit code
              <input
                type="text"
                inputMode="numeric"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
                className="min-h-[44px] rounded-xl border border-crm-border px-3 text-sm font-mono tracking-widest"
              />
            </label>
            <button
              type="submit"
              disabled={busy}
              className="min-h-[48px] rounded-[10px] bg-crm-ink text-white text-sm font-medium hover:bg-black cursor-pointer disabled:opacity-50"
            >
              {busy ? 'Checking…' : 'Sign in'}
            </button>
            <button type="button" onClick={() => setSentMsg(null)} className="text-xs text-crm-muted underline cursor-pointer">
              Use a different email
            </button>
          </form>
        )}

        {allowMockHint && (
          <p className="text-[11px] text-crm-muted m-0 border-t border-crm-border pt-3">
            Local mock mode: use <span className="font-mono">rohan@example.com</span> and code <span className="font-mono">123456</span> (also shown in <span className="font-mono">/crm/dev</span> outbox).
          </p>
        )}
      </div>
    </div>
  );
}
