export function Loading({ rows = 4 }: { rows?: number }) {
  return (
    <div className="col" style={{ gap: 10 }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="card" style={{ padding: 14 }}>
          <div className="skel" style={{ height: 14, width: i % 2 === 0 ? '42%' : '58%', marginBottom: 8 }} />
          <div className="skel" style={{ height: 11, width: '28%' }} />
        </div>
      ))}
    </div>
  );
}
