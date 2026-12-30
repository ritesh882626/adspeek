'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import { useCrm2Me } from '../Frame';
import { WHEN } from './PartsEditor';
import {
  Day,
  ErrorBanner,
  Money,
  Stage,
  formatMoney,
  useList,
  useSave,
  useToast,
} from '../ui';

export default function QuoteOneClient({
  id,
  initial,
}: {
  id: string;
  initial: any;
}) {
  const router = useRouter();
  const { me } = useCrm2Me();
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  const { data, refresh } = useList<any>('quotes.one', { id }, initial);

  const q = data?.quote ?? initial?.quote;
  const items: any[] = data?.items ?? [];
  const parts: any[] = data?.parts ?? [];
  const versions: any[] = data?.versions ?? [];
  const history: any[] = data?.history ?? [];
  const link: string | null = data?.link ?? null;
  const doc = data?.doc ?? null;
  const signed = data?.agreement ?? null;
  const kind = doc?.kind ?? 'Quotation';
  const steps: [string, any][] = [['Sent', q?.sent_at], ['Opened', q?.seen_at], ['Accepted', doc?.agreement && doc?.own ? doc.ok_at : q?.accepted_at], ...(doc?.agreement ? ([['Signed', signed?.signed_at]] as [string, any][]) : [])];

  const [lostOpen, setLostOpen] = useState(false);
  const [lostReason, setLostReason] = useState('');

  const isOwner = me.roles[0] === 'super_admin';
  const canEdit = me.access.quotes.edit !== 'none';
  const phoneDigits = q?.phone ? String(q.phone).replace(/[^\d]/g, '') : '';

  async function copyLink() {
    let url = link;
    if (!url) {
      const res = await run('quote.send', {
        id: q.id,
        version: Number(q.version),
        email: false,
        subject: `Quote ${q.number}`,
        body: 'Here is your quote: [link]',
      });
      if (!res.ok) return;
      url = res.data?.link;
      await refresh();
    }
    if (url) {
      await navigator.clipboard?.writeText(url).catch(() => {});
      show('Link copied');
    }
  }

  async function approveDiscount() {
    const res = await run('quote.approve', { id: q.id });
    if (res.ok) {
      show('Discount approved');
      await refresh();
    }
  }

  async function markLost(e: React.FormEvent) {
    e.preventDefault();
    if (!lostReason.trim()) return;
    const res = await run('quote.lost', { id: q.id, reason: lostReason.trim() });
    if (res.ok) {
      setLostOpen(false);
      show('Marked as lost');
      await refresh();
    }
  }

  return (
    <div>
      <ErrorBanner error={error} onDismiss={clearError} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <Link href={`${BASE}/quotes/`} className="mu sm">
            ← Quotes
          </Link>
          <div className="fx" style={{ gap: 10, marginTop: 4 }}>
            <h1>
              {q.number}
              {q.revision > 1 ? ` v${q.revision}` : ''}
            </h1>
            <Stage value={q.status} />
          </div>
          <p className="mu sm">
            {q.client_id ? <Link href={`${BASE}/clients/${q.client_id}/`} style={{ fontWeight: 600 }}>{q.who}</Link> : q.person_id ? <Link href={`${BASE}/leads/people/?person=${q.person_id}`} style={{ fontWeight: 600 }}>{q.who}</Link> : q.who} · {q.title}
          </p>
        </div>

        <div className="fx">
          {q.status === 'Needs approval' && isOwner ? (
            <button
              type="button"
              className="btn lm"
              disabled={saving}
              onClick={approveDiscount}
            >
              Allow {q.discount_pct}% discount
            </button>
          ) : null}

          {link ? (
            <button type="button" className="btn" onClick={copyLink}>
              Copy link
            </button>
          ) : canEdit && q.status !== 'Needs approval' && q.status !== 'Accepted' ? (
            <button
              type="button"
              className="btn"
              disabled={saving}
              onClick={copyLink}
            >
              Make link
            </button>
          ) : null}

          {link && phoneDigits ? (
            <a
              href={`https://wa.me/${phoneDigits}?text=${encodeURIComponent(
                `Hi ${q.person || ''}, here is your adspeek ${kind.toLowerCase()}: ${link}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="btn"
            >
              WhatsApp
            </a>
          ) : null}

          {canEdit && q.status !== 'Accepted' ? (
            <Link href={`${BASE}/quotes/new/?id=${q.id}`} className="btn bk">
              {['Draft', 'Needs approval'].includes(q.status) ? 'Edit quote' : 'Edit, as a new version'}
            </Link>
          ) : null}

          {canEdit ? <Link href={`${BASE}/quotes/new/?copy=${q.id}`} className="btn">Copy</Link> : null}

          {canEdit && q.status === 'Accepted' ? (
            <Link
              href={`${BASE}/quotes/new/?${q.client_id ? `client=${q.client_id}` : `person=${q.person_id}`}`}
              className="btn bk"
            >
              Make a new quote
            </Link>
          ) : null}

          {canEdit && !['Accepted', 'Lost', 'Replaced'].includes(q.status) ? (
            <button
              type="button"
              className="btn"
              onClick={() => setLostOpen((v) => !v)}
            >
              Mark as lost
            </button>
          ) : null}
        </div>
      </div>

      {lostOpen ? (
        <form
          onSubmit={markLost}
          className="card fx"
          style={{ marginBottom: 12, gap: 10 }}
        >
          <input
            className="inp grow"
            placeholder="Why did they say no?"
            required
            value={lostReason}
            onChange={(e) => setLostReason(e.target.value)}
          />
          <button type="submit" className="btn bk" disabled={saving}>
            Save
          </button>
        </form>
      ) : null}

      <div className="a">
        <section className="card">
          <h2 style={{ marginBottom: 10 }}>Items</h2>
          <table className="tb n">
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Billing</th>
                <th scope="col" className="rt">
                  Qty
                </th>
                <th scope="col" className="rt">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td style={{ fontWeight: 500 }}>{it.name}</td>
                  <td>
                    <Stage value={it.billing} />
                  </td>
                  <td className="rt">{it.qty}</td>
                  <td className="rt" style={{ fontWeight: 600 }}>
                    {formatMoney(it.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div
            className="col"
            style={{
              gap: 6,
              marginTop: 14,
              paddingTop: 12,
              borderTop: '1px solid #ECEEF1',
            }}
          >
            {Number(q.discount_pct ?? 0) > 0 ? (
              <div className="fx sb sm">
                <span className="mu">
                  Discount ({q.discount_pct}%
                  {q.discount_reason ? ` · ${q.discount_reason}` : ''})
                </span>
                <span className="n">
                  -{formatMoney(Number(q.list_once) - Number(q.once))}
                </span>
              </div>
            ) : null}
            {Number(q.gst ?? 0) > 0 ? (
              <div className="fx sb sm">
                <span className="mu">GST ({q.gst_pct}%)</span>
                <span className="n">{formatMoney(q.gst)}</span>
              </div>
            ) : null}
            <div className="fx sb" style={{ fontSize: 16, fontWeight: 600 }}>
              <span>Total once</span>
              <Money amount={q.total} />
            </div>
            {Number(q.monthly ?? 0) > 0 ? (
              <div className="fx sb sm">
                <span className="mu">Monthly plan</span>
                <span className="n" style={{ fontWeight: 600 }}>
                  {formatMoney(q.monthly)}/month
                </span>
              </div>
            ) : null}
          </div>
        </section>

        <div className="col" style={{ gap: 12 }}>
          <section className="card">
            <div className="fx sb" style={{ marginBottom: 8 }}><h2>Papers</h2><Stage value={doc?.agreement ? `${kind} and agreement` : kind} /></div>
            {steps.map(([k, at]) => <div key={k} className="li"><span className="grow" style={{ fontWeight: at ? 600 : 400 }}>{at ? '✓ ' : ''}{k}</span>{at ? <Day value={at} variant="long" /> : <span className="mu sm">Not yet</span>}</div>)}
            {signed ? <p className="mu sm" style={{ marginTop: 8 }}>Signed by {signed.signed_name}, {signed.signed_email}</p> : null}
            <div className="fx" style={{ gap: 8, marginTop: 12 }}>
              <Link href={`${BASE}/quotes/${q.id}/paper/`} className="btn">Open {kind.toLowerCase()}</Link>
              {doc?.agreement ? <Link href={`${BASE}/quotes/${q.id}/paper/?see=agreement`} className="btn">Open agreement</Link> : null}
            </div>
          </section>

          <section className="card">
            <h2 style={{ marginBottom: 8 }}>Payment schedule</h2>
            {parts.map((p) => (
              <div key={p.seq} className="li">
                <div className="grow">
                  <p style={{ fontWeight: 600 }}>{p.name}</p>
                  <p className="mu sm">
                    {Number(p.share)}% · {WHEN[p.gate as keyof typeof WHEN] ?? ''}
                  </p>
                </div>
                <span className="n" style={{ fontWeight: 600 }}>
                  {formatMoney(p.amount)}
                </span>
              </div>
            ))}
          </section>

          <section className="card">
            <h2 style={{ marginBottom: 8 }}>Details</h2>
            <div className="li">
              <span className="mu sm grow">Valid until</span>
              <Day value={q.valid_until} variant="long" />
            </div>
            <div className="li">
              <span className="mu sm grow">Seen by client</span>
              <span className="n">{q.seen_count ?? 0} times</span>
            </div>
            {q.accepted_by ? (
              <div className="li">
                <span className="mu sm grow">Accepted by</span>
                <span>{q.accepted_by}</span>
              </div>
            ) : null}
            {q.notes ? (
              <div className="li" style={{ alignItems: 'flex-start' }}>
                <span className="mu sm" style={{ width: 70 }}>
                  Notes
                </span>
                <span className="grow sm" style={{ minWidth: 0, overflowWrap: 'anywhere', whiteSpace: 'pre-line' }}>{q.notes}</span>
              </div>
            ) : null}
          </section>

          {versions.length > 1 ? (
            <section className="card">
              <h2 style={{ marginBottom: 8 }}>Versions</h2>
              {versions.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  className="li"
                  onClick={() => router.push(`${BASE}/quotes/${v.id}/`)}
                  style={{
                    width: '100%',
                    borderLeft: 0,
                    borderRight: 0,
                    borderBottom: 0,
                    background: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    font: 'inherit',
                  }}
                >
                  <span className="grow" style={{ fontWeight: 600 }}>
                    Version {v.revision}
                  </span>
                  <span className="n">{formatMoney(v.total)}</span>
                  <Stage value={v.status} />
                </button>
              ))}
            </section>
          ) : null}

          {history.length > 0 ? (
            <section className="card">
              <h2 style={{ marginBottom: 8 }}>History</h2>
              {history.slice(0, 6).map((h) => (
                <div key={h.id} className="li">
                  <div className="grow">
                    <p className="sm">{h.action}</p>
                    <p className="mu sm">
                      {h.who || 'System'} · <Day value={h.at} />
                    </p>
                  </div>
                </div>
              ))}
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
