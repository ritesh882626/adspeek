'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import { useCrm2Me } from '../Frame';
import {
  Avatar,
  Day,
  Empty,
  ErrorBanner,
  Loading,
  Pager,
  Stage,
  Table,
  formatMoney,
  useList,
} from '../ui';
import { OlderClientDrawer } from './OlderClientDrawer';

const VIEWS = [
  { k: 'all', l: 'All' },
  { k: 'active', l: 'Active' },
  { k: 'late', l: 'Late payment' },
  { k: 'past', l: 'Past' },
] as const;

export default function ClientsListClient({ initial }: { initial: any }) {
  const router = useRouter();
  const sp = useSearchParams();
  const { me } = useCrm2Me();
  const [view, setView] = useState<(typeof VIEWS)[number]['k']>('all');
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [page, setPage] = useState(1);
  const [olderOpen, setOlderOpen] = useState(sp.get('older') === '1');

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(q);
      setPage(1);
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  const isDefault = view === 'all' && page === 1 && !debouncedQ;
  const { data, loading, error, refresh } = useList<any>(
    'clients.list',
    { page, view, ...(debouncedQ.trim() ? { q: debouncedQ.trim() } : {}) },
    isDefault ? initial : undefined
  );

  const rows: any[] = data?.rows ?? [];
  const total = Number(data?.total ?? 0);
  const namesOnly = !!data?.namesOnly;
  const canAddOlder =
    me.roles[0] === 'super_admin' || me.roles[0] === 'accounts';

  return (
    <div className="lp">
      <ErrorBanner error={error} onRetry={refresh} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>Clients</h1>
          <p className="mu sm n">{total} clients</p>
        </div>
        {canAddOlder ? (
          <button
            type="button"
            className="btn bk"
            onClick={() => setOlderOpen(true)}
          >
            + Add older client
          </button>
        ) : null}
      </div>

      {!namesOnly ? (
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
            aria-label="Search clients"
            placeholder="Search business, person..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      ) : null}

      <section key={page} className="card lp-list" style={{ padding: 0 }}>
        {loading && rows.length === 0 ? (
          <div style={{ padding: 14 }}>
            <Loading rows={5} />
          </div>
        ) : rows.length === 0 ? (
          <Empty title="No clients in this view" />
        ) : namesOnly ? (
          <Table
            rowKey={(r) => r.id}
            rows={rows}
            columns={[
              {
                key: 'business',
                label: 'Client',
                render: (r) => <span style={{ fontWeight: 600 }}>{r.business}</span>,
              },
              {
                key: 'status',
                label: 'Status',
                render: (r) => <Stage value={r.status} />,
              },
            ]}
          />
        ) : (
          <Table
            rowKey={(r) => r.id}
            rows={rows}
            onRowClick={(r) => router.push(`${BASE}/clients/${r.id}/`)}
            columns={[
              {
                key: 'business',
                label: 'Client',
                render: (r) => (
                  <div className="fx nw" style={{ gap: 9 }}>
                    <Avatar name={r.business} />
                    <div>
                      <p style={{ fontWeight: 600 }}>{r.business}</p>
                      <p className="mu sm">
                        {r.person}
                        {r.city ? ` · ${r.city}` : ''}
                      </p>
                    </div>
                  </div>
                ),
              },
              {
                key: 'status',
                label: 'Status',
                render: (r) => <Stage value={r.status} />,
              },
              {
                key: 'paid',
                label: 'Paid / Total',
                hideOnMobile: true,
                align: 'right',
                render: (r) =>
                  me.access.money.see === 'none' ? (
                    <span className="mu">—</span>
                  ) : (
                    <span>
                      {formatMoney(r.paid)} / {formatMoney(r.total)}
                    </span>
                  ),
              },
              {
                key: 'launch',
                label: 'Stage',
                hideOnMobile: true,
                render: (r) =>
                  r.stage ? (
                    <span className="sm">
                      {r.stage}
                      {r.launch_on ? (
                        <>
                          {' '}
                          · <Day value={r.launch_on} />
                        </>
                      ) : null}
                    </span>
                  ) : (
                    <span className="mu">—</span>
                  ),
              },
            ]}
          />
        )}
      </section>

      <Pager page={page} total={total} onPage={setPage} />

      <OlderClientDrawer
        open={olderOpen}
        onClose={() => setOlderOpen(false)}
        onDone={refresh}
      />
    </div>
  );
}
