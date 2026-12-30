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

export default async function CrmProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const auth = await requireActor('Projects', 'see');
  if (!auth.ok) {
    if (auth.status === 401) redirect('/crm/login');
    return (
      <div className="p-6 max-w-lg mx-auto">
        <StateBlock kind="no-access" title="No access to Projects" message={auth.error} />
      </div>
    );
  }

  const sp = await searchParams;
  const q = (sp.q || '').trim().toLowerCase();
  const status = (sp.status || '').trim();
  const page = Math.max(1, Number(sp.page || 1));

  const data = getCrmData();
  const [pulse, projects] = await Promise.all([data.getPulse({ actor: auth.actor }), data.listProjects({ actor: auth.actor })]);

  const statuses = Array.from(new Set(projects.map((p) => p.stage)));
  const filtered = projects.filter((p) => {
    if (status && p.stage !== status) return false;
    if (q) {
      const hay = `${p.quoteNo} ${p.business} ${p.client} ${p.services.join(' ')}`.toLowerCase();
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
          <h1 className="text-xl font-semibold text-crm-ink m-0">Projects</h1>
          <p className="text-xs text-crm-muted mt-0.5 m-0">{filtered.length} projects</p>
        </div>

        <FilterBar q={sp.q || ''} status={status} statuses={statuses} placeholder="Search projects…" page={page} totalPages={totalPages} />

        <DataTable
          rows={paged}
          rowKey={(p) => p.quoteNo}
          emptyTitle="No matching projects"
          columns={[
            {
              key: 'no',
              label: 'Project',
              render: (p) => (
                <Link href={`/crm/projects/${p.quoteNo}`} className="font-mono text-crm-ink underline">
                  {p.quoteNo}
                </Link>
              ),
            },
            { key: 'biz', label: 'Business', render: (p) => p.business },
            {
              key: 'stage',
              label: 'Stage',
              render: (p) => <CrmBadge tone="accent">{p.stage}</CrmBadge>,
            },
            { key: 'wait', label: 'Waiting on', render: (p) => p.waitingOn },
            { key: 'next', label: 'Next step', render: (p) => p.nextStep },
            { key: 'launch', label: 'Launch', render: (p) => <span className="font-mono text-xs">{formatHumanDate(p.currentLaunchDate)}</span> },
          ]}
        />
      </div>
    </CrmShell>
  );
}
