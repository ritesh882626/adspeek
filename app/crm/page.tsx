import Link from 'next/link';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { requireTeamSession } from '@/lib/crm/auth';
import { CrmRole, getCrmData } from '@/lib/crm/data';
import { CrmShell } from '@/components/crm/CrmShell';
import { CrmBadge, StateBlock } from '@/components/crm/ui';

export const dynamic = 'force-dynamic';

const ROLES: CrmRole[] = ['Owner', 'Project lead', 'Sales', 'Accounts', 'Developer'];

export default async function CrmOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ viewAs?: string; filter?: string }>;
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
  const activeFilter = (sp.filter || 'All').trim();

  const data = getCrmData();
  const [pulse, overview] = await Promise.all([
    data.getPulse({ actor: auth.actor }),
    data.getOverview({ actor: { ...auth.actor, role: viewRole } }),
  ]);

  // Once this page is out, get the other lists ready so the next click is quick.
  if (isOwner) {
    const ctx = { actor: auth.actor };
    after(() => Promise.allSettled([data.listLeads(ctx), data.listQuotes(ctx), data.listClients(ctx), data.listProjects(ctx), data.listPayments(ctx), data.getSettings(ctx)]));
  }

  const FILTERS = ['All', 'Silent', 'Money', 'Stuck', 'Sales'] as const;
  const filteredTodos = overview.todos.filter((t) => {
    const hay = `${t.title} ${t.subtitle}`.toLowerCase();
    if (activeFilter === 'Silent') return /silent|pause/i.test(hay);
    if (activeFilter === 'Money') return /payment|paid|due|overdue/i.test(hay);
    if (activeFilter === 'Stuck') return t.urgency === 'high' || /wait|request|stuck/i.test(hay);
    if (activeFilter === 'Sales') return /follow up|lead|quote/i.test(hay);
    return true;
  });
  const silentTodos = overview.todos.filter((t) => /silent|pause/i.test(`${t.title} ${t.subtitle}`));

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

        {/* To-do list with filters */}
        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-crm-ink m-0">Needs attention</h2>
            <div className="flex items-center gap-1.5 flex-wrap">
              {FILTERS.map((f) => {
                const params = new URLSearchParams();
                if (viewRole !== 'Owner') params.set('viewAs', viewRole);
                if (f !== 'All') params.set('filter', f);
                const qs = params.toString();
                return (
                  <Link
                    key={f}
                    href={qs ? `/crm?${qs}` : '/crm'}
                    className={`min-h-[34px] px-2.5 rounded-lg border text-xs font-medium inline-flex items-center ${
                      activeFilter === f
                        ? 'bg-crm-ink text-white border-crm-ink'
                        : 'bg-white text-crm-ink border-crm-border hover:bg-crm-panel'
                    }`}
                  >
                    {f}
                  </Link>
                );
              })}
            </div>
          </div>
          {filteredTodos.length === 0 ? (
            <StateBlock kind="empty" title="All caught up" message="Nothing needs your action right now." />
          ) : (
            <div className="flex flex-col gap-2">
              {filteredTodos.map((t) => (
                <div
                  key={t.id}
                  className="bg-white border border-crm-border rounded-2xl p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-crm-ink">{t.title}</div>
                    <div className="text-xs text-crm-muted mt-0.5">{t.subtitle}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden sm:inline text-xs text-crm-muted px-2 py-0.5 rounded-md bg-crm-panel border border-crm-border">
                      {viewRole}
                    </span>
                    {t.urgency === 'high' && <CrmBadge tone="accent">Action</CrmBadge>}
                    <Link
                      href={t.href}
                      className="min-h-[34px] px-3 rounded-lg bg-crm-panel border border-crm-border text-xs font-medium text-crm-ink hover:bg-white inline-flex items-center"
                    >
                      Open
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* When a client goes silent (always visible per Overview.dc.html) */}
        <section className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-amber-950 m-0">When a client goes silent</h2>
          {silentTodos.length === 0 ? (
            <p className="text-xs text-amber-900 m-0">No silent or paused clients right now.</p>
          ) : (
            silentTodos.map((t) => (
              <div key={`s-${t.id}`} className="flex items-center justify-between gap-3 text-xs text-amber-900">
                <span>
                  <strong>{t.title}</strong> · {t.subtitle}
                </span>
                <Link href={t.href} className="underline font-medium shrink-0">
                  Check project
                </Link>
              </div>
            ))
          )}
        </section>
      </div>
    </CrmShell>
  );
}
