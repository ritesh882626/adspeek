'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import {
  Avatar,
  Empty,
  ErrorBanner,
  Loading,
  Pager,
  SourceLogo,
  Stage,
  Table,
  useList,
} from '../ui';
import { LeadsTabs } from './LeadsTabs';

export default function CompaniesClient({ initial }: { initial: any }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [view, setView] = useState<'all' | 'phone' | 'india' | 'ukus' | 'empty'>(
    (sp.get('view') as any) || 'all'
  );
  const [q, setQ] = useState(sp.get('q') || '');
  const [debouncedQ, setDebouncedQ] = useState(sp.get('q') || '');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(q);
      setPage(1);
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  const isInitial = view === 'all' && page === 1 && !debouncedQ;
  const { data, loading, error, refresh } = useList<any>(
    'leads.companies',
    { page, view, ...(debouncedQ.trim() ? { q: debouncedQ.trim() } : {}) },
    isInitial ? initial : undefined
  );

  const rows: any[] = data?.rows ?? [];
  const total = Number(data?.total ?? 0);

  return (
    <div className="lp">
      <ErrorBanner error={error} onRetry={refresh} />

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>Companies</h1>
          <p className="mu sm n">{total.toLocaleString('en-IN')} companies</p>
        </div>
        <div className="fx">
          <button
            type="button"
            className="btn"
            onClick={() => router.push(`${BASE}/leads/people/?bulk=1`)}
          >
            Add in bulk
          </button>
          <button
            type="button"
            className="btn bk"
            onClick={() => router.push(`${BASE}/leads/people/?add=1`)}
          >
            + Add lead
          </button>
        </div>
      </div>

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <LeadsTabs />
        <div className="fx">
          <div className="tabs">
            {[
              { k: 'all', l: 'All' },
              { k: 'phone', l: 'Has phone' },
              { k: 'india', l: 'India' },
              { k: 'ukus', l: 'UK and US' },
              { k: 'empty', l: 'No person yet' },
            ].map((v) => (
              <button
                key={v.k}
                type="button"
                className={`tab${view === v.k ? ' on' : ''}`}
                onClick={() => {
                  setView(v.k as any);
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
            aria-label="Search companies"
            placeholder="Search company, city..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <section key={page} className="card lp-list" style={{ padding: 0 }}>
        {loading && rows.length === 0 ? (
          <div style={{ padding: 14 }}>
            <Loading rows={5} />
          </div>
        ) : rows.length === 0 ? (
          <Empty title="No companies in this view" />
        ) : (
          <Table
            rowKey={(r) => r.id}
            rows={rows}
            onRowClick={(r) => router.push(`${BASE}/leads/companies/${r.id}/`)}
            columns={[
              {
                key: 'name',
                label: 'Company',
                render: (r) => (
                  <div className="fx nw" style={{ gap: 9 }}>
                    <Avatar name={r.name} />
                    <div>
                      <p style={{ fontWeight: 600 }}>{r.name}</p>
                      <p className="mu sm">
                        {[r.industry, r.city, r.country].filter(Boolean).join(' · ') ||
                          r.website ||
                          '—'}
                      </p>
                    </div>
                  </div>
                ),
              },
              {
                key: 'phone',
                label: 'Phone',
                hideOnMobile: true,
                render: (r) =>
                  r.phone ? (
                    <a href={`tel:${r.phone}`} className="n" onClick={(e) => e.stopPropagation()}>
                      {r.phone}
                    </a>
                  ) : (
                    <span className="mu sm">—</span>
                  ),
              },
              {
                key: 'people',
                label: 'People',
                align: 'right',
                render: (r) => <span>{r.people}</span>,
              },
              {
                key: 'stage',
                label: 'Stage',
                render: (r) =>
                  r.stage ? (
                    <Stage value={r.stage} />
                  ) : r.no_one_found ? (
                    <Stage value="No one found" />
                  ) : (
                    <span className="mu sm">No person</span>
                  ),
              },
              {
                key: 'source',
                label: 'Source',
                hideOnMobile: true,
                render: (r) => <SourceLogo source={r.source} />,
              },
            ]}
          />
        )}
      </section>

      <Pager page={page} total={total} onPage={setPage} />
    </div>
  );
}
