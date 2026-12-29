'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const SAMPLE_ROLES = [
  { email: 'owner@example.com', label: 'Owner (Ritesh Singh)' },
  { email: 'lead@example.com', label: 'Project lead (Ananya)' },
  { email: 'sales@example.com', label: 'Sales (Kabir)' },
  { email: 'accounts@example.com', label: 'Accounts (Meera)' },
  { email: 'dev@example.com', label: 'Developer (Vikram)' },
];

const ERROR_MESSAGES: Record<string, string> = {
  'no-access': 'Ask the owner for access.',
  'expired-state': 'Sign-in took too long or expired. Please try again.',
  'oauth-failed': 'Google sign-in could not be completed. Please try again.',
  'unverified-email': 'Your Google account email is not verified.',
  'missing-oauth-config': 'Google sign-in is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.',
  'session-ended': 'Your session ended because your role or access changed.',
};

export function TeamLoginClient({
  errorCode,
  allowMockLogin,
}: {
  errorCode?: string;
  allowMockLogin: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const errorMessage = localError || (errorCode ? ERROR_MESSAGES[errorCode] || 'Sign-in failed.' : null);

  const handleMockSignIn = async (email: string) => {
    setBusy(email);
    setLocalError(null);
    try {
      const res = await fetch('/api/crm/auth/mock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setLocalError(json.error || 'Could not sign in.');
        return;
      }
      router.push('/crm');
      router.refresh();
    } catch {
      setLocalError('Network error.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="min-h-screen bg-crm-page flex items-center justify-center p-6">
      <div className="w-full max-w-[380px] bg-white border border-crm-border rounded-[18px] p-8">
        <div className="text-[17px] font-semibold tracking-tight text-crm-ink">adspeek</div>
        <h1 className="mt-6 mb-2 text-2xl font-semibold tracking-tight text-crm-ink">Team sign-in</h1>
        <p className="m-0 mb-5 text-sm leading-relaxed text-zinc-600">
          Use the Google account the owner added for you.
        </p>

        {errorMessage && (
          <div role="alert" className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800">
            {errorMessage}
          </div>
        )}

        <a
          href="/api/crm/auth/google"
          className="flex items-center justify-center h-12 rounded-[10px] bg-crm-ink text-white text-sm font-medium hover:bg-black transition-colors"
        >
          Sign in with Google
        </a>

        {allowMockLogin && (
          <div className="mt-5 pt-4 border-t border-crm-border">
            <div className="text-[11px] font-medium uppercase tracking-wider text-crm-muted mb-2">
              Local sample logins (mock mode only)
            </div>
            <div className="flex flex-col gap-1.5">
              {SAMPLE_ROLES.map((r) => (
                <button
                  key={r.email}
                  type="button"
                  disabled={busy !== null}
                  onClick={() => handleMockSignIn(r.email)}
                  className="min-h-[40px] px-3 rounded-lg border border-crm-border bg-crm-panel hover:bg-white text-left text-xs font-medium text-crm-ink cursor-pointer disabled:opacity-50"
                >
                  {busy === r.email ? 'Signing in…' : r.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="mt-5 mb-0 text-[13px] leading-relaxed text-zinc-600">
          No access yet? Ask Ritesh to add your email.
        </p>
        <p className="mt-4 pt-4 border-t border-crm-border/80 mb-0 text-[13px] text-zinc-600">
          Are you a client?{' '}
          <Link href="/client/login" className="text-crm-accentDark underline">
            Open the client page
          </Link>
        </p>
      </div>
    </div>
  );
}
