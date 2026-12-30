'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { get, signOut } from '@/lib/crm2/client';
import { BASE } from '@/lib/crm2/env';
import type { Me, Role } from '@/lib/crm2/session';
import { Avatar, ToastProvider, usePulse } from './ui';
import {
  IconBell,
  IconClients,
  IconExpenses,
  IconFind,
  IconFolder,
  IconLeads,
  IconMessage,
  IconMore,
  IconOverview,
  IconPayments,
  IconProjects,
  IconQuotes,
  IconReports,
  IconSearch,
  IconSettings,
} from './icons';

export interface MeCounts {
  leads: number;
  quotes: number;
  projects: number;
  payments: number;
  find: number;
  tasks: number;
}

export interface MeState {
  me: Me;
  counts: MeCounts;
  pulse: number;
  today: string;
}

const ROLE_LABELS: Record<Role, string> = {
  super_admin: 'Super admin',
  sales: 'Sales',
  researcher: 'Researcher',
  project_lead: 'Project lead',
  maker: 'Developer',
  accounts: 'Accounts',
};

export function roleLabel(role: Role | string): string {
  return ROLE_LABELS[role as Role] ?? 'Team';
}

interface Crm2CtxValue extends MeState {
  refreshMe: () => Promise<void>;
}

const Crm2Ctx = createContext<Crm2CtxValue | null>(null);

export function useCrm2Me() {
  const ctx = useContext(Crm2Ctx);
  if (!ctx) throw new Error('useCrm2Me must be used inside Frame');
  return ctx;
}

interface NavItem {
  key: string;
  label: string;
  mobileLabel: string;
  href: string;
  icon: ReactNode;
  badge?: number;
  match: (pathname: string) => boolean;
}

