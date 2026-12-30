'use client';

import { useEffect, useRef, useState } from 'react';
import { Chevron, Day, Dot, Drawer, ErrorBanner, LOST_REASONS, Pop, Select, askLost, useAsk, useSave, useToast } from '../ui';
import { SOURCES, STAGES } from '../constants';

type LeadStage = (typeof STAGES)[number];
type LeadSource = (typeof SOURCES)[number];

/** Today in India, plus some days, as 2026-12-31. */
export function dayPlus(n: number) {
  const d = new Date(Date.now() + 5.5 * 3600e3 + n * 864e5);
  return d.toISOString().slice(0, 10);
}
const toMonday = () => { const w = new Date(Date.now() + 5.5 * 3600e3).getUTCDay(); return ((8 - w) % 7) || 7; };
const QUICK = () => [
  { l: 'Today', d: dayPlus(0) }, { l: 'Tomorrow', d: dayPlus(1) }, { l: 'In 3 days', d: dayPlus(3) }, { l: 'Next Monday', d: dayPlus(toMonday()) }, { l: 'In 2 weeks', d: dayPlus(14) },
];

/** "Never", "Today", "3 days ago", with how it was done. */
export function LastContact({ p }: { p: any }) {
  if (p.since === null || p.since === undefined) {
    const fresh = p.stage === 'New' || p.stage === 'Ready';
    return <span className="mu sm">{fresh ? 'Not contacted yet' : 'No date saved'}</span>;
  }
  const n = Number(p.since);
  const when = n <= 0 ? 'Today' : n === 1 ? 'Yesterday' : `${n} days ago`;
  return (
    <span title={p.last_touch?.body || undefined}>
      <span style={{ fontWeight: 500 }}>{when}</span>
      <span className="mu sm" style={{ display: 'block' }}>
        {[p.last_touch?.kind, Number(p.touches) > 1 ? `${p.touches} times` : null].filter(Boolean).join(' · ') || 'Contacted'}
      </span>
    </span>
  );
}

const lateText = (d: number) => (d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : d === -1 ? '1 day late' : d < 0 ? `${-d} days late` : null);

/** The next follow-up date. Press it to change the date in the row. A lost lead shows its reason here. */
export function NextContact({ p, onSet, onReason }: { p: any; onSet: (day: string | null) => void; onReason?: () => void }) {
  const btn = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  if (p.stage === 'Lost')
    return (
      <button type="button" className="pickchip why" title={p.lost_reason || undefined} aria-label={`Reason ${p.name} is lost`} onClick={(e) => { e.stopPropagation(); onReason?.(); }}>
        <span className="pickval">{p.lost_reason || 'Add a reason'}</span>
      </button>
    );
  if (p.stage === 'Won') return <span className="mu">—</span>;
  const d = p.next_on ? Number(p.days) : null;
  const t = d === null ? null : lateText(d);
  return (
    <>
      <button ref={btn} type="button" className={`pickchip${d === null ? ' ghost' : d < 0 ? ' late' : d === 0 ? ' wait' : ''}`} aria-label={`Next follow-up for ${p.name}`} aria-expanded={open} onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}>
        <span className="pickval">{d === null ? 'Set a date' : t ?? <Day value={p.next_on} />}</span>
        <Chevron />
      </button>
      <Pop anchor={btn} open={open} onClose={() => setOpen(false)} width={210} label="Next follow-up">
        <DayMenu value={p.next_on} onPick={(x) => { setOpen(false); onSet(x); }} />
      </Pop>
    </>
  );
}

