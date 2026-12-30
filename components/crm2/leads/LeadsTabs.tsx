'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import { useCrm2Me } from '../Frame';

export function LeadsTabs() {
  const pathname = usePathname() || '';
  const { me } = useCrm2Me();
  const isResearcher = me.roles[0] === 'researcher';

  const tabs = [
    { label: 'Summary', href: `${BASE}/leads/`, active: pathname === `${BASE}/leads` || pathname === `${BASE}/leads/` },
    { label: 'People', href: `${BASE}/leads/people/`, active: pathname.startsWith(`${BASE}/leads/people`) },
    { label: 'Companies', href: `${BASE}/leads/companies/`, active: pathname.startsWith(`${BASE}/leads/companies`) },
  ];

  if (isResearcher) {
    tabs.push({
      label: 'Find people',
      href: `${BASE}/find/`,
      active: pathname.startsWith(`${BASE}/find`),
    });
  }

  return (
    <div className="tabs" role="tablist" aria-label="Leads views">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className={`tab${t.active ? ' on' : ''}`}
          aria-current={t.active ? 'page' : undefined}
        >
          {t.label}
        </Link>
      ))}
    </div>
  );
}
