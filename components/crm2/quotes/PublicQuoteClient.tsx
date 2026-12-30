'use client';

import { useState } from 'react';
import Link from 'next/link';
import { quoteAct } from '@/lib/crm2/client';
import { CLIENT_BASE } from '@/lib/crm2/env';
import { Day, formatMoney } from '../ui';

export default function PublicQuoteClient({
  token,
  initial,
}: {
  token: string;
  initial: any;
}) {
  const [data, setData] = useState<any>(initial);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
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

  async function accept(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !name.trim() || !agreed) return;
    setBusy(true);
    setErr(null);
    const res = await quoteAct('accept', token, {
      name: name.trim(),
      email: email.trim() || '',
      agreed: true,
    });
    setBusy(false);
    if (!res.ok) {
      setErr(res.text || 'Could not accept right now.');
      return;
    }
    setData({ ...data, state: 'accepted' });
  }

  async function askChange(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !changeText.trim()) return;
    setBusy(true);
    setErr(null);
    const res = await quoteAct('change', token, { text: changeText.trim() });
    setBusy(false);
    if (!res.ok) {
      setErr(res.text || 'Could not send change.');
      return;
    }
    setChangeSent(true);
    setChangeText('');
  }

  const items: any[] = data.items ?? [];
  const parts: any[] = data.parts ?? [];

  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '28px 16px 48px' }}>
      <div className="fx sb" style={{ marginBottom: 20 }}>
        <span className="logo" style={{ padding: 0 }}>
          adspeek
        </span>
        <span className="mu sm">
          {data.number}
          {data.revision > 1 ? ` v${data.revision}` : ''} · Valid until{' '}
          <Day value={data.valid_until} variant="long" />
        </span>
      </div>

      <h1 style={{ marginBottom: 14 }}>{data.title}</h1>

      {data.state === 'accepted' ? (
        <div className="card blk" style={{ padding: 22, marginBottom: 16 }}>
          <h2 style={{ fontSize: 18, marginBottom: 6 }}>Accepted. Thank you</h2>
          <p className="mu" style={{ marginBottom: 14 }}>
            Your project is ready. Sign in with your email to see payments, files and updates.
          </p>
          <Link href={`${CLIENT_BASE}/login/`} className="btn lm">
            Open client page
          </Link>
        </div>
      ) : null}

      <section className="card" style={{ marginBottom: 12 }}>
        <h2 style={{ marginBottom: 10 }}>What is included</h2>
        {items.map((it, i) => (
          <div key={i} className="li">
            <div className="grow">
              <p style={{ fontWeight: 500 }}>{it.name}</p>
              <p className="mu sm">
                {it.billing}
                {it.qty > 1 ? ` · Qty ${it.qty}` : ''}
              </p>
            </div>
            <span className="n" style={{ fontWeight: 600 }}>
              {formatMoney(it.amount)}
            </span>
          </div>
        ))}

        <div
          className="col"
          style={{
            gap: 6,
            marginTop: 12,
            paddingTop: 12,
            borderTop: '1px solid #ECEEF1',
          }}
        >
          {Number(data.discount_pct ?? 0) > 0 ? (
            <div className="fx sb sm">
              <span className="mu">Discount ({data.discount_pct}%)</span>
              <span className="n">
                -{formatMoney(Number(data.list_once) - Number(data.once))}
              </span>
            </div>
          ) : null}
          {Number(data.gst ?? 0) > 0 ? (
            <div className="fx sb sm">
              <span className="mu">GST ({data.gst_pct}%)</span>
              <span className="n">{formatMoney(data.gst)}</span>
            </div>
          ) : null}
          <div className="fx sb" style={{ fontSize: 18, fontWeight: 600 }}>
            <span>Total to pay once</span>
            <span className="n">{formatMoney(data.total)}</span>
          </div>
          {Number(data.monthly ?? 0) > 0 ? (
            <div className="fx sb sm">
              <span className="mu">Monthly plan</span>
              <span className="n" style={{ fontWeight: 600 }}>
                {formatMoney(data.monthly)}/month
              </span>
            </div>
          ) : null}
        </div>
      </section>

      {parts.length > 0 ? (
        <section className="card" style={{ marginBottom: 12 }}>
          <h2 style={{ marginBottom: 8 }}>Payment parts</h2>
          {parts.map((p, i) => (
            <div key={i} className="li">
              <span className="grow">
                <strong>{p.name}</strong> ({p.share}%)
              </span>
              <span className="n" style={{ fontWeight: 600 }}>
                {formatMoney(p.amount)}
              </span>
            </div>
          ))}
        </section>
      ) : null}

      <section className="card" style={{ marginBottom: 12 }}>
        <h2 style={{ marginBottom: 8 }}>What happens next</h2>
        <ol style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
          <li>You pay the first part to start the project.</li>
          <li>You send photos, brand notes and text in your client page.</li>
          <li>We design, build and launch with your approval.</li>
        </ol>
      </section>

      {data.state === 'open' ? (
        <>
          <form onSubmit={accept} className="card col" style={{ gap: 12, marginBottom: 12 }}>
            <h2>Accept this quote</h2>
            {err ? (
              <div className="errbar" role="alert">
                <span>{err}</span>
              </div>
            ) : null}
            <div className="a b" style={{ marginBottom: 0 }}>
              <div className="fld">
                <label htmlFor="pq-name">Your full name</label>
                <input
                  id="pq-name"
                  className="inp"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="fld">
                <label htmlFor="pq-email">Email (optional)</label>
                <input
                  id="pq-email"
                  type="email"
                  className="inp"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            <label className="fx" style={{ gap: 8, cursor: 'pointer', flexWrap: 'nowrap', alignItems: 'flex-start' }}>
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
              />
              <span>I accept this quote and the first payment starts the work</span>
            </label>
            <button
              type="submit"
              className="btn bk"
              style={{ minHeight: 40 }}
              disabled={busy || !name.trim() || !agreed}
            >
              {busy ? 'Accepting...' : 'Accept'}
            </button>
          </form>

          <form onSubmit={askChange} className="card col" style={{ gap: 10 }}>
            <h2>Ask for a change</h2>
            {changeSent ? (
              <p style={{ fontWeight: 600, color: '#14532D' }}>
                Sent to the adspeek team. We will update the quote and reply soon.
              </p>
            ) : (
              <>
                <textarea
                  className="txa"
                  placeholder="Write what you would like changed..."
                  value={changeText}
                  onChange={(e) => setChangeText(e.target.value)}
                />
                <div className="fx" style={{ justifyContent: 'flex-end' }}>
                  <button
                    type="submit"
                    className="btn"
                    disabled={busy || !changeText.trim()}
                  >
                    Send request
                  </button>
                </div>
              </>
            )}
          </form>
        </>
      ) : null}
    </main>
  );
}
