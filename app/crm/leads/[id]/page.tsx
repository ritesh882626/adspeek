import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireActor } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { CrmShell } from '@/components/crm/CrmShell';
import { CrmBadge, StateBlock } from '@/components/crm/DataTable';
import { formatHumanDate } from '@/lib/crm/format';
import { LeadActionsClient } from '@/components/crm/LeadActionsClient';

export const dynamic = 'force-dynamic';

export default async function CrmLeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const auth = await requireActor('Leads', 'see');
  if (!auth.ok) {
    if (auth.status === 401) redirect('/crm/login');
    return (
      <div className="p-6 max-w-lg mx-auto">
        <StateBlock kind="no-access" title="No access" message={auth.error} />
      </div>
    );
  }

  const { id } = await params;
  const data = getCrmData();
  const [pulse, lead] = await Promise.all([data.getPulse({ actor: auth.actor }), data.getLead({ actor: auth.actor }, id)]);

  if (!lead) {
    return (
      <CrmShell me={auth.me} initialPulse={pulse}>
        <StateBlock kind="empty" title="Lead not found" action={<Link href="/crm/leads" className="text-sm underline">Back to leads</Link>} />
      </CrmShell>
    );
  }

  return (
    <CrmShell me={auth.me} initialPulse={pulse}>
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <Link href="/crm/leads" className="text-xs text-crm-muted hover:text-crm-ink">
              ← Back to leads
            </Link>
            <h1 className="text-xl font-semibold text-crm-ink mt-1 m-0">
              {lead.business || lead.name}
            </h1>
            <div className="text-xs text-crm-muted mt-0.5">
              {lead.leadId} · Added {formatHumanDate(lead.date)} · Follow-up {formatHumanDate(lead.nextFollowUp)}
            </div>
          </div>
          <CrmBadge tone={lead.status === 'Won' ? 'ok' : 'accent'}>{lead.status}</CrmBadge>
        </div>

        {lead.possibleDuplicateOf && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
            <span>
              Possible match with lead <span className="font-mono font-semibold">{lead.possibleDuplicateOf}</span>.
            </span>
            <div className="flex items-center gap-2">
              <Link href={`/crm/leads/${lead.possibleDuplicateOf}`} className="px-2.5 py-1 rounded-lg bg-amber-900 text-white font-medium">
                Join
              </Link>
              <span className="px-2.5 py-1 rounded-lg border border-amber-300 bg-white text-amber-950 font-medium">
                Keep separate
              </span>
            </div>
          </div>
        )}

        {auth.me.role !== 'Accounts' && auth.me.role !== 'Developer' && (
          <LeadActionsClient lead={lead} />
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-2 text-sm">
            <h2 className="text-sm font-semibold m-0 mb-1">Contact & Source</h2>
            <div><span className="text-crm-muted">Name:</span> {lead.name}</div>
            <div><span className="text-crm-muted">Email:</span> {lead.email || '—'}</div>
            <div><span className="text-crm-muted">WhatsApp:</span> {lead.whatsapp || '—'}</div>
            <div><span className="text-crm-muted">First source:</span> {lead.source} {lead.campaign ? `(${lead.campaign})` : ''}</div>
            <div><span className="text-crm-muted">Needs:</span> {lead.needs || '—'}</div>
            <div><span className="text-crm-muted">Notes:</span> {lead.notes || '—'}</div>
          </div>

          <div className="bg-white border border-crm-border rounded-2xl p-5 flex flex-col gap-3">
            <h2 className="text-sm font-semibold m-0">History</h2>
            {lead.history.length === 0 ? (
              <p className="text-xs text-crm-muted m-0">No activity recorded yet.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {lead.history.map((h, idx) => (
                  <div key={idx} className="text-xs border-b border-crm-border/60 pb-2 last:border-0">
                    <div className="font-medium text-crm-ink">{h.type}: {h.text}</div>
                    <div className="text-crm-muted font-mono mt-0.5">{h.time} · {h.by}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </CrmShell>
  );
}
