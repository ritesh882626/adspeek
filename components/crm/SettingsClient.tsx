'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CrmRole, CrmSettingsData } from '@/lib/crm/data/types';
import { CrmBadge, QuietToast, Tabs } from './ui';

export function SettingsClient({
  initial,
  secretStatus,
}: {
  initial: CrmSettingsData;
  secretStatus: Array<{ label: string; set: boolean }>;
}) {
  const router = useRouter();
  const [tab, setTab] = useState('services');
  const [services, setServices] = useState(initial.services);
  const [team, setTeam] = useState(initial.team);
  const [systems, setSystems] = useState(initial.systems);

  const [newSvc, setNewSvc] = useState('');
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('10000');

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<CrmRole>('Sales');

  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const savePatch = async (patch: Partial<CrmSettingsData>, msg: string) => {
    setError(null);
    const res = await fetch('/api/crm/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestId: crypto.randomUUID(), ...patch }),
    });
    const json = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !json.ok) {
      setError(json.error || 'Could not save settings');
      return;
    }
    setToast(msg);
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-5">
      <Tabs
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'services', label: 'Services', badge: services.length },
          { id: 'plans', label: 'Payment plans', badge: initial.paymentPlans.length },
          { id: 'team', label: 'Team & Roles', badge: team.length },
          { id: 'systems', label: 'Systems & Health' },
        ]}
      />

      {error && <div role="alert" className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800">{error}</div>}

      {tab === 'services' && (
        <div className="flex flex-col gap-4">
          <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-wrap gap-2 items-end">
            <label className="flex flex-col gap-1 text-xs font-medium">
              Service name
              <input value={newSvc} onChange={(e) => setNewSvc(e.target.value)} placeholder="TEST SEO audit" className="min-h-[40px] rounded-xl border border-crm-border px-3 text-sm" />
            </label>
            <label className="flex-1 min-w-[160px] flex flex-col gap-1 text-xs font-medium">
              Package / item
              <input value={newItemName} onChange={(e) => setNewItemName(e.target.value)} placeholder="Full technical SEO audit" className="min-h-[40px] rounded-xl border border-crm-border px-3 text-sm" />
            </label>
            <label className="w-28 flex flex-col gap-1 text-xs font-medium">
              Price (₹)
              <input type="number" value={newItemPrice} onChange={(e) => setNewItemPrice(e.target.value)} className="min-h-[40px] rounded-xl border border-crm-border px-3 text-sm font-mono" />
            </label>
            <button
              type="button"
              onClick={() => {
                if (!newSvc.trim() || !newItemName.trim()) return;
                const next = [
                  ...services,
                  {
                    service: newSvc.trim(),
                    itemId: `svc-${Date.now()}`,
                    name: newItemName.trim(),
                    billing: 'One-time' as const,
                    price: Number(newItemPrice || 0),
                    active: true,
                  },
                ];
                setServices(next);
                setNewSvc('');
                setNewItemName('');
                savePatch({ services: next }, 'Service added');
              }}
              className="min-h-[40px] px-4 rounded-xl bg-crm-ink text-white text-xs font-medium cursor-pointer"
            >
              Add service
            </button>
          </div>

          <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-2">
            {services.map((s) => (
              <div key={s.itemId} className="flex items-center justify-between py-2 border-b border-crm-border/50 last:border-0 text-sm">
                <div>
                  <span className="font-medium">{s.name}</span>
                  <span className="text-xs text-crm-muted ml-2">({s.service} · {s.billing})</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono">₹{s.price.toLocaleString('en-IN')}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = services.map((x) => (x.itemId === s.itemId ? { ...x, active: !x.active } : x));
                      setServices(next);
                      savePatch({ services: next }, 'Service updated');
                    }}
                    className="min-h-[34px] px-2.5 rounded-lg border border-crm-border text-xs cursor-pointer"
                  >
                    {s.active ? 'Active' : 'Off'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'plans' && (
        <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-3">
          {initial.paymentPlans.map((p) => (
            <div key={p.name} className="flex items-center justify-between py-2 border-b border-crm-border/50 last:border-0 text-sm">
              <div>
                <strong>{p.name}</strong>
                {p.name === initial.normalPlan && <span className="ml-2"><CrmBadge tone="ok">Normal plan</CrmBadge></span>}
              </div>
              <span className="font-mono text-xs text-crm-muted">
                {p.payments.map((r) => `${r.payment} ${r.share}%`).join(' · ')}
              </span>
            </div>
          ))}
        </div>
      )}

      {tab === 'team' && (
        <div className="flex flex-col gap-4">
          <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-wrap gap-2 items-end">
            <label className="flex flex-col gap-1 text-xs font-medium">
              Email
              <input value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="teammate@adspeek.in" className="min-h-[40px] rounded-xl border border-crm-border px-3 text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium">
              Name
              <input value={inviteName} onChange={(e) => setInviteName(e.target.value)} placeholder="Name" className="min-h-[40px] rounded-xl border border-crm-border px-3 text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium">
              Role
              <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value as CrmRole)} className="min-h-[40px] rounded-xl border border-crm-border px-3 text-sm bg-white">
                {(['Owner', 'Project lead', 'Sales', 'Accounts', 'Developer'] as CrmRole[]).map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => {
                if (!inviteEmail.trim() || !inviteName.trim()) return;
                const next = [...team, { email: inviteEmail.trim().toLowerCase(), name: inviteName.trim(), role: inviteRole, status: 'Active' as const, sessionVersion: 1 }];
                setTeam(next);
                setInviteEmail('');
                setInviteName('');
                savePatch({ team: next }, 'Team member invited');
              }}
              className="min-h-[40px] px-4 rounded-xl bg-crm-ink text-white text-xs font-medium cursor-pointer"
            >
              Invite
            </button>
          </div>

          <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-2">
            {team.map((m) => (
              <div key={m.email} className="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-crm-border/50 last:border-0 text-sm">
                <div>
                  <span className="font-medium">{m.name}</span> <span className="text-xs text-crm-muted">({m.email})</span>
                </div>
                <div className="flex items-center gap-2">
                  <CrmBadge>{m.role}</CrmBadge>
                  <button
                    type="button"
                    onClick={() => {
                      const next = team.map((x) =>
                        x.email === m.email ? { ...x, status: x.status === 'Active' ? ('Off' as const) : ('Active' as const), sessionVersion: x.sessionVersion + 1 } : x
                      );
                      savePatch({ team: next }, 'Access updated');
                    }}
                    className="min-h-[34px] px-2.5 rounded-lg border border-crm-border text-xs cursor-pointer"
                  >
                    {m.status}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-crm-border rounded-2xl p-5 overflow-x-auto">
            <h2 className="text-sm font-semibold m-0 mb-3">Access table by role</h2>
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-crm-border text-crm-muted">
                  <th className="text-left py-2 pr-3">Role</th>
                  {['Overview', 'Leads', 'Quotes', 'Clients', 'Projects', 'Payments', 'Expenses', 'Settings'].map((a) => (
                    <th key={a} className="text-left py-2 px-2">{a}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ['Owner', 'All', 'All', 'All', 'All', 'All', 'All', 'All', 'All'],
                  ['Project lead', 'Assigned', '—', 'See (no ₹)', 'Assigned', 'Assigned', 'See (no ₹)', '—', '—'],
                  ['Sales', 'Own', 'Own', 'Own', 'See (own)', 'See (own)', 'See (own)', '—', '—'],
                  ['Accounts', 'All', '—', 'See', 'See', 'See', 'All', 'All', '—'],
                  ['Developer', '—', '—', '—', 'Assigned', 'Build only', '—', '—', '—'],
                ].map((row) => (
                  <tr key={row[0]} className="border-b border-crm-border/40 last:border-0">
                    <td className="py-2 pr-3 font-medium">{row[0]}</td>
                    {row.slice(1).map((cell, idx) => (
                      <td key={idx} className="py-2 px-2 text-crm-muted">{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'systems' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-2">
            <h2 className="text-sm font-semibold m-0 mb-1">Systems</h2>
            {systems.map((s) => (
              <div key={s.key} className="flex items-center justify-between py-1.5 border-b border-crm-border/50 last:border-0 text-sm">
                <span>{s.name}</span>
                <button
                  type="button"
                  onClick={() => {
                    const next = systems.map((x) =>
                      x.key === s.key ? { ...x, status: x.status === 'On' ? ('Off' as const) : ('On' as const) } : x
                    );
                    setSystems(next);
                    savePatch({ systems: next }, `${s.name} updated`);
                  }}
                  className="min-h-[32px] px-2.5 rounded-lg border border-crm-border text-xs cursor-pointer"
                >
                  {s.status}
                </button>
              </div>
            ))}
          </div>

          <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-2">
            <h2 className="text-sm font-semibold m-0 mb-1">Health &amp; Secrets</h2>
            <div className="text-xs text-crm-muted">Mode: <strong>{initial.mode}</strong> · Silent alert days: {initial.silentDaysAlert}</div>
            {secretStatus.map((sec) => (
              <div key={sec.label} className="flex items-center justify-between text-xs py-1 border-b border-crm-border/40 last:border-0">
                <span className="font-mono">{sec.label}</span>
                <CrmBadge tone={sec.set ? 'ok' : 'warn'}>{sec.set ? 'Set' : 'Not set'}</CrmBadge>
              </div>
            ))}
          </div>
        </div>
      )}

      <QuietToast message={toast} />
    </div>
  );
}
