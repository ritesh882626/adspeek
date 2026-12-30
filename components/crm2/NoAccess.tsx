import Link from 'next/link';
import { BASE } from '@/lib/crm2/env';

export function NoAccess() {
  return (
    <div className="card" style={{ padding: 24, maxWidth: 460 }}>
      <h1 style={{ marginBottom: 6 }}>Your role cannot open this page</h1>
      <p className="mu" style={{ marginBottom: 16 }}>
        Ask Ritesh if you need access to this area.
      </p>
      <Link href={`${BASE}/`} className="btn bk">
        Go to Overview
      </Link>
    </div>
  );
}
