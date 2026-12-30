'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { quoteAct } from '@/lib/crm2/client';
import { CLIENT_BASE } from '@/lib/crm2/env';
import { formatMoney } from '../ui';
import { AgreementPaper, ProposalPaper, Qr, QuotationPaper, SaveButton } from '../docs/Papers';

export default function PublicQuoteClient({
  token,
  initial,
}: {
  token: string;
  initial: any;
}) {
  const router = useRouter();
  const data = initial;
  const d = data?.paper;
  const [name, setName] = useState<string>(d?.doc?.ok_by || '');
  const [email, setEmail] = useState<string>(d?.doc?.ok_email || d?.to?.email || '');
  const okd = !!d?.doc?.ok_at, needsSign = !!d?.doc?.agreement, signed = d?.signed;
  const [view, setView] = useState<'main' | 'agreement'>(okd && needsSign ? 'agreement' : 'main');
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { if (okd && needsSign) setView('agreement'); }, [okd, needsSign]);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [changeText, setChangeText] = useState('');
  const [changeSent, setChangeSent] = useState(false);

  if (!data) {
    return (
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '40px 18px' }}>
        <p className="logo" style={{ padding: '0 0 18px' }}>
          adspeek
        </p>
        <div className="card" style={{ padding: 24 }}>
          <h1>This link does not work</h1>
          <p className="mu" style={{ marginTop: 6 }}>
            Check the link you received or ask us for a new one.
          </p>
        </div>
      </main>
    );
  }

  if (data.state === 'replaced') {
    return (
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '40px 18px' }}>
        <p className="logo" style={{ padding: '0 0 18px' }}>
          adspeek
        </p>
        <div className="card" style={{ padding: 24 }}>
          <h1>There is a newer version</h1>
          <p className="mu" style={{ marginTop: 6 }}>
            Ask us for the new link so you can see the updated quote.
          </p>
        </div>
      </main>
    );
  }

  if (data.state === 'expired') {
    return (
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '40px 18px' }}>
        <p className="logo" style={{ padding: '0 0 18px' }}>
          adspeek
        </p>
        <div className="card" style={{ padding: 24 }}>
          <h1>This quote ended</h1>
          <p className="mu" style={{ marginTop: 6 }}>
            Ask us to open quote {data.number} again.
          </p>
        </div>
      </main>
    );
  }

  if (data.state === 'closed') {
    return (
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '40px 18px' }}>
        <p className="logo" style={{ padding: '0 0 18px' }}>
          adspeek
        </p>
        <div className="card" style={{ padding: 24 }}>
          <h1>This quote is not open now</h1>
          <p className="mu" style={{ marginTop: 6 }}>
            Contact us if you have questions about {data.number}.
          </p>
        </div>
      </main>
    );
  }

  async function go(action: 'accept' | 'proposal' | 'sign' | 'change', input: any) {
    if (busy) return false;
    setBusy(true); setErr(null);
    const res = await quoteAct(action, token, input);
    setBusy(false);
    if (!res.ok) { setErr(res.text || 'This did not work. Try again.'); return false; }
    return true;
  }
  const up = () => { router.refresh(); top.current?.scrollIntoView(); };
  async function accept(e: React.FormEvent) { e.preventDefault(); if (await go('accept', { name, email, agreed })) up(); }
  async function okProposal(e: React.FormEvent) { e.preventDefault(); if (await go('proposal', { name, email })) { setAgreed(false); up(); } }
  async function sign(e: React.FormEvent) { e.preventDefault(); if (await go('sign', { name, email, agreed, print: d.print })) up(); }
  async function askChange(e: React.FormEvent) { e.preventDefault(); if (changeText.trim() && await go('change', { text: changeText.trim() })) { setChangeSent(true); setChangeText(''); } }

  if (!d) return null;
  const kind = d.doc?.kind === 'Proposal' ? 'Proposal' : 'Quotation', word = kind.toLowerCase();
  const open = data.state === 'open';
  const onAgreement = view === 'agreement' && needsSign;
  const person = (
    <div className="fx" style={{ gap: 10, alignItems: 'flex-start' }}>
      <div className="fld grow" style={{ minWidth: 200 }}><label htmlFor="pq-name">Your full name</label><input id="pq-name" className="inp" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div className="fld grow" style={{ minWidth: 200 }}><label htmlFor="pq-email">Email</label><input id="pq-email" type="email" className="inp" required={needsSign} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
    </div>
  );
  const error = err ? <div className="errbar" role="alert"><span>{err}</span></div> : null;

  return (
    <main style={{ background: '#F5F6F8', minHeight: '100vh', padding: '18px 14px 60px' }} className="pq">
      <div ref={top} className="pp-bar noprint">
        <div className="fx sb">
          <span className="logo" style={{ padding: 0 }}>adspeek</span>
          <SaveButton name={onAgreement ? `Agreement ${d.agreement.number}` : `${kind} ${d.number}`} />
        </div>
        {needsSign ? (
          <div className="tabs" style={{ marginTop: 14 }} role="group" aria-label="Papers">
            <button type="button" className={`tab${!onAgreement ? ' on' : ''}`} aria-pressed={!onAgreement} onClick={() => setView('main')}>1. {kind}{okd ? ' ✓' : ''}</button>
            <button type="button" className={`tab${onAgreement ? ' on' : ''}`} aria-pressed={onAgreement} onClick={() => setView('agreement')}>2. Agreement{signed ? ' ✓' : ''}</button>
          </div>
        ) : null}
        {data.state === 'accepted' ? (
          <div className="card blk" style={{ marginTop: 14, padding: 18 }} role="status">
            <h2 style={{ marginBottom: 4 }}>{signed ? 'Signed. Thank you!' : 'Accepted. Thank you!'}</h2>
{d.pay ? <div className="fx" style={{ gap: 16, margin: '12px 0' }}><Qr pay={d.pay} /><div><p className="mu">Pay with any UPI app: {d.pay.label}</p><p className="n" style={{ fontSize: 24, fontWeight: 650 }}>{formatMoney(d.pay.amount)}</p><p className="mu" style={{ overflowWrap: 'anywhere' }}>UPI: {d.pay.upi}</p></div></div> : null}
            <p className="mu" style={{ marginBottom: 12 }}>Sign in with your email to see payments, files and updates.</p>
            <Link href={`${CLIENT_BASE}/login/`} className="btn lm">Open my client page</Link>
          </div>
        ) : okd && !signed ? (
          <p className="card" style={{ marginTop: 14 }} role="status"><strong>{kind} accepted.</strong> One step is left: read the agreement and sign it below.</p>
        ) : null}
      </div>

      {onAgreement ? <AgreementPaper a={d.agreement} signed={signed} /> : kind === 'Proposal' ? <ProposalPaper d={d} /> : <QuotationPaper d={d} />}

      {open ? (
        <div className="pp-bar noprint col" style={{ gap: 12, marginTop: 16 }}>
          {onAgreement ? (
            okd ? (
              <form onSubmit={sign} className="card col" style={{ gap: 14, padding: 18 }}>
                <h2>Sign the agreement</h2>{error}{person}
                <label className="fx nw" style={{ gap: 9, alignItems: 'flex-start' }}><input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} style={{ marginTop: 3 }} /><span>I have read this agreement and I agree to it. My typed name is my signature.</span></label>
                <button type="submit" className="btn bk" style={{ minHeight: 42 }} disabled={busy || !agreed || name.trim().length < 2 || !email.trim()}>{busy ? 'Signing...' : 'Sign the agreement'}</button>
              </form>
            ) : <p className="card">You can read the agreement now. To sign it, accept the {word} first. <button type="button" className="btn" onClick={() => { setView('main'); top.current?.scrollIntoView(); }}>Open the {word}</button></p>
          ) : needsSign ? (
            okd ? <button type="button" className="btn bk" style={{ minHeight: 42 }} onClick={() => { setView('agreement'); top.current?.scrollIntoView(); }}>Read and sign the agreement</button> : (
              <form onSubmit={okProposal} className="card col" style={{ gap: 14, padding: 18 }}>
                <h2>Accept this {word}</h2>{error}{person}
                <button type="submit" className="btn bk" style={{ minHeight: 42 }} disabled={busy || name.trim().length < 2 || !email.trim()}>{busy ? 'Saving...' : 'Accept and read the agreement'}</button>
              </form>
            )
          ) : (
            <form onSubmit={accept} className="card col" style={{ gap: 14, padding: 18 }}>
              <h2>Accept this {word}</h2>{error}{person}
              <label className="fx nw" style={{ gap: 9, alignItems: 'flex-start' }}><input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} style={{ marginTop: 3 }} /><span>I accept this {word} and its terms. The first payment starts the work.</span></label>
              <button type="submit" className="btn bk" style={{ minHeight: 42 }} disabled={busy || !agreed || name.trim().length < 2}>{busy ? 'Accepting...' : 'Accept'}</button>
            </form>
          )}
          <form onSubmit={askChange} className="card col" style={{ gap: 10, padding: 18 }}>
            <h2>Ask for a change</h2>
            {changeSent ? <p className="mu" role="status">Sent. We will change it and write to you soon.</p> : <>
              <textarea className="txa" aria-label="What to change" placeholder="Write what you would like changed..." value={changeText} onChange={(e) => setChangeText(e.target.value)} />
              <div><button type="submit" className="btn" disabled={busy || !changeText.trim()}>Send request</button></div></>}
          </form>
        </div>
      ) : null}
    </main>
  );
}