function buildNav(me: Me, counts: MeCounts): NavItem[] {
  const role = me.roles[0];
  const a = me.access;
  const items: NavItem[] = [
    {
      key: 'overview',
      label: 'Overview',
      mobileLabel: 'Home',
      href: `${BASE}/`,
      icon: <IconOverview />,
      match: (p) => p === BASE || p === `${BASE}/`,
    },
  ];

  if (role === 'researcher' && a.leads.see !== 'none') {
    items.push({
      key: 'find',
      label: 'Find people',
      mobileLabel: 'Find',
      href: `${BASE}/find/`,
      icon: <IconFind />,
      badge: Number(counts.find) || undefined,
      match: (p) => p.startsWith(`${BASE}/find`),
    });
  }

  if (a.leads.see !== 'none') {
    items.push({
      key: 'leads',
      label: 'Leads',
      mobileLabel: 'Leads',
      href: role === 'researcher' ? `${BASE}/leads/people/` : `${BASE}/leads/`,
      icon: <IconLeads />,
      badge: role !== 'researcher' ? Number(counts.leads) || undefined : undefined,
      match: (p) => p.startsWith(`${BASE}/leads`),
    });
  }

  if (role === 'maker' && a.tasks.see !== 'none') {
    items.push({
      key: 'projects',
      label: 'Projects',
      mobileLabel: 'Projects',
      href: `${BASE}/projects/tasks/`,
      icon: <IconProjects />,
      badge: Number(counts.tasks) || undefined,
      match: (p) => p.startsWith(`${BASE}/projects`),
    });
  } else if (role === 'accounts') {
    if (a.money.see !== 'none') {
      items.push({
        key: 'payments',
        label: 'Payments',
        mobileLabel: 'Money',
        href: `${BASE}/payments/`,
        icon: <IconPayments />,
        badge: Number(counts.payments) || undefined,
        match: (p) => p.startsWith(`${BASE}/payments`),
      });
    }
    if (a.expenses.see !== 'none') {
      items.push({
        key: 'expenses',
        label: 'Expenses',
        mobileLabel: 'Expenses',
        href: `${BASE}/expenses/`,
        icon: <IconExpenses />,
        match: (p) => p.startsWith(`${BASE}/expenses`),
      });
    }
    if (a.clients.see !== 'none') {
      items.push({
        key: 'clients',
        label: 'Clients',
        mobileLabel: 'Clients',
        href: `${BASE}/clients/`,
        icon: <IconClients />,
        match: (p) => p.startsWith(`${BASE}/clients`),
      });
    }
    if (a.quotes.see !== 'none') {
      items.push({
        key: 'quotes',
        label: 'Quotes',
        mobileLabel: 'Quotes',
        href: `${BASE}/quotes/`,
        icon: <IconQuotes />,
        match: (p) => p.startsWith(`${BASE}/quotes`),
      });
    }
    if (a.projects.see !== 'none') {
      items.push({
        key: 'projects',
        label: 'Projects',
        mobileLabel: 'Projects',
        href: `${BASE}/projects/`,
        icon: <IconProjects />,
        match: (p) => p.startsWith(`${BASE}/projects`),
      });
    }
    if (a.money.see !== 'none' && a.expenses.see !== 'none') {
      items.push({
        key: 'reports',
        label: 'Reports',
        mobileLabel: 'Reports',
        href: `${BASE}/reports/`,
        icon: <IconReports />,
        match: (p) => p.startsWith(`${BASE}/reports`),
      });
    }
    return items;
  } else if (role === 'sales') {
    if (a.quotes.see !== 'none') {
      items.push({
        key: 'quotes',
        label: 'Quotes',
        mobileLabel: 'Quotes',
        href: `${BASE}/quotes/`,
        icon: <IconQuotes />,
        badge: Number(counts.quotes) || undefined,
        match: (p) => p.startsWith(`${BASE}/quotes`),
      });
    }
    if (a.clients.see !== 'none') {
      items.push({
        key: 'clients',
        label: 'Clients',
        mobileLabel: 'Clients',
        href: `${BASE}/clients/`,
        icon: <IconClients />,
        match: (p) => p.startsWith(`${BASE}/clients`),
      });
    }
    if (a.projects.see !== 'none') {
      items.push({
        key: 'projects',
        label: 'Projects',
        mobileLabel: 'Projects',
        href: `${BASE}/projects/`,
        icon: <IconProjects />,
        match: (p) => p.startsWith(`${BASE}/projects`),
      });
    }
    if (a.money.see !== 'none') {
      items.push({
        key: 'payments',
        label: 'Payments',
        mobileLabel: 'Money',
        href: `${BASE}/payments/`,
        icon: <IconPayments />,
        match: (p) => p.startsWith(`${BASE}/payments`),
      });
    }
    return items;
  }

  if (role !== 'maker' && a.projects.see !== 'none') {
    items.push({
      key: 'projects',
      label: 'Projects',
      mobileLabel: 'Projects',
      href: `${BASE}/projects/`,
      icon: <IconProjects />,
      badge: role === 'project_lead' ? Number(counts.projects) || undefined : undefined,
      match: (p) => p.startsWith(`${BASE}/projects`),
    });
  }

  if (a.money.see !== 'none') {
    items.push({
      key: 'payments',
      label: 'Payments',
      mobileLabel: 'Money',
      href: `${BASE}/payments/`,
      icon: <IconPayments />,
      badge: Number(counts.payments) || undefined,
      match: (p) => p.startsWith(`${BASE}/payments`),
    });
  }

  if (a.quotes.see !== 'none') {
    items.push({
      key: 'quotes',
      label: 'Quotes',
      mobileLabel: 'Quotes',
      href: `${BASE}/quotes/`,
      icon: <IconQuotes />,
      badge: Number(counts.quotes) || undefined,
      match: (p) => p.startsWith(`${BASE}/quotes`),
    });
  }

  if (a.clients.see !== 'none') {
    items.push({
      key: 'clients',
      label: 'Clients',
      mobileLabel: 'Clients',
      href: `${BASE}/clients/`,
      icon: <IconClients />,
      match: (p) => p.startsWith(`${BASE}/clients`),
    });
  }

  if (a.expenses.see !== 'none') {
    items.push({
      key: 'expenses',
      label: 'Expenses',
      mobileLabel: 'Expenses',
      href: `${BASE}/expenses/`,
      icon: <IconExpenses />,
      match: (p) => p.startsWith(`${BASE}/expenses`),
    });
  }

  if (a.money.see !== 'none' && a.expenses.see !== 'none') {
    items.push({
      key: 'reports',
      label: 'Reports',
      mobileLabel: 'Reports',
      href: `${BASE}/reports/`,
      icon: <IconReports />,
      match: (p) => p.startsWith(`${BASE}/reports`),
    });
  }

  if (a.team.see !== 'none') {
    items.push({
      key: 'settings',
      label: 'Settings',
      mobileLabel: 'Settings',
      href: `${BASE}/settings/team/`,
      icon: <IconSettings />,
      match: (p) => p.startsWith(`${BASE}/settings`),
    });
  }

  return items;
}

