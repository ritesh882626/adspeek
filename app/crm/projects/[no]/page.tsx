import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireActor } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { CrmShell } from '@/components/crm/CrmShell';
import { CrmBadge, StateBlock } from '@/components/crm/ui';
import { ProjectActionsClient } from '@/components/crm/ProjectActionsClient';

export const dynamic = 'force-dynamic';

export default async function CrmProjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ no: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const auth = await requireActor('Projects', 'see');
  if (!auth.ok) {
    if (auth.status === 401) redirect('/crm/login');
    return (
      <div className="p-6 max-w-lg mx-auto">
        <StateBlock kind="no-access" title="No access" message={auth.error} />
      </div>
    );
  }

  const { no } = await params;
  const sp = await searchParams;
  const activeTab = sp.tab || 'checklist';

  const data = getCrmData();
  const [pulse, project, payments] = await Promise.all([
    data.getPulse(),
    data.getProject({ actor: auth.actor }, no),
    data.listPayments({ actor: auth.actor }),
  ]);

  if (!project) {
    return (
      <CrmShell me={auth.me} initialPulse={pulse}>
        <StateBlock kind="empty" title="Project not found" action={<Link href="/crm/projects" className="text-sm underline">Back to projects</Link>} />
      </CrmShell>
    );
  }

  const waitingOnClient = project.checklist.filter((c) => c.owner === 'Client');
  const ourWork = project.checklist.filter((c) => c.owner !== 'Client');
  const projectPayments = payments.filter((p) => p.quoteNo === project.quoteNo);
  const hideAmounts = auth.me.role === 'Project lead' || auth.me.role === 'Developer';

  return (
    <CrmShell me={auth.me} initialPulse={pulse}>
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <Link href="/crm/projects" className="text-xs text-crm-muted hover:text-crm-ink">
              ← Back to projects
            </Link>
            <h1 className="text-xl font-semibold text-crm-ink mt-1 m-0">
              {project.business} · <span className="font-mono">{project.quoteNo}</span>
            </h1>
          </div>
          <CrmBadge tone="accent">{project.stage}</CrmBadge>
        </div>

        {/* Top status box */}
        <div className="bg-white border border-crm-border rounded-2xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <div className="text-xs text-crm-muted">Next step</div>
            <div className="font-medium mt-0.5">{project.nextStep}</div>
          </div>
          <div>
            <div className="text-xs text-crm-muted">Clock &amp; Launch</div>
            <div className="font-mono mt-0.5">
              {project.paused ? `Paused (${project.waitingOn})` : project.timeLeft} · Launch {project.currentLaunchDate || 'TBD'}
            </div>
          </div>
          <div>
            <div className="text-xs text-crm-muted">Theme &amp; Local folder</div>
            <div className="font-mono text-xs mt-0.5">
              Theme: {project.themeId || '—'} · Folder: {project.localFolder || '—'}
            </div>
          </div>
        </div>

        {(auth.me.role === 'Owner' || auth.me.role === 'Project lead' || auth.me.role === 'Developer') && (
          <ProjectActionsClient project={project} payments={projectPayments} role={auth.me.role} />
        )}

        {/* URL-synced tabs */}
        <div className="flex items-center gap-2 border-b border-crm-border">
          {[
            { id: 'checklist', label: 'Checklist' },
            { id: 'changes', label: `Changes (${project.changes.length})` },
            { id: 'payments', label: `Payments (${projectPayments.length})` },
          ].map((t) => (
            <Link
              key={t.id}
              href={`/crm/projects/${project.quoteNo}?tab=${t.id}`}
              className={`min-h-[44px] px-3.5 inline-flex items-center text-[13px] font-medium border-b-2 ${
                activeTab === t.id ? 'border-crm-accent text-crm-ink' : 'border-transparent text-crm-muted'
              }`}
            >
              {t.label}
            </Link>
          ))}
        </div>

        {activeTab === 'checklist' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border border-crm-border rounded-2xl p-5">
              <h2 className="text-sm font-semibold m-0 mb-3">Waiting on the client</h2>
              {waitingOnClient.map((c) => (
                <div key={c.no} className="flex items-start justify-between gap-3 py-2 border-b border-crm-border/50 last:border-0 text-sm">
                  <div>
                    <div className="font-medium">{c.item}</div>
                    <div className="text-xs text-crm-muted">
                      Asked {c.askedOn} · {c.daysWaiting}d waiting
                    </div>
                  </div>
                  <CrmBadge tone={c.status === 'Done' ? 'ok' : c.status === 'Sent by client' ? 'warn' : 'neutral'}>
                    {c.status}
                  </CrmBadge>
                </div>
              ))}
            </div>

            <div className="bg-white border border-crm-border rounded-2xl p-5">
              <h2 className="text-sm font-semibold m-0 mb-3">Our work</h2>
              {ourWork.map((c) => (
                <div key={c.no} className="flex items-start justify-between gap-3 py-2 border-b border-crm-border/50 last:border-0 text-sm">
                  <div>
                    <div className="font-medium">{c.item}</div>
                    <div className="text-xs text-crm-muted">Owner: {c.owner}</div>
                  </div>
                  <CrmBadge tone={c.status === 'Done' ? 'ok' : 'neutral'}>{c.status}</CrmBadge>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'changes' && (
          <div className="bg-white border border-crm-border rounded-2xl p-5">
            {project.changes.length === 0 ? (
              <p className="text-sm text-crm-muted m-0">No change requests yet.</p>
            ) : (
              project.changes.map((ch) => (
                <div key={ch.id} className="flex items-center justify-between py-2 border-b border-crm-border/50 last:border-0 text-sm">
                  <div>
                    <div className="font-medium">{ch.whatWasAsked}</div>
                    <div className="text-xs text-crm-muted">{ch.date} · {ch.type}</div>
                  </div>
                  <CrmBadge>{ch.status}</CrmBadge>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'payments' && (
          <div className="bg-white border border-crm-border rounded-2xl p-5">
            {projectPayments.map((p) => (
              <div key={p.paymentId} className="flex items-center justify-between py-2 border-b border-crm-border/50 last:border-0 text-sm">
                <span>{p.payment} ({p.dueWhen})</span>
                <span className="font-mono">
                  {!hideAmounts ? `₹${p.received.toLocaleString('en-IN')} / ₹${p.amount.toLocaleString('en-IN')} · ` : ''}
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </CrmShell>
  );
}
