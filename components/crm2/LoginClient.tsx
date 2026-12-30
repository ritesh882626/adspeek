'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { localSignIn } from '@/lib/crm2/client';
import { BASE } from '@/lib/crm2/env';

const SAMPLE_ACCOUNTS = [
  { name: 'Ritesh Singh', role: 'Super admin', email: 'ritesh@adspeek.example' },
  { name: 'Asha Mehta', role: 'Sales', email: 'asha@adspeek.example' },
  { name: 'Riya Das', role: 'Researcher', email: 'riya@adspeek.example' },
  { name: 'Vikram Rao', role: 'Project lead', email: 'vikram@adspeek.example' },
  { name: 'Aman Verma', role: 'Maker', email: 'aman@adspeek.example' },
  { name: 'Neha Gupta', role: 'Accounts', email: 'neha@adspeek.example' },
];

const ERROR_MESSAGES: Record<string, string> = {
  'no-access': 'This email has no access. Ask the owner to add you.',
  expired: 'Your login ended. Sign in again.',
  'expired-state': 'Google did not finish. Try again.',
  'oauth-failed': 'Google did not finish. Try again.',
  'unverified-email': 'Google has not verified this email. Use another account.',
  offline: 'We cannot reach the CRM now. Try again in a minute.',
  'missing-oauth-config': 'Google sign-in is not set up yet.',
};

export default function LoginClient({
  showLocal,
  errorCode,
  next,
}: {
  showLocal: boolean;
  errorCode?: string;
  next?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(
    errorCode ? ERROR_MESSAGES[errorCode] || 'Sign-in did not work. Try again.' : null
  );

  async function pickLocal(email: string) {
    setBusy(email);
    setErr(null);
    const res = await localSignIn(email);
    if (!res.ok) {
      setErr(res.text || 'Could not sign in.');
      setBusy(null);
      return;
    }
    router.push(BASE);
    router.refresh();
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="logo" style={{ padding: '0 0 12px', fontSize: 21 }}>
          adspeek
        </div>
        <h1 style={{ marginBottom: 6 }}>Sign in to adspeek</h1>
        <p className="mu" style={{ marginBottom: 20 }}>
          Use your adspeek Google account to open the workspace.
        </p>

        {err ? (
          <div className="errbar" role="alert" style={{ marginBottom: 16 }}>
            <span>{err}</span>
          </div>
        ) : null}

        <a
          href={`/api/crm2/auth/google/${next ? `?next=${encodeURIComponent(next)}` : ''}`}
          className="btn bk"
          style={{ width: '100%', minHeight: 40, fontSize: 14 }}
        >
          Sign in with Google
        </a>

        {showLocal ? (
          <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid #ECEEF1' }}>
            <p className="sm mu" style={{ marginBottom: 10 }}>
              Local preview accounts
            </p>
            <div className="col" style={{ gap: 6 }}>
              {SAMPLE_ACCOUNTS.map((a) => (
                <button
                  key={a.email}
                  type="button"
                  className="btn sb"
                  style={{ width: '100%', minHeight: 36, justifyContent: 'space-between' }}
                  disabled={busy !== null}
                  onClick={() => pickLocal(a.email)}
                >
                  <span style={{ fontWeight: 600 }}>
                    {busy === a.email ? 'Signing in...' : a.name}
                  </span>
                  <span className="mu sm">{a.role}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
