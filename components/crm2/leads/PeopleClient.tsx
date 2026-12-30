'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { SOURCES, STAGES } from '../constants';
import { get } from '@/lib/crm2/client';
import { BASE } from '@/lib/crm2/env';
import type { ActionInput } from '@/lib/crm2/actions';
import { useCrm2Me } from '../Frame';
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
  askLost,
  useAsk,
  useList,
  useSave,
  useToast,
} from '../ui';
import { LastContact, LogDrawer, NextContact, StagePick, useLead } from './FollowUp';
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
  const ask = useAsk();
  const { run, saving, error, clearError } = useSave();

  const [q, setQ] = useState(sp.get('q') || '');
  const [debouncedQ, setDebouncedQ] = useState(sp.get('q') || '');
  const [stage, setStage] = useState(sp.get('stage') || '');
  const [source, setSource] = useState(sp.get('source') || '');
  const [country, setCountry] = useState(sp.get('country') || '');
  const [view, setView] = useState<'all' | 'today' | 'never' | 'nodate' | 'nocontact'>(
    (sp.get('view') as any) || 'all'
  );
  const [has, setHas] = useState<'' | 'email' | 'phone'>((sp.get('has') as any) || '');
  const [sort, setSort] = useState<'next' | 'new' | 'name' | 'quiet'>(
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
  const [logFor, setLogFor] = useState<any | null>(null);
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

  // The search and the bell can open a lead or a view while this page is already open.
  const spPerson = sp.get('person');
  const spView = sp.get('view');
  useEffect(() => { if (spPerson) setPersonId(spPerson); }, [spPerson]);
  useEffect(() => { if (spView) { setView(spView as any); setPage(1); } }, [spView]);
  const spAdd = sp.get('add') || sp.get('new');
  useEffect(() => { if (spAdd === '1') setAddOpen(true); }, [spAdd]);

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

  const lead = useLead(refresh);
  const rows: any[] = data?.rows ?? [];
  const total = Number(data?.total ?? 0);
  const facets = data?.facets ?? { stage: [], source: [], country: [], has: {} };
  const isOwner = me.roles[0] === 'super_admin';
  const canEdit = me.access.leads.edit !== 'none';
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

  async function bulkUpdate(payload: Omit<ActionInput<'people.edit'>, 'ids'>) {
    if (selectedIds.length === 0) return;
    const ids = selectedIds.slice(0, 200);
    if (payload.stage === 'Lost') {
      const why = await askLost(ask, ids.length === 1 ? 'this lead' : `these ${ids.length} leads`);
      if (why === null) return;
      payload = { ...payload, lost_reason: why };
    }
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
              { k: 'today', l: 'Contact today' },
              { k: 'never', l: 'Not contacted yet' },
              { k: 'nodate', l: 'No next date' },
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
                <span className="n sm">{Number(facets.views?.[v.k] ?? 0)}</span>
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
    <div className="lp">
      <ErrorBanner error={error || lead.error || loadErr} onDismiss={() => { clearError(); lead.clearError(); }} />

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
          <SearchBox label="Search people" placeholder="Name, phone, company..." value={q} onChange={setQ} />
          <Select
            className="sel"
            style={{ width: 150 }}
            aria-label="Sort people"
            value={sort}
            onChange={(e) => setSort(e.target.value as any)}
          >
            <option value="next">Follow-up date</option>
            <option value="quiet">Longest quiet</option>
            <option value="new">Newest</option>
            <option value="name">Name</option>
          </Select>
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
            <Select
              className="sel"
              style={{ width: 130, minHeight: 30 }}
              aria-label="Bulk change stage"
              value=""
              onChange={(e) => {
                if (e.target.value) void bulkUpdate({ stage: e.target.value as any });
              }}
            >
              <option value="">Change stage...</option>
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
            <Select
              className="sel"
              style={{ width: 130, minHeight: 30 }}
              aria-label="Bulk change source"
              value=""
              onChange={(e) => {
                if (e.target.value) void bulkUpdate({ source: e.target.value as any });
              }}
            >
              <option value="">Change source...</option>
              {SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
            {isOwner && initialTeam.length > 0 ? (
              <Select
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
              </Select>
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

      <div className="lp-row" style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <aside
            className="card d lp-list"
            style={{ width: 224, flex: 'none', padding: 14 }}
          >
            {renderFilterBody()}
          </aside>

          <section key={page} className="card grow lp-list" style={{ padding: 0 }}>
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
                      <th scope="col" className="d">Last contact</th>
                      <th scope="col">Follow up</th>
                      <th scope="col" className="d">Source</th>
                      <th scope="col" className="d rt"><span className="sr">Log a contact</span></th>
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
                          <td>
                            {canEdit ? <StagePick p={p} onPick={(x) => void lead.stage(p, x)} /> : <Stage value={p.stage} />}
                          </td>
                          <td className="d"><LastContact p={p} /></td>
                          <td>
                            <NextContact p={p} onSet={(x) => void lead.next(p, x)} onReason={() => void lead.reason(p)} />
                          </td>
                          <td className="d srcc"><SourceLogo source={p.source} /></td>
                          <td className="d rt">
                            {canEdit ? <button type="button" className="btn slim" aria-label={`Log a contact with ${p.name}`} onClick={(e) => { e.stopPropagation(); setLogFor(p); }}>Log</button> : null}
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

      <LogDrawer person={logFor} onClose={() => setLogFor(null)} onSaved={refresh} />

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
