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

export function formatDay(
  value: string | Date | null | undefined,
  variant: 'short' | 'long' | 'full' = 'short'
): string {
  if (!value) return '—';
  const d =
    typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? new Date(`${value}T00:00:00`)
      : new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  const day = d.getDate();
  const mon = variant === 'short' ? MONTHS_SHORT[d.getMonth()] : MONTHS_LONG[d.getMonth()];
  if (variant === 'full') return `${day} ${mon} ${d.getFullYear()}`;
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
