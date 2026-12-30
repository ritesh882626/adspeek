'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { askCode, enterCode } from '@/lib/crm2/client';
import { CLIENT_BASE } from '@/lib/crm2/env';

export default function ClientLoginClient() {
  const router = useRouter();
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !email.trim()) return;
    setBusy(true);
    setErr(null);
    const res = await askCode(email.trim());
    setBusy(false);
    if (!res.ok) {
      setErr(res.text || 'Could not send code.');
      return;
    }
    setInfo('If your email is on the list, we sent a 6-digit code.');
    setStep('code');
    setCooldown(60);
  }

  async function verify(val: string) {
    if (busy || val.length !== 6) return;
    setBusy(true);
    setErr(null);
    const res = await enterCode(email.trim(), val);
    setBusy(false);
    if (!res.ok) {
      setErr(res.text || 'This code is wrong or too old.');
      return;
    }
    router.push(`${CLIENT_BASE}/`);
    router.refresh();
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="logo" style={{ padding: '0 0 12px', fontSize: 21 }}>
          adspeek
        </div>
        <h1 style={{ marginBottom: 6 }}>Client sign in</h1>
        <p className="mu" style={{ marginBottom: 20 }}>
          {step === 'email'
            ? 'Enter your email to get a 6-digit sign-in code.'
            : `Enter the 6-digit code sent to ${email}.`}
        </p>

        {err ? (
          <div className="errbar" role="alert" style={{ marginBottom: 14 }}>
            <span>{err}</span>
          </div>
        ) : null}

        {info ? (
          <p className="sm" style={{ marginBottom: 14, color: '#14532D' }}>
            {info}
          </p>
        ) : null}

        {step === 'email' ? (
          <form onSubmit={requestCode} className="col" style={{ gap: 12 }}>
            <div className="fld">
              <label htmlFor="cl-email">Email</label>
              <input
                id="cl-email"
                type="email"
                required
                className="inp"
                placeholder="you@brand.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="btn bk"
              style={{ minHeight: 40 }}
              disabled={busy || !email.trim()}
            >
              {busy ? 'Sending...' : 'Send code'}
            </button>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void verify(code);
            }}
            className="col"
            style={{ gap: 12 }}
          >
            <div className="fld">
              <label htmlFor="cl-code">6-digit code</label>
              <input
                id="cl-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                className="inp n"
                style={{ fontSize: 20, letterSpacing: '0.2em', textAlign: 'center', minHeight: 44 }}
                value={code}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                  setCode(digits);
                  if (digits.length === 6) {
                    void verify(digits);
                  }
                }}
              />
            </div>
            <button
              type="submit"
              className="btn bk"
              style={{ minHeight: 40 }}
              disabled={busy || code.length !== 6}
            >
              {busy ? 'Signing in...' : 'Sign in'}
            </button>
            <div className="fx sb" style={{ marginTop: 4 }}>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setStep('email');
                  setCode('');
                  setErr(null);
                }}
              >
                Change email
              </button>
              <button
                type="button"
                className="btn"
                disabled={cooldown > 0 || busy}
                onClick={() => void requestCode({ preventDefault: () => {} } as any)}
              >
                {cooldown > 0 ? `New code in ${cooldown}s` : 'Send a new code'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
