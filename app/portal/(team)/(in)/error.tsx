'use client';

import Link from 'next/link';
import { BASE } from '@/lib/crm2/env';

export default function Crm2Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const denied = /cannot open this page|NOT_ALLOWED/i.test(error?.message || '');
  return (
    <div className="card" style={{ padding: 24, maxWidth: 480 }}>
      <h1 style={{ marginBottom: 6 }}>
        {denied ? 'Your role cannot open this page' : 'Something went wrong'}
      </h1>
      <p className="mu" style={{ marginBottom: 16 }}>
        {denied
          ? 'Ask Ritesh if you need access to this area.'
          : 'Try again or go back to Overview.'}
      </p>
      <div className="fx">
        <button type="button" className="btn" onClick={() => reset()}>
          Try again
        </button>
        <Link href={`${BASE}/`} className="btn bk">
          Go to Overview
        </Link>
      </div>
    </div>
  );
}
