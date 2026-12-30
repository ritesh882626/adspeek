import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireActor } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { formatHumanDate } from '@/lib/crm/format';
import { CrmShell } from '@/components/crm/CrmShell';
import { FilterBar } from '@/components/crm/FilterBar';
import { CrmBadge, StateBlock } from '@/components/crm/DataTable';
import { LeadActionsClient } from '@/components/crm/LeadActionsClient';
import { LeadCreateClient } from '@/components/crm/LeadCreateClient';

export const dynamic = 'force-dynamic';
const PAGE_SIZE = 20;

export default async function CrmLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string; selected?: string }>;
}) {
  const auth = await requireActor('Leads', 'see');
  if (!auth.ok) {
    if (auth.status === 401) redirect('/crm/login');
    return (
      <div className="p-6 max-w-lg mx-auto">
        <StateBlock kind="no-access" title="No access to Leads" message={auth.error} />
      </div>
    );
  }

  const sp = await searchParams;
  const q = (sp.q || '').trim().toLowerCase();
  const status = (sp.status || '').trim();
  const page = Math.max(1, Number(sp.page || 1));

  const data = getCrmData();
  const [pulse, allLeads] = await Promise.all([data.getPulse({ actor: auth.actor }), data.listLeads({ actor: auth.actor })]);

  const statuses = Array.from(new Set(allLeads.map((l) => l.status).filter(Boolean)));
  const filtered = allLeads.filter((l) => {
    if (status && l.status !== status) return false;
    if (q) {
      const hay = `${l.leadId} ${l.name} ${l.business} ${l.email} ${l.needs} ${l.source}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const selectedLead =
    paged.find((l) => l.leadId === sp.selected) ||
    allLeads.find((l) => l.leadId === sp.selected) ||
    paged[0] ||
    null;

  return (
    <CrmShell me={auth.me} initialPulse={pulse}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-crm-ink m-0">Leads</h1>
            <p className="text-xs text-crm-muted mt-0.5 m-0">
              {filtered.length} matching · {allLeads.length} total
            </p>
          </div>
          {(auth.me.role === 'Owner' || auth.me.role === 'Sales') && <LeadCreateClient />}
        </div>

        <FilterBar q={sp.q || ''} status={status} statuses={statuses} placeholder="Search leads…" page={page} totalPages={totalPages} />

        {paged.length === 0 ? (
          <StateBlock kind="empty" title="No matching leads" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Left list */}
            <div className="lg:col-span-5 flex flex-col gap-2">
              {paged.map((l) => {
                const isSel = selectedLead?.leadId === l.leadId;
                return (
                  <Link
                    key={l.leadId}
                    href={`/crm/leads?${new URLSearchParams({
                      ...(sp.q ? { q: sp.q } : {}),
                      ...(status ? { status } : {}),
                      selected: l.leadId,
                    }).toString()}`}
                    className={`rounded-2xl border p-3.5 flex items-start justify-between gap-3 transition-colors ${
                      isSel
                        ? 'bg-crm-ink text-white border-crm-ink'
                        : 'bg-white text-crm-ink border-crm-border hover:bg-crm-panel'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{l.business || l.name}</div>
                      <div className={`text-xs mt-0.5 ${isSel ? 'text-white/75' : 'text-crm-muted'}`}>
                        {l.name} · {l.source} · {formatHumanDate(l.date)}
                      </div>
                    </div>
                    <CrmBadge tone={l.status === 'Won' ? 'ok' : l.status === 'Lost' ? 'danger' : 'neutral'}>
                      {l.status}
                    </CrmBadge>
                  </Link>
                );
              })}
            </div>

            {/* Right details */}
            {selectedLead && (
              <div className="lg:col-span-7 flex flex-col gap-4">
                <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold m-0">{selectedLead.business || selectedLead.name}</h2>
                      <div className="text-xs text-crm-muted mt-0.5">
                        {selectedLead.leadId} · Added {formatHumanDate(selectedLead.date)} · Follow-up {formatHumanDate(selectedLead.nextFollowUp)}
                      </div>
                    </div>
                    <Link href={`/crm/leads/${selectedLead.leadId}`} className="text-xs underline text-crm-muted shrink-0">
                      Open full page
                    </Link>
                  </div>

                  {selectedLead.possibleDuplicateOf && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950">
                      <span>
                        Possible match with <span className="font-mono font-semibold">{selectedLead.possibleDuplicateOf}</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/crm/leads/${selectedLead.possibleDuplicateOf}`}
                          className="px-2.5 py-1 rounded-lg bg-amber-900 text-white font-medium"
                        >
                          Join
                        </Link>
                        <Link
                          href={`/crm/leads/${selectedLead.leadId}`}
                          className="px-2.5 py-1 rounded-lg border border-amber-300 bg-white text-amber-950 font-medium"
                        >
                          Keep separate
                        </Link>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                    <div><span className="text-crm-muted">Name:</span> {selectedLead.name}</div>
                    <div><span className="text-crm-muted">WhatsApp:</span> {selectedLead.whatsapp || '—'}</div>
                    <div><span className="text-crm-muted">Email:</span> {selectedLead.email || '—'}</div>
                    <div><span className="text-crm-muted">Needs:</span> {selectedLead.needs || '—'}</div>
                  </div>
                </div>

                {(auth.me.role === 'Owner' || auth.me.role === 'Sales') && (
                  <LeadActionsClient lead={selectedLead} />
                )}

                <div className="bg-white border border-crm-border rounded-2xl p-5">
                  <h3 className="text-sm font-semibold m-0 mb-2">History</h3>
                  {selectedLead.history.length === 0 ? (
                    <p className="text-xs text-crm-muted m-0">No activity logged yet.</p>
                  ) : (
                    selectedLead.history.map((h, i) => (
                      <div key={i} className="text-xs py-1.5 border-b border-crm-border/40 last:border-0 flex justify-between gap-2">
                        <span><strong>{h.type}:</strong> {h.text}</span>
                        <span className="text-crm-muted shrink-0">{formatHumanDate(h.time)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </CrmShell>
  );
}
