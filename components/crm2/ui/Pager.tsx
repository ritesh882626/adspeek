'use client';

export function Pager({
  page,
  total,
  pageSize = 25,
  onPage,
}: {
  page: number;
  total: number;
  pageSize?: number;
  onPage: (next: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (total <= pageSize && page <= 1) return null;

  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  return (
    <div className="fx sb pgr" style={{ marginTop: 12 }}>
      <span className="mu sm n">
        Showing {from} to {to} of {total.toLocaleString('en-IN')}
      </span>
      <div className="fx" style={{ gap: 6 }}>
        <button
          type="button"
          className="btn"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          Previous
        </button>
        <span className="sm n mu" style={{ padding: '0 4px' }}>
          Page {page} of {pages.toLocaleString('en-IN')}
        </span>
        <button
          type="button"
          className="btn"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
