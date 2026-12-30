'use client';

export function Failed({
  message = 'Could not load this right now.',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="card" style={{ padding: 20 }}>
      <p style={{ fontWeight: 600, marginBottom: 4 }}>Something went wrong</p>
      <p className="mu sm" style={{ marginBottom: onRetry ? 12 : 0 }}>
        {message}
      </p>
      {onRetry ? (
        <button type="button" className="btn bk" onClick={onRetry}>
          Try again
        </button>
      ) : null}
    </div>
  );
}
