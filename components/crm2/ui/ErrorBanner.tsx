'use client';

import type { Failure } from '@/lib/crm2/client';

export function ErrorBanner({
  error,
  onRetry,
  onDismiss,
}: {
  error: Failure | null;
  onRetry?: () => void;
  onDismiss?: () => void;
}) {
  if (!error) return null;
  const retryable = error.code === 'TOO_MANY' || error.code === 'TEMPORARY' || error.code === 'NOT_SAVED';
  return (
    <div className="errbar" role="alert">
      <span>{error.text || 'Something went wrong.'}</span>
      <div className="fx" style={{ gap: 6 }}>
        {retryable && onRetry ? (
          <button type="button" className="btn" onClick={onRetry}>
            Try again
          </button>
        ) : null}
        {onDismiss ? (
          <button type="button" className="btn" onClick={onDismiss}>
            Dismiss
          </button>
        ) : null}
      </div>
    </div>
  );
}
