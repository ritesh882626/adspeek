'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import { Empty, ErrorBanner, Loading, Pager, SearchBox, useList } from '../ui';
import { EndMeeting, MeetingDrawer } from './MeetingDrawer';
import { MeetingRow } from './MeetingRow';

const VIEWS = [{ k: 'coming', l: 'Coming' }, { k: 'today', l: 'Today' }, { k: 'notes', l: 'Write notes' }, { k: 'past', l: 'Past' }] as const;
const NONE: Record<string, string> = { coming: 'No meeting is planned', today: 'No meeting today', notes: 'All notes are written', past: 'No past meetings yet' };

export default function MeetingsClient({ initial }: { initial: any }) {
  const router = useRouter(); const sp = useSearchParams();
  const [view, setView] = useState<(typeof VIEWS)[number]['k']>((sp.get('view') as any) || 'coming');
  const [q, setQ] = useState(''); const [find, setFind] = useState(''); const [page, setPage] = useState(1); const [mine, setMine] = useState(false);
  useEffect(() => { const t = setTimeout(() => { setFind(q.trim()); setPage(1); }, 200); return () => clearTimeout(t); }, [q]);
  const { data, loading, error, refresh } = useList<any>('meetings.list', { page, view, mine: mine ? 'yes' : 'no', ...(find ? { q: find } : {}) }, view === 'coming' && page === 1 && !find && !mine ? initial : undefined);
  const [add, setAdd] = useState(sp.get('add') === '1'); const [edit, setEdit] = useState<any>(null); const [end, setEnd] = useState<any>(null);
  const rows: any[] = data?.rows ?? []; const n = data?.counts ?? {};
  return (
    <div className="lp">
      <ErrorBanner error={error} onRetry={refresh} />
      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div><h1>Meetings</h1><p className="mu sm">Plan a call, send the invite, write what was said. The lead moves on by itself.</p></div>
        <button type="button" className="btn bk" onClick={() => setAdd(true)}>+ Plan a meeting</button>
      </div>
      <div className="fx sb" style={{ marginBottom: 14 }}>
        <div className="tabs" role="tablist" aria-label="Meeting views">
          {VIEWS.map((v) => <button key={v.k} type="button" className={`tab${view === v.k ? ' on' : ''}`} onClick={() => { setView(v.k); setPage(1); }}>{v.l} <span className="n sm">{Number(n[v.k] ?? 0)}</span></button>)}
        </div>
        <div className="fx">
          <button type="button" className={`tab brd${mine ? ' on' : ''}`} aria-pressed={mine} onClick={() => { setMine((x) => !x); setPage(1); }}>Only mine</button>
          <SearchBox label="Search meetings" placeholder="Name, company..." value={q} onChange={setQ} />
        </div>
      </div>
      <section key={`${view}${page}`} className="card lp-list" style={{ padding: '4px 16px' }}>
        {loading && !rows.length ? <Loading rows={4} /> : rows.length ? rows.map((m) => <MeetingRow key={m.id} m={m} onEdit={setEdit} onEnd={setEnd} />) : <Empty title={NONE[view]} />}
      </section>
      <Pager page={page} total={Number(data?.total ?? 0)} onPage={setPage} />
      <MeetingDrawer open={add || !!edit} meeting={edit} onClose={() => { setAdd(false); setEdit(null); }} onSaved={refresh} />
      <EndMeeting meeting={end} onClose={() => setEnd(null)} onSaved={(x) => { void refresh(); if (x === 'quote' && end?.person_id) router.push(`${BASE}/quotes/new/?person=${end.person_id}`); }} />
    </div>
  );
}
