const TONE: Record<string, 'good' | 'wait' | 'late' | ''> = {
  // Lead stages
  New: 'wait',
  Ready: 'wait',
  Contacted: '',
  Talked: '',
  Meeting: '',
  'Quote sent': 'wait',
  Won: 'good',
  Lost: 'late',
  // Quote statuses
  Draft: '',
  'Needs approval': 'wait',
  Sent: '',
  Seen: '',
  'Wants a change': 'wait',
  Accepted: 'good',
  Declined: 'late',
  Expired: 'late',
  // Project / Payment / Task statuses
  'On time': 'good',
  Paid: 'good',
  Done: 'good',
  Approved: 'good',
  Sent_: 'good',
  Active: 'good',
  'Ready to check': 'wait',
  'Client slow': 'wait',
  Slow: 'wait',
  Due: 'wait',
  Waiting: 'wait',
  'Not sent': 'wait',
  'Not seen yet': 'wait',
  Late: 'late',
  Paused: 'late',
  'Not paid': 'late',
  Cancelled: 'late',
  Stuck: 'late',
  Declined_: 'late',
};

export function Stage({
  value,
  tone,
}: {
  value: string;
  tone?: 'good' | 'wait' | 'late' | '';
}) {
  const cls = tone ?? TONE[value] ?? '';
  return <span className={`chip${cls ? ` ${cls}` : ''}`}>{value}</span>;
}
