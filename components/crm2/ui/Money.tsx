export function formatMoney(amount: number | string | null | undefined): string {
  const n = Number(amount ?? 0);
  if (!Number.isFinite(n)) return '₹0';
  const sign = n < 0 ? '-' : '';
  return `${sign}₹${Math.round(Math.abs(n)).toLocaleString('en-IN')}`;
}

export function formatShortMoney(amount: number | string | null | undefined): string {
  const n = Number(amount ?? 0);
  if (!Number.isFinite(n) || n === 0) return '₹0';
  if (Math.abs(n) >= 1000) {
    const k = n / 1000;
    const str = Number.isInteger(k) ? String(k) : k.toFixed(1).replace(/\.0$/, '');
    return `₹${str}K`;
  }
  return formatMoney(n);
}

export function Money({
  amount,
  short = false,
}: {
  amount: number | string | null | undefined;
  short?: boolean;
}) {
  return <span className="n">{short ? formatShortMoney(amount) : formatMoney(amount)}</span>;
}