function SideCard({ role }: { role: Role }) {
  if (role === 'sales') {
    return (
      <section className="card blk" style={{ marginTop: 'auto', padding: 13 }}>
        <span className="tile" style={{ marginBottom: 9 }}>
          <IconQuotes />
        </span>
        <p style={{ fontWeight: 600 }}>Price list</p>
        <p className="mu sm" style={{ margin: '2px 0 10px' }}>
          Plans and prices to share with a lead.
        </p>
        <Link href={`${BASE}/quotes/new/`} className="btn lm" style={{ width: '100%' }}>
          New quote
        </Link>
      </section>
    );
  }
  if (role === 'researcher') {
    return (
      <section className="card blk" style={{ marginTop: 'auto', padding: 13 }}>
        <span className="tile" style={{ marginBottom: 9 }}>
          <IconLeads />
        </span>
        <p style={{ fontWeight: 600 }}>Add a list</p>
        <p className="mu sm" style={{ margin: '2px 0 10px' }}>
          Upload companies from Apollo or Google.
        </p>
        <Link href={`${BASE}/leads/companies/`} className="btn lm" style={{ width: '100%' }}>
          Upload a file
        </Link>
      </section>
    );
  }
  if (role === 'maker') {
    return (
      <section className="card blk" style={{ marginTop: 'auto', padding: 13 }}>
        <span className="tile" style={{ marginBottom: 9 }}>
          <IconFolder />
        </span>
        <p style={{ fontWeight: 600 }}>Store logins</p>
        <p className="mu sm" style={{ margin: '2px 0 10px' }}>
          Clients keep them in their Drive folder.
        </p>
        <Link href={`${BASE}/clients/`} className="btn lm" style={{ width: '100%' }}>
          Open folders
        </Link>
      </section>
    );
  }
  if (role === 'accounts') {
    return (
      <section className="card blk" style={{ marginTop: 'auto', padding: 13 }}>
        <span className="tile" style={{ marginBottom: 9 }}>
          <IconReports />
        </span>
        <p style={{ fontWeight: 600 }}>Monthly report</p>
        <p className="mu sm" style={{ margin: '2px 0 10px' }}>
          See money in, costs and GST summary.
        </p>
        <Link href={`${BASE}/reports/`} className="btn lm" style={{ width: '100%' }}>
          Open report
        </Link>
      </section>
    );
  }
  return (
    <section className="card blk" style={{ marginTop: 'auto', padding: 13 }}>
      <span className="tile" style={{ marginBottom: 9 }}>
        <IconMessage />
      </span>
      <p style={{ fontWeight: 600 }}>Friday updates</p>
      <p className="mu sm" style={{ margin: '2px 0 10px' }}>
        Check client notes before Friday ends.
      </p>
      <Link href={`${BASE}/projects/`} className="btn lm" style={{ width: '100%' }}>
        Open projects
      </Link>
    </section>
  );
}

interface SearchHit {
  kind: 'Lead' | 'Quote' | 'Client' | 'Project';
  title: string;
  sub: string;
  href: string;
}

