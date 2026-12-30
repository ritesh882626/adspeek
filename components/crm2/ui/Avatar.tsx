export function initials(name?: string | null): string {
  if (!name) return 'AD';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Avatar({
  name,
  dark = false,
  size = 30,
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
        ...(dark ? { background: '#121318', color: '#FFFFFF' } : {}),
      }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
