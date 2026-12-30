'use client';

import React from 'react';
import { CrmShell, getLastShell } from './CrmShell';

const Placeholder = () => (
  <div role="status" aria-label="Loading" className="flex flex-col gap-4 animate-pulse motion-reduce:animate-none">
    <div className="h-7 w-40 rounded-lg bg-crm-border/60" />
    <div className="h-20 rounded-2xl bg-white border border-crm-border" />
    <div className="h-72 rounded-2xl bg-white border border-crm-border" />
  </div>
);

/** While a page loads, the menu stays where it is and only the content waits. */
export function LoadingShell() {
  const last = getLastShell();
  if (last) {
    return (
      <CrmShell me={last.me} initialPulse={last.pulse} loading>
        <Placeholder />
      </CrmShell>
    );
  }
  return (
    <div className="p-4 md:p-6 max-w-[1200px] mx-auto">
      <Placeholder />
    </div>
  );
}