function DayMenu({ value, onPick }: { value?: string | null; onPick: (d: string | null) => void }) {
  return (
    <div className="poplist">
      <p className="mu sm" style={{ padding: '4px 10px 2px' }}>Contact again</p>
      {QUICK().map((x) => (
        <button key={x.l} type="button" className="popopt" onClick={() => onPick(x.d)}>
          <span className="pickval">{x.l}</span>
          <span className="mu sm"><Day value={x.d} /></span>
        </button>
      ))}
      <label className="popopt" style={{ cursor: 'default' }}>
        <span className="pickval">Pick a day</span>
        <input type="date" className="inp" style={{ width: 128, minHeight: 28 }} min={dayPlus(0)} defaultValue={value ?? ''} aria-label="Pick a day" onChange={(e) => { if (/^20\d\d-/.test(e.target.value)) onPick(e.target.value); }} />
      </label>
      {value ? <button type="button" className="popopt" onClick={() => onPick(null)}><span className="pickval mu">No follow-up</span></button> : null}
    </div>
  );
}

/** Stage, source, next date and lost reason, saved from the row or from the panel in the same way. */
export function useLead(after: () => void | Promise<void>) {
  const ask = useAsk();
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  async function set(p: any, change: Record<string, string | null>, said: string) {
    const res = await run('person.edit', { id: p.id, version: Number(p.version), set: change });
    if (res.ok) show(said);
    else show(res.text || 'Not saved', 'err');
    await after();
    return res.ok;
  }
  return {
    saving, error, clearError,
    async stage(p: any, to: string) {
      if (to === p.stage) return;
      if (to === 'Lost') {
        const why = await askLost(ask, p.name);
        if (why === null) return;
        return set(p, { stage: 'Lost', lost_reason: why, next_on: null, next_step: null }, `${p.name} is marked as lost`);
      }
      return set(p, { stage: to, ...(p.stage === 'Lost' ? { lost_reason: null } : {}) }, `${p.name} moved to ${to}`);
    },
    source: (p: any, to: string) => set(p, { source: to }, `Source changed to ${to}`),
    next: (p: any, day: string | null) => set(p, { next_on: day }, day ? 'Follow-up date saved' : 'Follow-up removed'),
    async reason(p: any) {
      const why = await askLost(ask, p.name);
      if (why !== null) return set(p, { lost_reason: why }, 'Reason saved');
    },
  };
}

