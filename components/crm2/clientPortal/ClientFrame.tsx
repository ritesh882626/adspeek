'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from '@/lib/crm2/client';
import { CLIENT_BASE } from '@/lib/crm2/env';
import type { ClientMe } from '@/lib/crm2/session';
import { IconFolder, IconOverview, IconPayments } from '../icons';
import { Avatar, ToastProvider } from '../ui';

export interface ClientPortalState {
  me: ClientMe;
  home: any;
}

const Ctx = createContext<ClientPortalState | null>(null);

export function useClientPortal() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useClientPortal must be used inside ClientFrame');
  return ctx;
}

export default function ClientFrame({
  initial,
  children,
}: {
  initial: ClientPortalState;
  children: ReactNode;
}) {
  const pathname = usePathname() || CLIENT_BASE;
  const router = useRouter();
  const [state] = useState(initial);

  const nav = [
    {
      label: 'Home',
      href: `${CLIENT_BASE}/`,
      icon: <IconOverview />,
      active: pathname === CLIENT_BASE || pathname === `${CLIENT_BASE}/`,
    },
    {
      label: 'Payments',
      href: `${CLIENT_BASE}/payments/`,
      icon: <IconPayments />,
      active: pathname.startsWith(`${CLIENT_BASE}/payments`),
    },
    {
      label: 'Files',
      href: `${CLIENT_BASE}/files/`,
      icon: <IconFolder />,
      active: pathname.startsWith(`${CLIENT_BASE}/files`),
    },
  ];

  async function handleSignOut() {
    await signOut('client');
    router.push(`${CLIENT_BASE}/login/`);
    router.refresh();
  }

  return (
    <ToastProvider>
      <Ctx.Provider value={state}>
        <div style={{ maxWidth: 920, margin: '0 auto', padding: '16px 16px 88px' }}>
          <header className="fx sb" style={{ marginBottom: 20 }}>
            <div className="fx" style={{ gap: 16 }}>
              <Link href={`${CLIENT_BASE}/`} className="logo" style={{ padding: 0 }}>
                adspeek
              </Link>
              <nav className="tabs d" aria-label="Client menu">
                {nav.map((n) => (
                  <Link
                    key={n.href}
                    href={n.href}
                    className={`tab${n.active ? ' on' : ''}`}
                    aria-current={n.active ? 'page' : undefined}
                  >
                    {n.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="fx" style={{ gap: 10 }}>
              <Avatar name={state.me.name} dark size={30} />
              <span className="d" style={{ fontWeight: 600 }}>
                {state.home?.client?.business || state.me.name}
              </span>
              <button type="button" className="btn" onClick={handleSignOut}>
                Sign out
              </button>
            </div>
          </header>

          {children}

          <nav className="bn" aria-label="Client menu">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={n.active ? 'on' : undefined}
                aria-current={n.active ? 'page' : undefined}
              >
                {n.icon}
                <span>{n.label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </Ctx.Provider>
    </ToastProvider>
  );
}
