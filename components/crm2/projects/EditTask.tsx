'use client';

import { useEffect, useState } from 'react';
import { TASK_STATUS } from '../constants';
import { Drawer, ErrorBanner, Select, useAsk, useSave, useToast } from '../ui';

/** Change everything about one task. */
export function EditTask({ task, team, canDelete, canDone, onClose, onSaved }: { task: any | null; team: any[]; canDelete: boolean; canDone: boolean; onClose: () => void; onSaved: () => void }) {
  const { show } = useToast(); const ask = useAsk();
  const { run, saving, error, clearError } = useSave();
  const start = () => ({ title: task?.title ?? '', details: task?.details ?? '', assignee_id: task?.assignee_id ?? '', due_on: String(task?.due_on ?? '').slice(0, 10), status: task?.status ?? 'To do', note: task?.note ?? '', before_launch: !!task?.before_launch });
  const [f, setF] = useState(start);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setF(start()); clearError(); }, [task?.id, task?.version, clearError]);
  async function save(e: React.FormEvent) {
    e.preventDefault(); const was: any = start(); const now: any = f;
    const set: any = Object.fromEntries(Object.keys(now).filter((k) => now[k] !== was[k]).map((k) => [k, now[k] === '' ? null : now[k]]));
    if (f.status === 'Stuck' && set.status) set.note = f.note || null;
    if (!Object.keys(set).length) { onClose(); return; }
    const r = await run('task.edit', { id: task.id, version: Number(task.version), set });
    if (r.ok) { show('Task saved'); onSaved(); onClose(); }
  }
  async function remove() {
    if (!(await ask({ title: 'Delete this task?', hint: 'You can bring it back for 30 days in Settings, Deleted.', type: 'none', ok: 'Delete' }))) return;
    const r = await run('row.remove', { table: 'tasks', id: task.id }); if (r.ok) { show('Task deleted'); onSaved(); onClose(); }
  }
  return (
    <Drawer open={!!task} onClose={onClose} title="Change task" footer={<>{canDelete ? <button type="button" className="btn" disabled={saving} onClick={() => void remove()}>Delete</button> : null}<span className="grow" /><button type="button" className="btn" onClick={onClose}>Cancel</button><button type="submit" form="c2-et" className="btn bk" disabled={saving || !f.title.trim()}>Save</button></>}>
      <ErrorBanner error={error} onDismiss={clearError} />
      <form id="c2-et" onSubmit={save} className="col" style={{ gap: 12 }}>
        <div className="fld"><label htmlFor="et-t">Task</label><input id="et-t" className="inp" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
        <div className="fld"><label htmlFor="et-d">Details</label><textarea id="et-d" className="txa" value={f.details} onChange={(e) => setF({ ...f, details: e.target.value })} /></div>
        <div className="g2">
          <div className="fld"><label htmlFor="et-w">Person</label><Select id="et-w" value={f.assignee_id} onChange={(e) => setF({ ...f, assignee_id: e.target.value })}><option value="">Nobody yet</option>{team.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</Select></div>
          <div className="fld"><label htmlFor="et-u">Until</label><input id="et-u" type="date" className="inp" value={f.due_on} onChange={(e) => setF({ ...f, due_on: e.target.value })} /></div>
        </div>
        <div className="fld"><label htmlFor="et-s">Status</label><Select id="et-s" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>{TASK_STATUS.filter((s) => s !== 'Done' || canDone || f.status === 'Done').map((s) => <option key={s} value={s}>{s}</option>)}</Select></div>
        {f.status === 'Stuck' ? <div className="fld"><label htmlFor="et-n">What stops you?</label><input id="et-n" className="inp" required value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></div> : null}
        <label className="fx sm" style={{ gap: 8 }}><input type="checkbox" checked={f.before_launch} onChange={(e) => setF({ ...f, before_launch: e.target.checked })} /><span>Must be done before launch</span></label>
      </form>
    </Drawer>
  );
}
