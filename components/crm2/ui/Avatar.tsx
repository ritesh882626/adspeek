export function initials(name?: string | null): string {
  if (!name) return 'AD';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const TONES = ['#2F4A3C', '#2540FF', '#8A4B00', '#6B2A4A', '#1F5A6B', '#4A3F8F'];
const toneOf = (name?: string | null) => TONES[[...(name ?? '')].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) % TONES.length];

export function Avatar({
  name,
  dark = false,
  size = 38,
}: {
  name?: string | null;
  dark?: boolean;
  size?: number;
}) {
  return (
    <span
      className="av"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.35),
        background: dark ? '#121318' : toneOf(name),
        color: '#FFFFFF',
      }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
