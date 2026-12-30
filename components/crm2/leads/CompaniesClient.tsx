'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import {
  Avatar,
  Drawer,
  Empty,
  ErrorBanner,
  Loading,
  Pager,
  SearchBox,
  Select,
  SourceLogo,
  Stage,
  Table,
  useList,
} from '../ui';
import { CompanyFilter, HAS, NO_FILTER, filterCount, type CoFilter } from './CompanyFilter';
import { LeadsTabs } from './LeadsTabs';

export default function CompaniesClient({ initial }: { initial: any }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [f, setF] = useState<CoFilter>(() => { const l = (k: string) => (sp.get(k) || '').split('|').filter(Boolean); const v = sp.get('view'); return { industry: l('industry'), country: v === 'india' ? ['India'] : v === 'ukus' ? ['United Kingdom', 'United States'] : l('country'), source: l('source'), has: v === 'phone' ? ['phone'] : l('has'), stage: l('stage'), people: v === 'empty' ? 'none' : (l('people')[0] as any) || '' }; });
  const [sort, setSort] = useState<'old' | 'new' | 'name' | 'name_desc'>((sp.get('sort') as any) || 'old');
  const [sheet, setSheet] = useState(false);
  const { data: facets } = useList<any>('leads.companyFacets');
  const change = (x: CoFilter) => { setF(x); setPage(1); };
  const count = filterCount(f);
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

  const ask = { ...(debouncedQ.trim() ? { q: debouncedQ.trim() } : {}), ...(f.industry.length ? { industry: f.industry.join('|') } : {}), ...(f.country.length ? { country: f.country.join('|') } : {}), ...(f.source.length ? { source: f.source.join('|') } : {}), ...(f.has.length ? { has: f.has.join('|') } : {}), ...(f.stage.length ? { stage: f.stage.join('|') } : {}), ...(f.people ? { people: f.people } : {}), ...(sort !== 'old' ? { sort } : {}) };
  const isInitial = page === 1 && Object.keys(ask).length === 0;
  const { data, loading, error, refresh } = useList<any>('leads.companies', { page, ...ask }, isInitial ? initial : undefined);
  // The filters stay in the address, so going back from a company keeps them.
  const qs = new URLSearchParams(ask as Record<string, string>).toString();
  useEffect(() => { window.history.replaceState(null, '', `${BASE}/leads/companies/${qs ? `?${qs}` : ''}`); }, [qs]);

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
          <SearchBox label="Search companies" placeholder="Search company, city..." value={q} onChange={setQ} />
          <Select className="sel" style={{ width: 140 }} aria-label="Sort companies" value={sort} onChange={(e) => { setSort(e.target.value as any); setPage(1); }}><option value="old">Oldest first</option><option value="new">Newest first</option><option value="name">Name, A to Z</option><option value="name_desc">Name, Z to A</option></Select>
          <button type="button" className={`btn${count ? ' lm' : ''}`} onClick={() => setSheet(true)}>Filters{count ? <span className="ct">{count}</span> : null}</button>
        </div>
      </div>

      {count ? (
        <div className="fx" style={{ gap: 6, marginBottom: 12 }}>
          {(['industry', 'country', 'source', 'has', 'stage'] as const).flatMap((k) => f[k].map((v) => <span key={k + v} className="chip" style={{ gap: 6 }}>{k === 'has' ? `Has ${HAS[v].toLowerCase()}` : v}<button type="button" className="chx" aria-label={`Remove ${v}`} onClick={() => change({ ...f, [k]: f[k].filter((x) => x !== v) })}>×</button></span>))}
          {f.people ? <span className="chip" style={{ gap: 6 }}>{f.people === 'none' ? 'Nobody yet' : 'Has a person'}<button type="button" className="chx" aria-label="Remove people filter" onClick={() => change({ ...f, people: '' })}>×</button></span> : null}
          <button type="button" className="btn slim" onClick={() => change(NO_FILTER)}>Clear all</button>
        </div>
      ) : null}

      <section key={page} className="card lp-list" style={{ padding: 0 }}>
        {loading && rows.length === 0 ? (
          <div style={{ padding: 14 }}>
            <Loading rows={5} />
          </div>
        ) : rows.length === 0 ? (
          <Empty title={count || debouncedQ ? "No company fits these filters" : "No companies yet"} />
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

      <Drawer open={sheet} onClose={() => setSheet(false)} title="Filter companies" subtitle={`${total.toLocaleString('en-IN')} found`} footer={<><button type="button" className="btn" disabled={!count} onClick={() => change(NO_FILTER)}>Clear all</button><button type="button" className="btn bk" onClick={() => setSheet(false)}>Show {total.toLocaleString('en-IN')} companies</button></>}>
        {facets ? <CompanyFilter f={f} facets={facets} onChange={change} /> : <Loading rows={6} />}
      </Drawer>
    </div>
  );
}
