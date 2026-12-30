'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import { useCrm2Me } from '../Frame';

export function ProjectsTabs() {
  const pathname = usePathname() || '';
  const sp = useSearchParams();
  const { me } = useCrm2Me();
  const isBoard = sp.get('as') === 'board';
  const canProjects = me.access.projects.see !== 'none';

  const tabs: { label: string; href: string; active: boolean }[] = [];
  if (canProjects) {
    tabs.push({
      label: 'List',
      href: `${BASE}/projects/`,
      active:
        (pathname === `${BASE}/projects` || pathname === `${BASE}/projects/`) &&
        !isBoard,
    });
    tabs.push({
      label: 'Board',
      href: `${BASE}/projects/?as=board`,
      active:
        (pathname === `${BASE}/projects` || pathname === `${BASE}/projects/`) &&
        isBoard,
    });
    tabs.push({
      label: 'Monthly work',
      href: `${BASE}/projects/monthly/`,
      active: pathname.startsWith(`${BASE}/projects/monthly`),
    });
  }
  if (me.access.tasks.see !== 'none') {
    tabs.push({
      label: 'Tasks',
      href: `${BASE}/projects/tasks/`,
      active: pathname.startsWith(`${BASE}/projects/tasks`),
    });
  }

  return (
    <div className="tabs" role="tablist" aria-label="Projects views">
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
