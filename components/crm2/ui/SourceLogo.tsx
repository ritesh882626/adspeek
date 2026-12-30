const LOGOS: Record<string, string> = {
  'Meta ads': '/crm2/logos/meta.png',
  'Meta Ads': '/crm2/logos/meta.png',
  'Google Business': '/crm2/logos/google-business.png',
  Google: '/crm2/logos/google.png',
  Apollo: '/crm2/logos/apollo.png',
  LinkedIn: '/crm2/logos/linkedin.png',
};

export function SourceLogo({
  source,
  showName = true,
}: {
  source?: string | null;
  showName?: boolean;
}) {
  if (!source) return <span className="mu">—</span>;
  const src = LOGOS[source];
  return (
    <span className="fx nw" style={{ gap: 7, fontWeight: 600 }}>
      {src ? (
        <img
          src={src}
          alt=""
          width={16}
          height={16}
          style={{ width: 16, height: 16, flex: 'none', objectFit: 'contain' }}
        />
      ) : null}
      {showName ? <span>{source}</span> : null}
    </span>
  );
}
