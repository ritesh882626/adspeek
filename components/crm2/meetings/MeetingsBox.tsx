'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import { EndMeeting, MeetingDrawer, type MeetingWith } from './MeetingDrawer';
import { MeetingRow } from './MeetingRow';

/** Meetings of one lead, client or project, with a button to plan the next one. */
export function MeetingsBox({ rows, about, onChanged, can = true }: { rows: any[]; about: MeetingWith; onChanged: () => void; can?: boolean }) {
  const router = useRouter();
  const [add, setAdd] = useState(false); const [edit, setEdit] = useState<any>(null); const [end, setEnd] = useState<any>(null);
  return (
    <section className="card">
      <div className="fx sb" style={{ marginBottom: rows.length ? 8 : 0 }}><h2>Meetings</h2>{can ? <button type="button" className="btn" onClick={() => setAdd(true)}>+ Plan a meeting</button> : null}</div>
      {rows.map((m) => <MeetingRow key={m.id} m={m} small onEdit={can ? setEdit : undefined} onEnd={can ? setEnd : undefined} />)}
      <MeetingDrawer open={add || !!edit} meeting={edit} about={about} onClose={() => { setAdd(false); setEdit(null); }} onSaved={onChanged} />
      <EndMeeting meeting={end} onClose={() => setEnd(null)} onSaved={(n) => { onChanged(); if (n === 'quote' && end?.person_id) router.push(`${BASE}/quotes/new/?person=${end.person_id}`); }} />
    </section>
  );
}
