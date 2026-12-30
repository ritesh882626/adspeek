'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import { useCrm2Me } from '../Frame';
import {
  Day,
  Empty,
  ErrorBanner,
  Loading,
  Money,
  Pager,
  Stage,
  Table,
  formatMoney,
  useList,
} from '../ui';

const VIEWS = [
  { k: 'all', l: 'All' },
  { k: 'waiting', l: 'Waiting' },
  { k: 'approval', l: 'Needs approval' },
  { k: 'drafts', l: 'Drafts' },
  { k: 'accepted', l: 'Accepted' },
  { k: 'expired', l: 'Expired & lost' },
] as const;

export default function QuotesListClient({ initial }: { initial: any }) {
  const router = useRouter();
  const { me } = useCrm2Me();
  const [view, setView] = useState<(typeof VIEWS)[number]['k']>('all');
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(q);
      setPage(1);
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  const isDefault = view === 'all' && page === 1 && !debouncedQ;
  const { data, loading, error, refresh } = useList<any>(
    'quotes.list',
    { page, view, ...(debouncedQ.trim() ? { q: debouncedQ.trim() } : {}) },
    isDefault ? initial : undefined
  );

  const rows: any[] = data?.rows ?? [];
  const total = Number(data?.total ?? 0);
  const bits = data?.bits ?? initial?.bits ?? {};
  const canEdit = me.access.quotes.edit !== 'none';

  return (
    <div className="lp">
      <ErrorBanner error={error} onRetry={refresh} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>Quotes</h1>
          <p className="mu sm n">{total} quotes</p>
        </div>
        {canEdit ? (
          <Link href={`${BASE}/quotes/new/`} className="btn bk">
            + New quote
          </Link>
        ) : null}
      </div>

      <div className="k4">
        <section className="card blk">
          <p className="mu sm">Waiting for a yes</p>
          <p className="big n">
            <Money amount={bits.waiting} />
          </p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            {Number(bits.waiting_n ?? 0)} open quotes
          </p>
        </section>
        <section className="card">
          <p className="mu sm">Accepted this month</p>
          <p className="big n">
            <Money amount={bits.sold} />
          </p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            {Number(bits.sold_n ?? 0)} won
          </p>
        </section>
        <section className="card">
          <p className="mu sm">Needs approval</p>
          <p className="big n">{Number(bits.approve_n ?? 0)}</p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            Discounts over limit
          </p>
        </section>
        <section className="card">
          <p className="mu sm">Ending in 7 days</p>
          <p className="big n">{Number(bits.ending_n ?? 0)}</p>
          <p className="mu sm" style={{ marginTop: 3 }}>
            Follow up soon
          </p>
        </section>
      </div>

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div className="tabs">
          {VIEWS.map((v) => (
            <button
              key={v.k}
              type="button"
              className={`tab${view === v.k ? ' on' : ''}`}
              onClick={() => {
                setView(v.k);
                setPage(1);
              }}
            >
              {v.l}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="inp"
          style={{ width: 220 }}
          aria-label="Search quotes"
          placeholder="Search number, client..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <section key={page} className="card lp-list" style={{ padding: 0 }}>
        {loading && rows.length === 0 ? (
          <div style={{ padding: 14 }}>
            <Loading rows={5} />
          </div>
        ) : rows.length === 0 ? (
          <Empty
            title="No quotes in this view"
            action={
              canEdit ? (
                <Link href={`${BASE}/quotes/new/`} className="btn bk">
                  Make a quote
                </Link>
              ) : undefined
            }
          />
        ) : (
          <Table
            rowKey={(r) => r.id}
            rows={rows}
            onRowClick={(r) => router.push(`${BASE}/quotes/${r.id}/`)}
            columns={[
              {
                key: 'who',
                label: 'Quote',
                render: (r) => (
                  <div>
                    <p style={{ fontWeight: 600 }}>{r.who || r.number}</p>
                    <p className="mu sm">
                      {r.number}
                      {r.revision > 1 ? ` v${r.revision}` : ''} · {r.title}
                    </p>
                  </div>
                ),
              },
              {
                key: 'status',
                label: 'Status',
                render: (r) => <Stage value={r.status} />,
              },
              {
                key: 'total',
                label: 'Total',
                align: 'right',
                render: (r) => (
                  <div style={{ fontWeight: 600 }}>
                    {formatMoney(r.total)}
                    {Number(r.monthly ?? 0) > 0 ? (
                      <p className="mu sm" style={{ fontWeight: 400 }}>
                        +{formatMoney(r.monthly)}/mo
                      </p>
                    ) : null}
                  </div>
                ),
              },
              {
                key: 'valid',
                label: 'Valid until',
                hideOnMobile: true,
                align: 'right',
                render: (r) => <Day value={r.valid_until} />,
              },
            ]}
          />
        )}
      </section>

      <Pager page={page} total={total} onPage={setPage} />
    </div>
  );
}
