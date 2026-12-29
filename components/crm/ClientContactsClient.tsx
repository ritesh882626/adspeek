'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CrmClientContact } from '@/lib/crm/data/types';
import { CrmBadge, QuietToast } from './ui';

export function ClientContactsClient({
  clientId,
  contacts,
  canEdit,
  canSetup,
  clientEmail,
}: {
  clientId: string;
  contacts: CrmClientContact[];
  canEdit: boolean;
  canSetup?: boolean;
  clientEmail?: string;
}) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('Colleague');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const saveContact = async (payload: Record<string, unknown>, msg: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/crm/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, requestId: crypto.randomUUID(), ...payload }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || 'Could not update contact');
        return;
      }
      setToast(msg);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold m-0">Contacts &amp; Approver</h2>
      </div>

      {contacts.length === 0 && (
        <div className="rounded-xl bg-crm-panel border border-crm-border p-4 text-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-medium">Not set up yet</div>
            <div className="text-xs text-crm-muted mt-1">
              {clientEmail ? `This adds ${clientEmail} as main approver, with access to the client page. No email is sent.` : 'This client has no email yet.'}
            </div>
          </div>
          {canSetup && clientEmail && (
            <button type="button" disabled={busy} onClick={() => saveContact({ setup: true }, 'Contacts and access are set up')} className="min-h-[44px] px-4 rounded-xl bg-crm-ink text-white text-xs font-medium cursor-pointer disabled:opacity-50">
              Set up contacts and access
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {contacts.map((ct) => (
          <div key={ct.email} className="border border-crm-border rounded-xl p-3 text-sm flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">{ct.name}</span>
                {ct.mainApprover && <CrmBadge tone="accent">Main approver</CrmBadge>}
              </div>
              <div className="text-xs text-crm-muted mt-1">{ct.email} · {ct.phone || '—'} · {ct.role}</div>
            </div>
            {canEdit && !ct.mainApprover && (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  saveContact({ name: ct.name, email: ct.email, phone: ct.phone, role: ct.role, mainApprover: true }, `${ct.name} is now main approver`)
                }
                className="min-h-[32px] px-2.5 rounded-lg border border-crm-border text-xs font-medium hover:bg-crm-panel cursor-pointer shrink-0"
              >
                Make approver
              </button>
            )}
          </div>
        ))}
      </div>

      {canEdit && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || !email.trim()) return;
            saveContact({ name: name.trim(), email: email.trim(), phone: phone.trim(), role, mainApprover: false }, 'Person added');
            setName('');
            setEmail('');
            setPhone('');
          }}
          className="pt-3 border-t border-crm-border flex flex-wrap gap-2 items-end"
        >
          <label className="flex flex-col gap-1 text-xs font-medium">
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Person name" className="min-h-[38px] rounded-xl border border-crm-border px-3 text-sm" required />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium">
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@brand.com" className="min-h-[38px] rounded-xl border border-crm-border px-3 text-sm" required />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium">
            Phone
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91…" className="min-h-[38px] rounded-xl border border-crm-border px-3 text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium">
            Role
            <input value={role} onChange={(e) => setRole(e.target.value)} className="min-h-[38px] rounded-xl border border-crm-border px-3 text-sm w-28" />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="min-h-[38px] px-4 rounded-xl bg-crm-ink text-white text-xs font-medium cursor-pointer disabled:opacity-50"
          >
            Add a person
          </button>
        </form>
      )}

      {error && <div role="alert" className="text-xs text-red-700">{error}</div>}
      <QuietToast message={toast} />
    </div>
  );
}
