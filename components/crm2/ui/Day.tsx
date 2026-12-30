const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const indiaDay = (d: Date) => (Number.isNaN(d.getTime()) ? '' : new Date(d.getTime() + 5.5 * 3600000).toISOString().slice(0, 10));
/** Today in India as 2026-01-31, or some days later. */
export const localDay = (plus = 0) => indiaDay(new Date(Date.now() + plus * 86400000));

export function formatDay(
  value: string | Date | null | undefined,
  variant: 'short' | 'long' | 'full' = 'short'
): string {
  if (!value) return '—';
  // Always India time, on the server and on every computer, so the same moment is the same day everywhere.
  const iso = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : indiaDay(new Date(value));
  if (!iso) return '—';
  const [year, month, day] = iso.split('-').map(Number);
  const mon = variant === 'short' ? MONTHS_SHORT[month - 1] : MONTHS_LONG[month - 1];
  if (variant === 'full') return `${day} ${mon} ${year}`;
  return `${day} ${mon}`;
}

export function Day({
  value,
  variant = 'short',
}: {
  value: string | Date | null | undefined;
  variant?: 'short' | 'long' | 'full';
}) {
  return <span className="n">{formatDay(value, variant)}</span>;
}
