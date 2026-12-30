import { formatDay } from './ui';

const LABEL: Record<string, string> = { launch_on: 'Launch date', waiting_for: 'Waiting for', friday_note: 'Friday note', drive_url: 'Drive folder', preview_url: 'Preview link', lead_id: 'Project lead', assignee_id: 'Person', due_on: 'Date', stage: 'Stage', status: 'Status', paused: 'Paused', store_ok_at: 'Client yes', gstin: 'GST number', once: 'One-time total', total: 'Total', title: 'Title' };
const HIDE = ['stage_since', 'support_ends', 'before_cancel', 'store_ok_by', 'design_rounds', 'started_on', 'first_launch_on', 'client_id', 'quote_id', 'link_hash', 'seen_at', 'sent_at', 'accepted_at', 'person_id', 'company_id', 'service', 'pause_reason', 'decided_at', 'decided_by', 'sort', 'plan', 'list_once', 'gst', 'gst_pct', 'discount_ok_by', 'client_id'];
const WHAT: Record<string, string> = { tasks: 'Task', checklist: 'List', designs: 'Design' };
const say = (x: unknown) => (x === null || x === undefined || x === '' ? 'empty' : x === true ? 'yes' : x === false ? 'no' : /^\d{4}-\d\d-\d\d$/.test(String(x)) ? formatDay(String(x), 'full') : String(x).slice(0, 90));

/** One line of history in plain words, such as "Stage: Design to Build". */
export function historyText(h: any): string {
  const pre = h.tbl && WHAT[h.tbl] ? `${WHAT[h.tbl]} "${h.name ?? ''}": ` : '';
  if (h.action === 'Reason') return `Reason: ${h.changes?.reason ?? ''}${h.changes?.skipped ? ` (moved although: ${String(h.changes.skipped).toLowerCase()})` : ''}`;
  const out: string[] = [];
  for (const [k, v] of Object.entries(h.changes ?? {})) {
    if (HIDE.includes(k) || !Array.isArray(v)) continue;
    if (k === 'store_ok_at') { if (v[1]) out.push('Client said yes to the finished work'); continue; }
    if (k.endsWith('_id')) { out.push(`${LABEL[k] ?? 'Person'} changed`); continue; }
    if (k === 'friday_note' || k === 'details' || k === 'body' || k === 'notes') { out.push(`${LABEL[k] ?? k} changed`); continue; }
    const label = LABEL[k] ?? k.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
    out.push(v[0] === null || v[0] === '' ? `${label}: ${say(v[1])}` : `${label}: ${say(v[0])} to ${say(v[1])}`);
  }
  const t = out.join('. ') || (h.action === 'Added' ? 'added' : h.action === 'Deleted' ? 'deleted' : h.action === 'Brought back' ? 'brought back' : 'changed');
  return pre ? pre + t.charAt(0).toLowerCase() + t.slice(1) : t.charAt(0).toUpperCase() + t.slice(1);
}
