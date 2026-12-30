'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { SOURCES, STAGES } from '../constants';
import { get } from '@/lib/crm2/client';
import { BASE } from '@/lib/crm2/env';
import { useCrm2Me } from '../Frame';
import {
  Avatar,
  Day,
  Drawer,
  Empty,
  ErrorBanner,
  Loading,
  Pager,
  SourceLogo,
  Stage,
  useList,
  useSave,
  useToast,
} from '../ui';
import { AddPersonDrawer } from './AddPersonDrawer';
import { BulkDrawer } from './BulkDrawer';
import { LeadsTabs } from './LeadsTabs';
import { OutreachDrawer, type OutreachRecipient } from './OutreachDrawer';
import { PersonDrawer } from './PersonDrawer';

function toggleCsv(current: string, item: string): string {
  const arr = current ? current.split(',').filter(Boolean) : [];
  if (arr.includes(item)) return arr.filter((x) => x !== item).join(',');
  return [...arr, item].join(',');
}

export default function PeopleClient({
  initial,
  initialTeam,
}: {
  initial: any;
  initialTeam: any[];
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const { me } = useCrm2Me();
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();

  const [q, setQ] = useState(sp.get('q') || '');
  const [debouncedQ, setDebouncedQ] = useState(sp.get('q') || '');
  const [stage, setStage] = useState(sp.get('stage') || '');
  const [source, setSource] = useState(sp.get('source') || '');
  const [country, setCountry] = useState(sp.get('country') || '');
  const [view, setView] = useState<'all' | 'today' | 'nocontact'>(
    (sp.get('view') as any) || 'all'
  );
  const [has, setHas] = useState<'' | 'email' | 'phone'>((sp.get('has') as any) || '');
  const [sort, setSort] = useState<'next' | 'new' | 'name'>(
    (sp.get('sort') as any) || 'next'
  );
  const [page, setPage] = useState(Number(sp.get('page') || 1));

  const [personId, setPersonId] = useState<string | null>(sp.get('person'));
  const [addOpen, setAddOpen] = useState(sp.get('add') === '1' || sp.get('new') === '1');
  const [bulkOpen, setBulkOpen] = useState(sp.get('bulk') === '1');
  const [emailOpen, setEmailOpen] = useState(sp.get('email') === '1');
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [emailRecipients, setEmailRecipients] = useState<OutreachRecipient[]>([]);
  const [stageMenuId, setStageMenuId] = useState<string | null>(null);
  const [sourceMenuId, setSourceMenuId] = useState<string | null>(null);
  const [undoDeleted, setUndoDeleted] = useState<{ ids: string[]; label: string } | null>(
    null
  );

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(q);
      setPage(1);
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  const queryParams: Record<string, string | number> = {
    page,
    view,
    sort,
  };
  if (debouncedQ.trim()) queryParams.q = debouncedQ.trim();
  if (stage) queryParams.stage = stage;
  if (source) queryParams.source = source;
  if (country) queryParams.country = country;
  if (has) queryParams.has = has;

  const isDefaultInitial =
    page === 1 &&
    view === 'all' &&
    sort === 'next' &&
    !debouncedQ &&
    !stage &&
    !source &&
    !country &&
    !has;

  const { data, loading, error: loadErr, refresh } = useList<any>(
    'leads.people',
    queryParams,
    isDefaultInitial ? initial : undefined
  );

  const rows: any[] = data?.rows ?? [];
  const total = Number(data?.total ?? 0);
  const facets = data?.facets ?? { stage: [], source: [], country: [], has: {} };
  const isOwner = me.roles[0] === 'super_admin';
  const canEmail = me.roles[0] !== 'researcher' && me.access.leads.edit !== 'none';

  useEffect(() => {
    if (total > 0 && rows.length === 0 && page > 1) {
      setPage(1);
    }
  }, [total, rows.length, page]);

  const activeFilterCount =
    (stage ? stage.split(',').length : 0) +
    (source ? source.split(',').length : 0) +
    (country ? country.split(',').length : 0) +
    (has ? 1 : 0) +
    (view !== 'all' ? 1 : 0);

  function clearFilters() {
    setQ('');
    setDebouncedQ('');
    setStage('');
    setSource('');
    setCountry('');
    setHas('');
    setView('all');
    setPage(1);
  }

  async function quickStage(p: any, nextStage: string) {
    setStageMenuId(null);
    let lostReason: string | null = null;
    if (nextStage === 'Lost') {
      const r = window.prompt('Why was this lead lost?');
      if (r === null) return;
      lostReason = r.trim() || 'Lost';
    }
    const res = await run('person.edit', {
      id: p.id,
      version: Number(p.version),
      stage: nextStage,
      ...(lostReason ? { lost_reason: lostReason } : {}),
    });
    if (res.ok) {
      show(`${p.name} moved to ${nextStage}`);
      await refresh();
    } else {
      show(`${p.name} is back in ${p.stage}`, 'err');
    }
  }

  async function quickSource(p: any, nextSource: string) {
    setSourceMenuId(null);
    const res = await run('person.edit', {
      id: p.id,
      version: Number(p.version),
      source: nextSource,
    });
    if (res.ok) {
      show(`Source changed to ${nextSource}`);
      await refresh();
    }
  }

  async function bulkUpdate(payload: {
    stage?: string;
    source?: string;
    owner_id?: string;
  }) {
    if (selectedIds.length === 0) return;
    const ids = selectedIds.slice(0, 200);
    const res = await run('people.edit', { ids, ...payload });
    if (res.ok) {
      const ch = Number(res.data?.changed ?? ids.length);
      const skip = Number(res.data?.skipped ?? 0);
      show(
        skip > 0
          ? `${ch} changed, ${skip} are not yours`
          : `${ch} changed`
      );
      setSelectedIds([]);
      await refresh();
    }
  }

  async function bulkDelete() {
    if (selectedIds.length === 0) return;
    const deleted: string[] = [];
    for (const id of selectedIds) {
      const res = await run('row.remove', { table: 'people', id });
      if (res.ok) deleted.push(id);
    }
    if (deleted.length > 0) {
      setSelectedIds([]);
      setUndoDeleted({
        ids: deleted,
        label: `${deleted.length} deleted`,
      });
      setTimeout(() => {
        setUndoDeleted((prev) => (prev?.ids === deleted ? null : prev));
      }, 8000);
      await refresh();
    }
  }

  async function bringBackDeleted() {
    if (!undoDeleted) return;
    for (const id of undoDeleted.ids) {
      await run('row.bringBack', { table: 'people', id });
    }
    setUndoDeleted(null);
    show('Restored');
    await refresh();
  }

  async function downloadCsv() {
    const res = await get<any[]>('download', { what: 'people' });
    if (!res.ok || !Array.isArray(res.data)) {
      show('Could not download CSV', 'err');
      return;
    }
    const items = res.data;
    if (items.length === 0) {
      show('Nothing to download');
      return;
    }
    const cols = Object.keys(items[0]);
    const safeCell = (v: unknown) => {
      const s = String(v ?? '');
      const prefixed = /^[=+\-@]/.test(s) ? `'${s}` : s;
      return `"${prefixed.replace(/"/g, '""')}"`;
    };
    const csv = [
      cols.join(','),
      ...items.map((r) => cols.map((c) => safeCell(r[c])).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'adspeek-people.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  function openEmailForSelected() {
    const chosen = rows
      .filter((r) => selectedIds.includes(r.id))
      .map((r) => ({
        id: r.id,
        name: r.name,
        email: r.email,
        company: r.company,
      }));
    setEmailRecipients(chosen);
    setEmailOpen(true);
  }

  function renderFilterBody() {
    return (
      <div className="col" style={{ gap: 14 }}>
        <div>
          <p className="mu sm" style={{ fontWeight: 600, marginBottom: 6 }}>
            View
          </p>
          <div className="col" style={{ gap: 4 }}>
            {[
              { k: 'all', l: 'All people' },
              { k: 'today', l: 'Due today' },
              { k: 'nocontact', l: 'No email or phone' },
            ].map((v) => (
              <button
                key={v.k}
                type="button"
                className={`tab${view === v.k ? ' on' : ''}`}
                style={{ justifyContent: 'space-between' }}
                onClick={() => {
                  setView(v.k as any);
                  setPage(1);
                }}
              >
                <span>{v.l}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mu sm" style={{ fontWeight: 600, marginBottom: 6 }}>
            Stage
          </p>
          <div className="col" style={{ gap: 3 }}>
            {(facets.stage ?? []).map((f: any) => {
              const on = stage.split(',').includes(f.k);
              return (
                <button
                  key={f.k}
                  type="button"
                  className={`pop-item`}
                  style={on ? { background: '#121318', color: '#FFF' } : undefined}
                  onClick={() => {
                    setStage(toggleCsv(stage, f.k));
                    setPage(1);
                  }}
                >
                  <span>{f.k}</span>
                  <span className="n sm">{f.n}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mu sm" style={{ fontWeight: 600, marginBottom: 6 }}>
            Source
          </p>
          <div className="col" style={{ gap: 3 }}>
            {(facets.source ?? []).map((f: any) => {
              const on = source.split(',').includes(f.k);
              return (
                <button
                  key={f.k}
                  type="button"
                  className="pop-item"
                  style={on ? { background: '#121318', color: '#FFF' } : undefined}
                  onClick={() => {
                    setSource(toggleCsv(source, f.k));
                    setPage(1);
                  }}
                >
                  <span>{f.k}</span>
                  <span className="n sm">{f.n}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mu sm" style={{ fontWeight: 600, marginBottom: 6 }}>
            Has contact
          </p>
          <div className="fx" style={{ gap: 6 }}>
            <button
              type="button"
              className={`tab${has === 'email' ? ' on' : ''}`}
              onClick={() => {
                setHas(has === 'email' ? '' : 'email');
                setPage(1);
              }}
            >
              Email ({facets.has?.email ?? 0})
            </button>
            <button
              type="button"
              className={`tab${has === 'phone' ? ' on' : ''}`}
              onClick={() => {
                setHas(has === 'phone' ? '' : 'phone');
                setPage(1);
              }}
            >
              Phone ({facets.has?.phone ?? 0})
            </button>
          </div>
        </div>

        {(facets.country ?? []).length > 0 ? (
          <div>
            <p className="mu sm" style={{ fontWeight: 600, marginBottom: 6 }}>
              Country
            </p>
            <div className="col" style={{ gap: 3 }}>
              {facets.country.slice(0, 6).map((f: any) => {
                const on = country.split(',').includes(f.k);
                return (
                  <button
                    key={f.k}
                    type="button"
                    className="pop-item"
                    style={on ? { background: '#121318', color: '#FFF' } : undefined}
                    onClick={() => {
                      setCountry(toggleCsv(country, f.k));
                      setPage(1);
                    }}
                  >
                    <span>{f.k}</span>
                    <span className="n sm">{f.n}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div>
      <ErrorBanner error={error || loadErr} onDismiss={clearError} />

      {undoDeleted ? (
        <div
          className="card blk fx sb"
          style={{ marginBottom: 12, padding: '10px 14px' }}
          role="status"
        >
          <span>{undoDeleted.label}</span>
          <button type="button" className="btn lm" onClick={bringBackDeleted}>
            Undo
          </button>
        </div>
      ) : null}

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div>
          <h1>People</h1>
          <p className="mu sm n">{total} in this view</p>
        </div>
        <div className="fx">
          {isOwner ? (
            <button type="button" className="btn" onClick={downloadCsv}>
              Download CSV
            </button>
          ) : null}
          <button
            type="button"
            className="btn"
            onClick={() => setBulkOpen(true)}
          >
            Add in bulk
          </button>
          <button
            type="button"
            className="btn bk"
            onClick={() => setAddOpen(true)}
          >
            + Add lead
          </button>
        </div>
      </div>

      <div className="fx sb" style={{ marginBottom: 14 }}>
        <LeadsTabs />
        <div className="fx">
          <input
            type="search"
            className="inp"
            style={{ width: 220 }}
            aria-label="Search people"
            placeholder="Search name, email, company..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select
            className="sel"
            style={{ width: 130 }}
            aria-label="Sort people"
            value={sort}
            onChange={(e) => setSort(e.target.value as any)}
          >
            <option value="next">Next date</option>
            <option value="new">Newest</option>
            <option value="name">Name</option>
          </select>
          <button
            type="button"
            className="btn m"
            onClick={() => setFilterSheetOpen(true)}
          >
            Filters
            {activeFilterCount > 0 ? (
              <span className="ct">{activeFilterCount}</span>
            ) : null}
          </button>
        </div>
      </div>

      {activeFilterCount > 0 ? (
        <div className="fx" style={{ gap: 6, marginBottom: 12 }}>
          {stage
            .split(',')
            .filter(Boolean)
            .map((s) => (
              <span key={`st-${s}`} className="chip" style={{ gap: 6 }}>
                Stage: {s}
                <button
                  type="button"
                  aria-label={`Remove ${s}`}
                  onClick={() => setStage(toggleCsv(stage, s))}
                  style={{ border: 0, background: 'none', cursor: 'pointer', padding: 0 }}
                >
                  ×
                </button>
              </span>
            ))}
          {source
            .split(',')
            .filter(Boolean)
            .map((s) => (
              <span key={`sr-${s}`} className="chip" style={{ gap: 6 }}>
                Source: {s}
                <button
                  type="button"
                  aria-label={`Remove ${s}`}
                  onClick={() => setSource(toggleCsv(source, s))}
                  style={{ border: 0, background: 'none', cursor: 'pointer', padding: 0 }}
                >
                  ×
                </button>
              </span>
            ))}
          {country
            .split(',')
            .filter(Boolean)
            .map((c) => (
              <span key={`co-${c}`} className="chip" style={{ gap: 6 }}>
                {c}
                <button
                  type="button"
                  aria-label={`Remove ${c}`}
                  onClick={() => setCountry(toggleCsv(country, c))}
                  style={{ border: 0, background: 'none', cursor: 'pointer', padding: 0 }}
                >
                  ×
                </button>
              </span>
            ))}
          {has ? (
            <span className="chip" style={{ gap: 6 }}>
              Has {has}
              <button
                type="button"
                aria-label="Remove contact filter"
                onClick={() => setHas('')}
                style={{ border: 0, background: 'none', cursor: 'pointer', padding: 0 }}
              >
                ×
              </button>
            </span>
          ) : null}
          <button type="button" className="btn" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      ) : null}

      {selectedIds.length > 0 ? (
        <div
          className="card blk fx sb"
          style={{ marginBottom: 12, padding: '10px 14px' }}
        >
          <span className="n">{selectedIds.length} selected</span>
          <div className="fx" style={{ gap: 6 }}>
            {canEmail ? (
              <button
                type="button"
                className="btn lm"
                onClick={openEmailForSelected}
              >
                Email
              </button>
            ) : null}
            <select
              className="sel"
              style={{ width: 130, minHeight: 30 }}
              aria-label="Bulk change stage"
              value=""
              onChange={(e) => {
                if (e.target.value) void bulkUpdate({ stage: e.target.value });
              }}
            >
              <option value="">Change stage...</option>
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              className="sel"
              style={{ width: 130, minHeight: 30 }}
              aria-label="Bulk change source"
              value=""
              onChange={(e) => {
                if (e.target.value) void bulkUpdate({ source: e.target.value });
              }}
            >
              <option value="">Change source...</option>
              {SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {isOwner && initialTeam.length > 0 ? (
              <select
                className="sel"
                style={{ width: 130, minHeight: 30 }}
                aria-label="Give to teammate"
                value=""
                onChange={(e) => {
                  if (e.target.value) void bulkUpdate({ owner_id: e.target.value });
                }}
              >
                <option value="">Give to...</option>
                {initialTeam.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            ) : null}
            <button
              type="button"
              className="btn"
              disabled={saving}
              onClick={bulkDelete}
            >
              Delete
            </button>
          </div>
        </div>
      ) : null}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr)',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <aside
            className="card d"
            style={{ width: 224, flex: 'none', padding: 14 }}
          >
            {renderFilterBody()}
          </aside>

          <section className="card grow" style={{ padding: 0 }}>
            {loading && rows.length === 0 ? (
              <div style={{ padding: 14 }}>
                <Loading rows={5} />
              </div>
            ) : rows.length === 0 ? (
              <Empty
                title="Nobody found"
                hint="Try clearing some filters or searching another name."
                action={
                  <button type="button" className="btn" onClick={clearFilters}>
                    Clear filters
                  </button>
                }
              />
            ) : (
              <div className="scr">
                <table className="tb n">
                  <thead>
                    <tr>
                      <th scope="col" style={{ width: 32 }}>
                        <input
                          type="checkbox"
                          aria-label="Select all people on this page"
                          checked={
                            rows.length > 0 &&
                            rows.every((r) => selectedIds.includes(r.id))
                          }
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedIds(rows.map((r) => r.id));
                            } else {
                              setSelectedIds([]);
                            }
                          }}
                        />
                      </th>
                      <th scope="col">Person</th>
                      <th scope="col" className="d">
                        Company
                      </th>
                      <th scope="col">Stage</th>
                      <th scope="col" className="d">
                        Source
                      </th>
                      <th scope="col" className="d rt">
                        Next
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((p) => {
                      const checked = selectedIds.includes(p.id);
                      return (
                        <tr
                          key={p.id}
                          data-click="true"
                          onClick={() => setPersonId(p.id)}
                        >
                          <td onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              aria-label={`Select ${p.name}`}
                              checked={checked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedIds((prev) => [...prev, p.id]);
                                } else {
                                  setSelectedIds((prev) =>
                                    prev.filter((x) => x !== p.id)
                                  );
                                }
                              }}
                            />
                          </td>
                          <td>
                            <div className="fx nw" style={{ gap: 9 }}>
                              <Avatar name={p.name} />
                              <div style={{ minWidth: 0 }}>
                                <p style={{ fontWeight: 600 }}>{p.name}</p>
                                <p className="mu sm">
                                  {p.email || p.phone || p.job || 'No contact'}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="d">
                            {p.company_id ? (
                              <Link
                                href={`${BASE}/leads/companies/${p.company_id}/`}
                                onClick={(e) => e.stopPropagation()}
                                style={{ fontWeight: 500 }}
                              >
                                {p.company}
                              </Link>
                            ) : (
                              <span className="mu">—</span>
                            )}
                          </td>
                          <td
                            style={{ position: 'relative' }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              aria-label={`Change stage for ${p.name}`}
                              onClick={() =>
                                setStageMenuId((v) => (v === p.id ? null : p.id))
                              }
                              style={{
                                border: 0,
                                background: 'none',
                                padding: 0,
                                cursor: 'pointer',
                              }}
                            >
                              <Stage value={p.stage} />
                            </button>
                            {stageMenuId === p.id ? (
                              <div className="pop pop-left" style={{ width: 150 }}>
                                {STAGES.map((st) => (
                                  <button
                                    key={st}
                                    type="button"
                                    className="pop-item"
                                    onClick={() => quickStage(p, st)}
                                  >
                                    <span>{st}</span>
                                  </button>
                                ))}
                              </div>
                            ) : null}
                          </td>
                          <td
                            className="d"
                            style={{ position: 'relative' }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              aria-label={`Change source for ${p.name}`}
                              onClick={() =>
                                setSourceMenuId((v) => (v === p.id ? null : p.id))
                              }
                              style={{
                                border: 0,
                                background: 'none',
                                padding: 0,
                                cursor: 'pointer',
                              }}
                            >
                              <SourceLogo source={p.source} />
                            </button>
                            {sourceMenuId === p.id ? (
                              <div className="pop pop-left" style={{ width: 170 }}>
                                {SOURCES.map((sr) => (
                                  <button
                                    key={sr}
                                    type="button"
                                    className="pop-item"
                                    onClick={() => quickSource(p, sr)}
                                  >
                                    <span>{sr}</span>
                                  </button>
                                ))}
                              </div>
                            ) : null}
                          </td>
                          <td className="d rt">
                            {p.next_on ? <Day value={p.next_on} /> : <span className="mu">—</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>

      <Pager page={page} total={total} onPage={setPage} />

      <Drawer
        open={filterSheetOpen}
        onClose={() => setFilterSheetOpen(false)}
        title="Filters"
        footer={
          <>
            <button type="button" className="btn" onClick={clearFilters}>
              Clear all
            </button>
            <button
              type="button"
              className="btn bk"
              onClick={() => setFilterSheetOpen(false)}
            >
              Show {total} people
            </button>
          </>
        }
      >
        {renderFilterBody()}
      </Drawer>

      <PersonDrawer
        personId={personId}
        onClose={() => {
          setPersonId(null);
          if (sp.get('person')) router.replace(`${BASE}/leads/people/`);
        }}
        onChanged={refresh}
        onOpenEmail={(person) => {
          setEmailRecipients([
            {
              id: person.id,
              name: person.name,
              email: person.email,
              company: person.company,
            },
          ]);
          setEmailOpen(true);
        }}
      />

      <AddPersonDrawer
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdded={refresh}
        onOpenPerson={(id) => setPersonId(id)}
      />

      <BulkDrawer
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        onDone={refresh}
      />

      <OutreachDrawer
        open={emailOpen}
        recipients={emailRecipients}
        onRemove={(id) =>
          setEmailRecipients((prev) => prev.filter((r) => r.id !== id))
        }
        onClose={() => setEmailOpen(false)}
        onSent={refresh}
      />
    </div>
  );
}
