'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';

const TABS = [
  { label: 'Team', href: `${BASE}/settings/team/` },
  { label: 'Access', href: `${BASE}/settings/access/` },
  { label: 'Prices', href: `${BASE}/settings/prices/` },
  { label: 'Papers', href: `${BASE}/settings/papers/` },
  { label: 'Emails', href: `${BASE}/settings/emails/` },
  { label: 'Connect', href: `${BASE}/settings/connect/` },
  { label: 'History', href: `${BASE}/settings/history/` },
  { label: 'Deleted', href: `${BASE}/settings/deleted/` },
];

export function SettingsTabs() {
  const pathname = usePathname() || '';
  return (
    <div className="tabs" role="tablist" aria-label="Settings sections">
      {TABS.map((t) => {
        const active = pathname.startsWith(t.href.replace(/\/$/, ''));
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`tab${active ? ' on' : ''}`}
            aria-current={active ? 'page' : undefined}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
