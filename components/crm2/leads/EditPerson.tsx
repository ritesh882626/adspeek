'use client';

import { useEffect, useState } from 'react';
import { SOURCES, STAGES } from '../constants';
import { Drawer, ErrorBanner, LOST_REASONS, Select, useList, useSave, useToast } from '../ui';

const KEYS = ['name', 'job', 'email', 'phone', 'linkedin', 'stage', 'lost_reason', 'source', 'owner_id', 'needs', 'budget', 'next_step', 'next_on'] as const;
type F = Record<(typeof KEYS)[number], string> & { stop: boolean };

/** Every detail of a lead in one form, saved with one button. Only changed boxes are sent. */
export function EditPerson({ person, onClose, onSaved }: { person: any | null; onClose: () => void; onSaved: () => void }) {
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  const { data: team } = useList<any[]>('team.names');
  const start = (): F => ({ ...(Object.fromEntries(KEYS.map((k) => [k, String(person?.[k] ?? '').slice(0, k === 'next_on' ? 10 : 9999)])) as Record<(typeof KEYS)[number], string>), stop: !!person?.do_not_contact });
  const [f, setF] = useState<F>(start);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setF(start()); clearError(); }, [person?.id, person?.version, clearError]);
  const put = (k: keyof F) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));
  async function save(e: React.FormEvent) {
    e.preventDefault(); const was = start();
    const set: any = Object.fromEntries(KEYS.filter((k) => f[k].trim() !== was[k]).map((k) => [k, f[k].trim() || null]));
    if (f.stop !== was.stop) set.do_not_contact = f.stop;
    if (f.stage !== 'Lost') delete set.lost_reason;
    if (!Object.keys(set).length) { onClose(); return; }
    const r = await run('person.edit', { id: person.id, version: Number(person.version), set });
    if (r.ok) { show('Lead saved'); onSaved(); onClose(); }
  }
  const box = (k: (typeof KEYS)[number], label: string, type = 'text') => <div className="fld"><label htmlFor={`ep-${k}`}>{label}</label><input id={`ep-${k}`} className="inp" type={type} required={k === 'name'} value={f[k]} onChange={put(k)} /></div>;
  return (
    <Drawer open={!!person} onClose={onClose} title="Edit lead" subtitle={person?.company || undefined} footer={<><button type="button" className="btn" onClick={onClose}>Cancel</button><button type="submit" form="c2-ep" className="btn bk" disabled={saving || !f.name.trim()}>{saving ? 'Saving...' : 'Save changes'}</button></>}>
      <ErrorBanner error={error} onDismiss={clearError} />
      <form id="c2-ep" onSubmit={save} className="col" style={{ gap: 12 }}>
        <div className="g2">{box('name', 'Name')}{box('job', 'Job')}</div>
        <div className="g2">{box('email', 'Email', 'email')}{box('phone', 'Phone', 'tel')}</div>
        {box('linkedin', 'LinkedIn')}
        <div className="g2">
          <div className="fld"><label htmlFor="ep-st">Stage</label><Select id="ep-st" value={f.stage} onChange={put('stage')}>{STAGES.map((s) => <option key={s} value={s}>{s}</option>)}</Select></div>
          <div className="fld"><label htmlFor="ep-sr">Source</label><Select id="ep-sr" value={f.source} onChange={put('source')}>{SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}</Select></div>
        </div>
        {f.stage === 'Lost' ? <div className="fld"><label htmlFor="ep-lost_reason">Why lost</label><input id="ep-lost_reason" className="inp" list="ep-why" value={f.lost_reason} onChange={put('lost_reason')} /><datalist id="ep-why">{LOST_REASONS.map((r) => <option key={r} value={r} />)}</datalist></div> : null}
        <div className="fld"><label htmlFor="ep-ow">Looked after by</label><Select id="ep-ow" value={f.owner_id} onChange={put('owner_id')}>{(team ?? []).some((m: any) => m.id === f.owner_id) ? null : <option value={f.owner_id}>{person?.owner || 'Nobody'}</option>}{(team ?? []).map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}</Select></div>
        {box('needs', 'What they need')}
        <div className="g2">{box('budget', 'Budget')}{box('next_on', 'Next contact on', 'date')}</div>
        {box('next_step', 'Next step')}
        <label className="fx sm" style={{ gap: 8 }}><input type="checkbox" checked={f.stop} onChange={(e) => setF((x) => ({ ...x, stop: e.target.checked }))} /><span>Do not contact this person any more</span></label>
      </form>
    </Drawer>
  );
}
