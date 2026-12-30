'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';

export function PaymentsTabs() {
  const pathname = usePathname() || '';
  const isReceived = pathname.startsWith(`${BASE}/payments/received`);

  return (
    <div className="tabs" role="tablist" aria-label="Payments views">
      <Link
        href={`${BASE}/payments/`}
        className={`tab${!isReceived ? ' on' : ''}`}
        aria-current={!isReceived ? 'page' : undefined}
      >
        To collect
      </Link>
      <Link
        href={`${BASE}/payments/received/`}
        className={`tab${isReceived ? ' on' : ''}`}
        aria-current={isReceived ? 'page' : undefined}
      >
        Received
      </Link>
    </div>
  );
}