export default function Frame({
  initial,
  children,
}: {
  initial: MeState;
  children: ReactNode;
}) {
  const pathname = usePathname() || BASE;
  const router = useRouter();
  const [state, setState] = useState<MeState>(initial);
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [personOpen, setPersonOpen] = useState(false);
  const moreRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    setState(initial);
  }, [initial]);

  useEffect(() => {
    setSearchOpen(false);
    setBellOpen(false);
    setPersonOpen(false);
    if (moreRef.current) moreRef.current.open = false;
  }, [pathname]);

  const refreshMe = useCallback(async () => {
    const res = await get<MeState>('me');
    if (res.ok && res.data) {
      setState(res.data);
    }
  }, []);

  usePulse(state.pulse, () => {
    void refreshMe();
    router.refresh();
  });

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setHits([]);
      setSearching(false);
      return;
    }
    let cancelled = false;
    const t = setTimeout(async () => {
      setSearching(true);
      const a = state.me.access;
      const tasks: Promise<void>[] = [];
      const found: SearchHit[] = [];

      if (a.leads.see !== 'none') {
        tasks.push(
          get<{ rows: any[] }>('leads.people', { q, page: 1 }).then((r) => {
            if (r.ok && r.data?.rows) {
              for (const p of r.data.rows.slice(0, 3)) {
                found.push({
                  kind: 'Lead',
                  title: p.name,
                  sub: p.company || p.stage,
                  href: `${BASE}/leads/people/?q=${encodeURIComponent(p.name)}`,
                });
              }
            }
          })
        );
      }
      if (a.quotes.see !== 'none') {
        tasks.push(
          get<{ rows: any[] }>('quotes.list', { q, page: 1 }).then((r) => {
            if (r.ok && r.data?.rows) {
              for (const qt of r.data.rows.slice(0, 3)) {
                found.push({
                  kind: 'Quote',
                  title: qt.who || qt.number,
                  sub: `${qt.number} · ${qt.status}`,
                  href: `${BASE}/quotes/${qt.id}/`,
                });
              }
            }
          })
        );
      }
      if (a.clients.see !== 'none') {
        tasks.push(
          get<{ rows: any[] }>('clients.list', { q, page: 1 }).then((r) => {
            if (r.ok && r.data?.rows) {
              for (const cl of r.data.rows.slice(0, 3)) {
                found.push({
                  kind: 'Client',
                  title: cl.business,
                  sub: cl.person || cl.email || '',
                  href: `${BASE}/clients/${cl.id}/`,
                });
              }
            }
          })
        );
      }
      if (a.projects.see !== 'none') {
        tasks.push(
          get<{ rows: any[] }>('projects.list', { q, page: 1 }).then((r) => {
            if (r.ok && r.data?.rows) {
              for (const pr of r.data.rows.slice(0, 3)) {
                found.push({
                  kind: 'Project',
                  title: pr.business,
                  sub: `${pr.name} · ${pr.stage}`,
                  href: `${BASE}/projects/${pr.id}/`,
                });
              }
            }
          })
        );
      }

      await Promise.all(tasks);
      if (!cancelled) {
        setHits(found.slice(0, 8));
        setSearching(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [query, state.me.access]);

  const navItems = useMemo(
    () => buildNav(state.me, state.counts),
    [state.me, state.counts]
  );

  const mobileMain = navItems.slice(0, 4);
  const mobileMore = navItems.slice(4);
  const primaryRole = state.me.roles[0] ?? 'super_admin';

  const placeholder =
    primaryRole === 'researcher'
      ? 'Search a company'
      : primaryRole === 'sales'
        ? 'Search a lead or phone number'
        : primaryRole === 'maker'
          ? 'Search a project or task'
          : primaryRole === 'accounts'
            ? 'Search an invoice or client'
            : 'Search clients, quotes, leads';

  const notices: { label: string; count: number; href: string }[] = [];
  if (state.me.access.leads.see !== 'none' && Number(state.counts.leads) > 0) {
    notices.push({
      label: 'Leads to contact today',
      count: Number(state.counts.leads),
      href: `${BASE}/leads/people/`,
    });
  }
  if (state.me.access.quotes.see !== 'none' && Number(state.counts.quotes) > 0) {
    notices.push({
      label: 'Quotes waiting for action',
      count: Number(state.counts.quotes),
      href: `${BASE}/quotes/`,
    });
  }
  if (state.me.access.money.see !== 'none' && Number(state.counts.payments) > 0) {
    notices.push({
      label: 'Payments due or overdue',
      count: Number(state.counts.payments),
      href: `${BASE}/payments/`,
    });
  }
  if (state.me.access.tasks.see !== 'none' && Number(state.counts.tasks) > 0) {
    notices.push({
      label: 'Tasks open for you',
      count: Number(state.counts.tasks),
      href: `${BASE}/projects/tasks/`,
    });
  }

  const totalNotices = notices.reduce((s, n) => s + n.count, 0);

  async function handleSignOut() {
    await signOut('team');
    router.push(`${BASE}/login/`);
    router.refresh();
  }

  return (
    <ToastProvider>
      <Crm2Ctx.Provider value={{ ...state, refreshMe }}>
        <div className="sh">
          <aside className="side">
            <Link href={`${BASE}/`} className="logo">
              adspeek
            </Link>
            <nav
              className="col"
              style={{ gap: 3, marginBottom: 24 }}
              aria-label="Main menu"
            >
              {navItems.map((item) => {
                const active = item.match(pathname);
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={active ? 'on' : undefined}
                    aria-current={active ? 'page' : undefined}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {item.badge ? <span className="ct">{item.badge}</span> : null}
                  </Link>
                );
              })}
            </nav>
            <SideCard role={primaryRole} />
          </aside>

          <main className="main">
            <div className="top">
              <Link
                href={`${BASE}/`}
                className="m"
                style={{
                  fontFamily: "var(--font-ui, 'Inter Tight', Inter, sans-serif)",
                  fontWeight: 600,
                  fontSize: 19,
                  letterSpacing: '-0.03em',
                }}
              >
                adspeek
              </Link>

              <div className="find d" style={{ position: 'relative' }}>
                <IconSearch />
                <input
                  type="search"
                  aria-label="Search"
                  placeholder={placeholder}
                  value={query}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                />
                {searchOpen && query.trim().length >= 2 ? (
                  <div className="pop pop-left">
                    {searching ? (
                      <p className="mu sm" style={{ padding: '6px 10px' }}>
                        Searching...
                      </p>
                    ) : hits.length === 0 ? (
                      <p className="mu sm" style={{ padding: '6px 10px' }}>
                        Nothing found for “{query.trim()}”
                      </p>
                    ) : (
                      hits.map((h, i) => (
                        <button
                          key={`${h.kind}-${i}`}
                          type="button"
                          className="pop-item"
                          onClick={() => {
                            setSearchOpen(false);
                            setQuery('');
                            router.push(h.href);
                          }}
                        >
                          <span style={{ minWidth: 0 }}>
                            <span style={{ display: 'block', fontWeight: 600 }}>
                              {h.title}
                            </span>
                            <span className="mu sm">{h.sub}</span>
                          </span>
                          <span className="chip">{h.kind}</span>
                        </button>
                      ))
                    )}
                  </div>
                ) : null}
              </div>

              <div className="fx nw" style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="btn ic m"
                  aria-label="Search"
                  onClick={() => setMobileSearchOpen((v) => !v)}
                >
                  <IconSearch size={18} />
                </button>

                <div style={{ position: 'relative' }}>
                  <button
                    type="button"
                    className="btn ic"
                    aria-label="Notices"
                    aria-expanded={bellOpen}
                    onClick={() => {
                      setBellOpen((v) => !v);
                      setPersonOpen(false);
                    }}
                  >
                    <IconBell size={18} />
                  </button>
                  {bellOpen ? (
                    <div className="pop">
                      <p style={{ fontWeight: 600, padding: '4px 8px 6px' }}>
                        Notices{totalNotices > 0 ? ` (${totalNotices})` : ''}
                      </p>
                      {notices.length === 0 ? (
                        <p className="mu sm" style={{ padding: '6px 8px' }}>
                          All caught up right now.
                        </p>
                      ) : (
                        notices.map((n) => (
                          <button
                            key={n.label}
                            type="button"
                            className="pop-item"
                            onClick={() => {
                              setBellOpen(false);
                              router.push(n.href);
                            }}
                          >
                            <span>{n.label}</span>
                            <span className="ct">{n.count}</span>
                          </button>
                        ))
                      )}
                    </div>
                  ) : null}
                </div>

                <button
                  type="button"
                  className="fx nw"
                  aria-expanded={personOpen}
                  aria-label={`Account menu for ${state.me.name}`}
                  onClick={() => {
                    setPersonOpen((v) => !v);
                    setBellOpen(false);
                  }}
                  style={{
                    border: 0,
                    background: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    textAlign: 'left',
                    color: '#121318',
                  }}
                >
                  <Avatar name={state.me.name} dark size={32} />
                  <div className="d">
                    <p style={{ fontWeight: 600 }}>{state.me.name}</p>
                    <p className="mu sm">{roleLabel(primaryRole)}</p>
                  </div>
                </button>

                {personOpen ? (
                  <div className="pop">
                    <div style={{ padding: '6px 10px 8px', borderBottom: '1px solid #ECEEF1' }}>
                      <p style={{ fontWeight: 600 }}>{state.me.name}</p>
                      <p className="mu sm">{state.me.email}</p>
                    </div>
                    {state.me.roles.length > 1 ? (
                      <div style={{ padding: '6px 4px', borderBottom: '1px solid #ECEEF1' }}>
                        <p className="mu sm" style={{ padding: '2px 6px 4px' }}>
                          Switch view
                        </p>
                        {state.me.roles.map((r) => (
                          <button
                            key={r}
                            type="button"
                            className="pop-item"
                            onClick={() => {
                              setPersonOpen(false);
                              router.push(`${BASE}/?as=${r}`);
                            }}
                          >
                            <span>{roleLabel(r)}</span>
                            {r === primaryRole ? <span className="chip good">Default</span> : null}
                          </button>
                        ))}
                      </div>
                    ) : null}
                    <div style={{ paddingTop: 4 }}>
                      <button
                        type="button"
                        className="pop-item"
                        onClick={handleSignOut}
                      >
                        <span>Sign out</span>
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            {mobileSearchOpen ? (
              <div className="m" style={{ marginBottom: 14 }}>
                <div className="find" style={{ width: '100%' }}>
                  <IconSearch />
                  <input
                    type="search"
                    aria-label="Search"
                    placeholder={placeholder}
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setSearchOpen(true);
                    }}
                  />
                </div>
                {query.trim().length >= 2 ? (
                  <div className="card" style={{ marginTop: 6, padding: 8 }}>
                    {searching ? (
                      <p className="mu sm">Searching...</p>
                    ) : hits.length === 0 ? (
                      <p className="mu sm">Nothing found for “{query.trim()}”</p>
                    ) : (
                      hits.map((h, i) => (
                        <button
                          key={`m-${h.kind}-${i}`}
                          type="button"
                          className="pop-item"
                          onClick={() => {
                            setMobileSearchOpen(false);
                            setQuery('');
                            router.push(h.href);
                          }}
                        >
                          <span>
                            <span style={{ display: 'block', fontWeight: 600 }}>
                              {h.title}
                            </span>
                            <span className="mu sm">{h.sub}</span>
                          </span>
                          <span className="chip">{h.kind}</span>
                        </button>
                      ))
                    )}
                  </div>
                ) : null}
              </div>
            ) : null}

            {children}
          </main>

          <nav className="bn" aria-label="Main menu">
            {mobileMain.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={active ? 'on' : undefined}
                  aria-current={active ? 'page' : undefined}
                >
                  {item.icon}
                  <span>{item.mobileLabel}</span>
                </Link>
              );
            })}
            {mobileMore.length > 0 ? (
              <details ref={moreRef}>
                <summary>
                  <IconMore />
                  <span>More</span>
                </summary>
                <div className="menu">
                  {mobileMore.map((item) => (
                    <Link key={item.key} href={item.href} aria-label={item.label}>
                      {item.icon}
                      <span>{item.label}</span>
                    </Link>
                  ))}
                </div>
              </details>
            ) : null}
          </nav>
        </div>
      </Crm2Ctx.Provider>
    </ToastProvider>
  );
}
