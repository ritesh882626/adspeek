import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireActor } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { formatHumanDate } from '@/lib/crm/format';
import { CrmShell } from '@/components/crm/CrmShell';
import { FilterBar } from '@/components/crm/FilterBar';
import { CrmBadge, DataTable, StateBlock } from '@/components/crm/DataTable';

export const dynamic = 'force-dynamic';
const PAGE_SIZE = 20;

export default async function CrmClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const auth = await requireActor('Clients', 'see');
  if (!auth.ok) {
    if (auth.status === 401) redirect('/crm/login');
    return (
      <div className="p-6 max-w-lg mx-auto">
        <StateBlock kind="no-access" title="No access to Clients" message={auth.error} />
      </div>
    );
  }

  const sp = await searchParams;
  const q = (sp.q || '').trim().toLowerCase();
  const status = (sp.status || '').trim();
  const page = Math.max(1, Number(sp.page || 1));

  const data = getCrmData();
  const [pulse, clients, projects] = await Promise.all([
    data.getPulse({ actor: auth.actor }),
    data.listClients({ actor: auth.actor }),
    data.listProjects({ actor: auth.actor }),
  ]);

  const hideMoney = auth.me.role === 'Developer' || auth.me.role === 'Project lead';
  const statuses = Array.from(new Set(clients.map((c) => c.status).filter(Boolean)));
  const filtered = clients.filter((c) => {
    if (status && c.status !== status) return false;
    if (q) {
      const hay = `${c.clientId} ${c.business} ${c.name} ${c.email}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <CrmShell me={auth.me} initialPulse={pulse}>
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="text-xl font-semibold text-crm-ink m-0">Clients</h1>
          <p className="text-xs text-crm-muted mt-0.5 m-0">{filtered.length} clients</p>
        </div>

        <FilterBar q={sp.q || ''} status={status} statuses={statuses} placeholder="Search clients…" page={page} totalPages={totalPages} />

        <DataTable
          rows={paged}
          rowKey={(c) => c.clientId}
          emptyTitle="No matching clients"
          columns={[
            {
              key: 'biz',
              label: 'Client',
              render: (c) => (
                <Link href={`/crm/clients/${c.clientId}`} className="font-medium text-crm-ink underline">
                  {c.business || c.name}
                </Link>
              ),
            },
            {
              key: 'services',
              label: 'Services',
              render: (c) => {
                const proj = projects.find((p) => c.projects.includes(p.quoteNo));
                return proj?.services.join(', ') || '—';
              },
            },
            {
              key: 'stage',
              label: 'Stage',
              render: (c) => {
                const proj = projects.find((p) => c.projects.includes(p.quoteNo));
                return proj ? <CrmBadge tone="accent">{proj.stage}</CrmBadge> : '—';
              },
            },
            {
              key: 'wait',
              label: 'Waiting on',
              render: (c) => {
                const proj = projects.find((p) => c.projects.includes(p.quoteNo));
                return proj?.waitingOn || '—';
              },
            },
            ...(!hideMoney
              ? [
                  {
                    key: 'paid',
                    label: 'Paid',
                    align: 'right' as const,
                    render: (c: (typeof paged)[number]) => (
                      <span className="font-mono">₹{c.received.toLocaleString('en-IN')}</span>
                    ),
                  },
                  {
                    key: 'due',
                    label: 'Due',
                    align: 'right' as const,
                    render: (c: (typeof paged)[number]) => (
                      <span className="font-mono">
                        ₹{(c.dueNow + c.overdue + c.stillToCome).toLocaleString('en-IN')}
                      </span>
                    ),
                  },
                ]
              : []),
            {
              key: 'launch',
              label: 'Launch date',
              render: (c) => {
                const proj = projects.find((p) => c.projects.includes(p.quoteNo));
                return <span className="font-mono text-xs">{formatHumanDate(proj?.currentLaunchDate)}</span>;
              },
            },
          ]}
        />
      </div>
    </CrmShell>
  );
}
