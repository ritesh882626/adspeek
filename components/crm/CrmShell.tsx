'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { CrmMe, CrmPulse } from '@/lib/crm/data/types';
import { CrmBadge } from './ui';

// Shared between pages, so moving around does not ask Google on every click.
let lastCheckedAt = 0;

// The menu of the page just left, kept in this browser tab only, so it stays put while the next page loads.
let lastShell: { me: CrmMe; pulse: CrmPulse } | null = null;
export const getLastShell = () => lastShell;

export function CrmShell({
  me,
  initialPulse,
  children,
}: {
  me: CrmMe;
  initialPulse: CrmPulse;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || '/crm';
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pulse, setPulse] = useState<CrmPulse>(initialPulse);
  const [updating, setUpdating] = useState(false);
  const [lastGoodAt, setLastGoodAt] = useState<number>(() => Date.now());
  const [staleError, setStaleError] = useState(false);

  const checkPulse = useCallback(async () => {
    try {
      const res = await fetch(`/api/crm/pulse?rev=${pulse.rev}`, { cache: 'no-store' });
      lastCheckedAt = Date.now();
      if (res.status === 401) {
        router.push('/crm/login?error=session-ended');
        return;
      }
      if (!res.ok) throw new Error('Pulse failed');
      const data = (await res.json()) as CrmPulse & { ok: boolean };
      setLastGoodAt(Date.now());
      setStaleError(false);
      if (data.rev !== pulse.rev) {
        setUpdating(true);
        setPulse({ rev: data.rev, at: data.at, mode: data.mode, copiedAt: data.copiedAt });
        router.refresh();
        setTimeout(() => setUpdating(false), 600);
      } else {
        setPulse({ rev: data.rev, at: data.at, mode: data.mode, copiedAt: data.copiedAt });
      }
    } catch {
      setStaleError(true);
    }
  }, [pulse.rev, router]);

  // Set in an effect on purpose: effects never run on the server, where people share memory.
  useEffect(() => {
    lastShell = { me, pulse };
  }, [me, pulse]);

  // The page may show remembered numbers for a moment, so check for news as soon as it opens.
  useEffect(() => {
    if (Date.now() - lastCheckedAt > 20_000) checkPulse();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        checkPulse();
      }
    }, 20_000);
    const fullReload = setInterval(() => {
      if (document.visibilityState === 'visible') {
        router.refresh();
      }
    }, 5 * 60_000);
    const onFocus = () => checkPulse();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(interval);
      clearInterval(fullReload);
      window.removeEventListener('focus', onFocus);
    };
  }, [checkPulse, router]);

  const handleLogout = async () => {
    lastShell = null;
    await fetch('/api/crm/auth/logout', { method: 'POST' });
    router.push('/crm/login');
  };

  const groups = Array.from(new Set(me.systems.map((s) => s.menuGroup)));
  const initials = me.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const timeStr = new Date(lastGoodAt).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });
  const isStaleOver5m = staleError && Date.now() - lastGoodAt > 5 * 60_000;

  const navContent = (
    <div className="flex flex-col h-full justify-between p-3.5">
      <div>
        <div className="flex items-center justify-between px-2 pb-3.5">
          <span className="text-[15px] font-semibold tracking-tight text-crm-ink">adspeek</span>
          <span className="text-[11px] text-crm-muted border border-crm-border rounded-md px-1.5 py-0.5">
            CRM
          </span>
        </div>

        {groups.map((grp) => (
          <div key={grp}>
            <div className="text-[11px] text-crm-muted px-2.5 pt-3 pb-1">{grp}</div>
            <div className="flex flex-col gap-0.5">
              {me.systems
                .filter((s) => s.menuGroup === grp)
                .map((item) => {
                  const active =
                    item.route === '/crm'
                      ? pathname === '/crm'
                      : pathname === item.route || pathname.startsWith(item.route + '/');
                  return (
                    <Link
                      key={item.key}
                      href={item.route}
                      onClick={() => setDrawerOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center justify-between min-h-[40px] px-2.5 rounded-[9px] text-[13px] border transition-colors ${
                        active
                          ? 'bg-white border-crm-border font-medium text-crm-ink'
                          : 'bg-transparent border-transparent text-crm-ink hover:bg-white/60'
                      }`}
                    >
                      <span>{item.name}</span>
                      {item.tag && (
                        <span className="text-[11px] font-mono text-crm-accentDark">{item.tag}</span>
                      )}
                    </Link>
                  );
                })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-white border border-crm-border rounded-xl p-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-[30px] h-[30px] rounded-[9px] bg-crm-ink text-white text-xs font-semibold flex items-center justify-center shrink-0">
            {initials}
          </span>
          <div className="min-w-0">
            <div className="text-[13px] font-medium text-crm-ink truncate">{me.name}</div>
            <div className="text-[11px] text-crm-muted truncate">{me.role}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="text-[11px] text-crm-muted hover:text-crm-ink px-2 py-1.5 rounded-lg border border-transparent hover:border-crm-border cursor-pointer"
        >
          Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Desktop sidebar */}
      <aside aria-label="Main navigation" className="hidden md:block w-[236px] shrink-0 border-r border-crm-border bg-crm-page">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex bg-black/40">
          <div className="w-[260px] max-w-[82vw] bg-crm-page h-full overflow-y-auto border-r border-crm-border">
            {navContent}
          </div>
          <div className="flex-1" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-crm-page/95 backdrop-blur border-b border-crm-border px-4 md:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="md:hidden min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-xl text-crm-ink hover:bg-white cursor-pointer"
            >
              ☰
            </button>
            <div className="flex items-center gap-2 text-xs text-crm-muted truncate">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span>
                {updating
                  ? 'Updating…'
                  : staleError
                  ? `Not updated since ${timeStr}`
                  : `Up to date, ${timeStr}`}
              </span>
              {pulse.mode === 'Copy' && pulse.copiedAt && (
                <span className="hidden sm:inline text-crm-muted">· Copied from older sheets</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <CrmBadge
              tone={
                pulse.mode === 'Live'
                  ? 'ok'
                  : pulse.mode === 'Test'
                  ? 'warn'
                  : pulse.mode === 'Copy'
                  ? 'accent'
                  : 'neutral'
              }
            >
              {pulse.mode === 'Copy' ? 'Copy, view only' : pulse.mode}
            </CrmBadge>
            <span className="hidden sm:inline text-xs text-crm-muted">
              Synced
            </span>
          </div>
        </header>

        {isStaleOver5m && (
          <div role="alert" className="bg-amber-50 border-b border-amber-200 px-4 md:px-6 py-2 text-xs text-amber-900">
            Sheets could not be reached for over 5 minutes. Editing is paused until connection resumes.
          </div>
        )}

        <main className="flex-1 p-4 md:p-6 max-w-[1200px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
