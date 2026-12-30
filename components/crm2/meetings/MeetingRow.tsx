'use client';

import Link from 'next/link';
import { BASE } from '@/lib/crm2/env';
import { Stage, formatDay, localDay } from '../ui';
import { calendarLink, niceTime } from './MeetingDrawer';

export const dayWord = (d: string) => (d === localDay() ? 'Today' : d === localDay(1) ? 'Tomorrow' : formatDay(d));
/** One meeting. Used on the Meetings page and inside a lead, client and project. */
export function MeetingRow({ m, onEdit, onEnd, small }: { m: any; onEdit?: (m: any) => void; onEnd?: (m: any) => void; small?: boolean }) {
  const planned = m.status === 'Planned';
  const href = m.client_id ? `${BASE}/clients/${m.client_id}/` : m.person_id ? `${BASE}/leads/people/?person=${m.person_id}` : '';
  const join = m.link && /^https?:/.test(m.link);
  return (
    <div className="li mrow">
      <div className="mday n"><p style={{ fontWeight: 600 }}>{dayWord(m.day)}</p><p className="mu sm">{niceTime(m.time)}</p></div>
      <div className="grow" style={{ minWidth: 0 }}>
        <p style={{ fontWeight: 600 }}>{m.title}</p>
        <p className="mu sm">{!small ? <>{href ? <Link href={href} style={{ fontWeight: 600, color: '#121318' }}>{m.business || m.person}</Link> : m.business || m.person}{m.business && m.person ? `, ${m.person}` : ''} · </> : null}{m.place} · {m.minutes} min{m.owner ? ` · ${m.owner}` : ''}</p>
        {m.notes ? <p className="sm" style={{ marginTop: 3, whiteSpace: 'pre-line' }}>{m.notes}</p> : null}
      </div>
      <div className="fx mbtn" style={{ gap: 6 }}>
        {planned ? (
          <>
            {m.over ? <Stage value="Write notes" tone="wait" /> : join ? <a className="btn lm" href={m.link} target="_blank" rel="noreferrer">Join</a> : null}
            {onEnd ? <button type="button" className={`btn${m.over ? ' bk' : ''}`} onClick={() => onEnd(m)}>How it went</button> : null}
            {onEdit ? <button type="button" className="btn" onClick={() => onEdit(m)}>Change</button> : null}
            {!m.over ? <a className="btn" href={calendarLink(m)} target="_blank" rel="noreferrer">Google Calendar</a> : null}
          </>
        ) : <Stage value={m.status === 'Missed' ? 'They did not come' : m.status} tone={m.status === 'Done' ? 'good' : m.status === 'Missed' ? 'late' : ''} />}
      </div>
    </div>
  );
}
