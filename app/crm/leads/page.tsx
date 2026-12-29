import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireActor } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { CrmShell } from '@/components/crm/CrmShell';
import { FilterBar } from '@/components/crm/FilterBar';
import { CrmBadge, DataTable, StateBlock } from '@/components/crm/DataTable';

export const dynamic = 'force-dynamic';
const PAGE_SIZE = 20;

export default async function CrmLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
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
  const [pulse, allLeads] = await Promise.all([data.getPulse(), data.listLeads({ actor: auth.actor })]);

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

  return (
    <CrmShell me={auth.me} initialPulse={pulse}>
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-crm-ink m-0">Leads</h1>
            <p className="text-xs text-crm-muted mt-0.5 m-0">
              {filtered.length} matching · {allLeads.length} total
            </p>
          </div>
        </div>

        <FilterBar q={sp.q || ''} status={status} statuses={statuses} placeholder="Search leads…" page={page} totalPages={totalPages} />

        <DataTable
          rows={paged}
          rowKey={(l) => l.leadId}
          emptyTitle="No matching leads"
          columns={[
            {
              key: 'id',
              label: 'ID',
              render: (l) => (
                <Link href={`/crm/leads/${l.leadId}`} className="font-mono text-crm-ink underline">
                  {l.leadId}
                </Link>
              ),
            },
            {
              key: 'name',
              label: 'Lead',
              render: (l) => (
                <div>
                  <div className="font-medium">{l.business || l.name}</div>
                  <div className="text-xs text-crm-muted">{l.name}</div>
                </div>
              ),
            },
            { key: 'source', label: 'First source', render: (l) => l.source },
            { key: 'needs', label: 'Needs', render: (l) => l.needs || '—' },
            {
              key: 'status',
              label: 'Status',
              render: (l) => (
                <CrmBadge tone={l.status === 'Won' ? 'ok' : l.status === 'Lost' ? 'danger' : 'neutral'}>
                  {l.status}
                </CrmBadge>
              ),
            },
            { key: 'next', label: 'Next follow-up', render: (l) => <span className="font-mono text-xs">{l.nextFollowUp || '—'}</span> },
          ]}
        />
      </div>
    </CrmShell>
  );
}