export function StagePick({ p, onPick }: { p: any; onPick: (s: string) => void }) {
  const tone = p.stage === 'Won' ? 'good' : p.stage === 'Lost' ? 'late' : p.stage === 'New' || p.stage === 'Ready' || p.stage === 'Quote sent' ? 'wait' : '';
  return (
    <Select look="chip" className={tone} width={170} aria-label={`Change stage for ${p.name}`} value={p.stage} onChange={(e) => onPick(e.target.value)}>
      {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
    </Select>
  );
}

const HOW = ['Call', 'WhatsApp', 'Email', 'Meeting'] as const;
const RESULTS = ['Talked', 'No answer', 'Interested', 'Wants a quote', 'Meeting booked', 'Not interested', 'Wrong number'] as const;
const NEXT: Record<string, { days: number; step: string }> = {
  Talked: { days: 3, step: 'Call again' }, 'No answer': { days: 1, step: 'Call again' }, Interested: { days: 2, step: 'Send details' }, 'Wants a quote': { days: 0, step: 'Send a quote' }, 'Meeting booked': { days: 1, step: 'Meeting' },
};

/** After a call or message: what happened and when to contact again. One save does everything. */
export function LogDrawer({ person, how: startHow, onClose, onSaved }: { person: any | null; how?: (typeof HOW)[number]; onClose: () => void; onSaved: () => void | Promise<void> }) {
  const { show } = useToast();
  const { run, saving, error, clearError } = useSave();
  const [how, setHow] = useState<(typeof HOW)[number]>('Call');
  const [result, setResult] = useState<(typeof RESULTS)[number] | ''>('');
  const [note, setNote] = useState('');
  const [next, setNext] = useState<string>('');
  const [step, setStep] = useState('');
  const [why, setWhy] = useState('');
  const key = person?.id;
  useEffect(() => { setHow(startHow ?? 'Call'); setResult(''); setNote(''); setNext(''); setStep(''); setWhy(''); clearError(); }, [key, startHow, clearError]);
  const lost = result === 'Not interested' || result === 'Wrong number';
  function choose(r: (typeof RESULTS)[number]) {
    setResult(r);
    const n = NEXT[r];
    setNext(n ? dayPlus(n.days) : ''); setStep(n?.step ?? '');
    setWhy(r === 'Wrong number' ? 'Wrong number' : '');
  }
  const ready = !!result && (!lost || !!why.trim());
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!person || !result || !ready) return;
    const res = await run('person.log', { person_id: person.id, how, result, note: note.trim() || null, next_on: lost ? null : next || null, next_step: lost ? null : step.trim() || null, lost_reason: lost ? why.trim() : null });
    if (res.ok) { show(lost ? `${person.name} is marked as lost` : next ? 'Saved with the next date' : 'Saved'); onClose(); await onSaved(); }
  }
  return (
    <Drawer open={!!person} onClose={onClose} title={person ? `Log a contact with ${person.name}` : ''} subtitle={person ? [person.company, person.phone].filter(Boolean).join(' · ') : undefined}
      footer={<><button type="button" className="btn" onClick={onClose}>Cancel</button><button type="submit" form="log-form" className="btn bk" disabled={!ready || saving}>{saving ? 'Saving' : 'Save'}</button></>}>
      <ErrorBanner error={error} onDismiss={clearError} />
      <form id="log-form" onSubmit={save} className="col" style={{ gap: 16 }}>
        <div className="fld"><label>How did you contact them?</label><div className="fx" style={{ gap: 6 }}>{HOW.map((h) => <button key={h} type="button" className={`tab brd${how === h ? ' on' : ''}`} aria-pressed={how === h} onClick={() => setHow(h)}>{h}</button>)}</div></div>
        <div className="fld"><label>What happened?</label><div className="fx" style={{ gap: 6 }}>{RESULTS.map((r) => <button key={r} type="button" className={`tab brd${result === r ? ' on' : ''}`} aria-pressed={result === r} onClick={() => choose(r)}>{r}</button>)}</div></div>
        {lost ? (
          <div className="fld"><label htmlFor="log-why">Why is this lead lost?</label><div className="fx" style={{ gap: 6 }}>{LOST_REASONS.map((r) => <button key={r} type="button" className={`tab brd${why === r ? ' on' : ''}`} aria-pressed={why === r} onClick={() => setWhy(r)}>{r}</button>)}</div><input id="log-why" className="inp" placeholder="Or write the reason" value={why} onChange={(e) => setWhy(e.target.value)} /></div>
        ) : result ? (
          <div className="fld"><label htmlFor="log-day">When to contact again?</label>
            <div className="fx" style={{ gap: 6 }}>{QUICK().map((x) => <button key={x.l} type="button" className={`tab brd${next === x.d ? ' on' : ''}`} aria-pressed={next === x.d} onClick={() => setNext(x.d)}>{x.l}</button>)}<button type="button" className={`tab brd${next === '' ? ' on' : ''}`} aria-pressed={next === ''} onClick={() => setNext('')}>No date</button></div>
            <div className="fx nw" style={{ gap: 8 }}><input id="log-day" type="date" className="inp" min={dayPlus(0)} value={next} onChange={(e) => setNext(e.target.value)} style={{ width: 150 }} /><input className="inp grow" aria-label="Next step" placeholder="Next step, for example: send a quote" value={step} onChange={(e) => setStep(e.target.value)} /></div>
          </div>
        ) : null}
        <div className="fld"><label htmlFor="log-note">Note</label><textarea id="log-note" className="txa" placeholder="What did they say?" value={note} onChange={(e) => setNote(e.target.value)} /></div>
        {result ? <p className="mu sm fx nw" style={{ gap: 6 }}><Dot of={lost ? 'Lost' : result === 'Meeting booked' ? 'Meeting' : 'Contacted'} />{lost ? 'The stage will change to Lost.' : result === 'Meeting booked' ? 'The stage will change to Meeting.' : person && ['New', 'Ready', 'Lost'].includes(person.stage) ? 'The stage will change to Contacted.' : 'The stage stays the same.'}</p> : null}
      </form>
    </Drawer>
  );
}
