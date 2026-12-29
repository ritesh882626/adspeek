import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireTeamSession } from '@/lib/crm/auth';
import { CrmRole, getCrmData } from '@/lib/crm/data';
import { CrmShell } from '@/components/crm/CrmShell';
import { CrmBadge, StateBlock } from '@/components/crm/ui';

export const dynamic = 'force-dynamic';

const ROLES: CrmRole[] = ['Owner', 'Project lead', 'Sales', 'Accounts', 'Developer'];

export default async function CrmOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ viewAs?: string }>;
}) {
  const auth = await requireTeamSession();
  if (!auth.ok) redirect('/crm/login');

  if (auth.me.role === 'Developer') {
    redirect('/crm/projects');
  }

  const sp = await searchParams;
  const isOwner = auth.me.role === 'Owner';
  const viewRole: CrmRole =
    isOwner && sp.viewAs && ROLES.includes(sp.viewAs as CrmRole)
      ? (sp.viewAs as CrmRole)
      : auth.me.role;

  const data = getCrmData();
  const [pulse, overview] = await Promise.all([
    data.getPulse(),
    data.getOverview({ actor: { ...auth.actor, role: viewRole } }),
  ]);

  return (
    <CrmShell me={auth.me} initialPulse={pulse}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold text-crm-ink m-0">Today</h1>
            <p className="text-sm text-crm-muted mt-0.5 m-0">
              {viewRole === auth.me.role ? `Signed in as ${auth.me.name} (${auth.me.role})` : `Viewing as ${viewRole} (read-only)`}
            </p>
          </div>

          {isOwner && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-crm-muted mr-1">View as:</span>
              {ROLES.map((r) => (
                <Link
                  key={r}
                  href={r === 'Owner' ? '/crm' : `/crm?viewAs=${encodeURIComponent(r)}`}
                  className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-medium inline-flex items-center ${
                    viewRole === r
                      ? 'bg-crm-ink text-white border-crm-ink'
                      : 'bg-white text-crm-ink border-crm-border hover:bg-crm-panel'
                  }`}
                >
                  {r}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Role-scoped metrics (no money for Project lead or Developer) */}
        {overview.metrics.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {overview.metrics.map((m) => (
              <div key={m.label} className="bg-white border border-crm-border rounded-2xl p-4">
                <div className="text-xs text-crm-muted">{m.label}</div>
                <div className="text-xl font-semibold font-mono text-crm-ink mt-1">{m.value}</div>
              </div>
            ))}
          </div>
        )}

        {/* To-do list */}
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-crm-ink m-0">Needs attention</h2>
          {overview.todos.length === 0 ? (
            <StateBlock kind="empty" title="All caught up" message="Nothing needs your action right now." />
          ) : (
            <div className="flex flex-col gap-2">
              {overview.todos.map((t) => (
                <Link
                  key={t.id}
                  href={t.href}
                  className="bg-white border border-crm-border hover:border-crm-ink rounded-2xl p-4 flex items-center justify-between gap-4 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-crm-ink">{t.title}</div>
                    <div className="text-xs text-crm-muted mt-0.5">{t.subtitle}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {t.urgency === 'high' && <CrmBadge tone="accent">Action</CrmBadge>}
                    <span className="text-xs text-crm-muted">Open</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </CrmShell>
  );
}
