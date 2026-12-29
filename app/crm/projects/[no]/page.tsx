import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireActor } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { CrmShell } from '@/components/crm/CrmShell';
import { CrmBadge, StateBlock } from '@/components/crm/DataTable';
import { formatHumanDate } from '@/lib/crm/format';
import { ProjectActionsClient } from '@/components/crm/ProjectActionsClient';
import { ProjectRequestReplyClient } from '@/components/crm/ProjectRequestReplyClient';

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

        {/* Stage bar */}
        <div className="bg-white border border-crm-border rounded-2xl p-3 flex items-center gap-1.5 overflow-x-auto">
          {(['Content', 'Design', 'Build', 'Approve', 'Launch', 'Handover', 'Support'] as const).map((st) => {
            const active = project.stage === st;
            return (
              <span
                key={st}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium shrink-0 ${
                  active ? 'bg-crm-ink text-white' : 'bg-crm-panel text-crm-muted'
                }`}
              >
                {st}
              </span>
            );
          })}
        </div>

        {/* Top status box */}
        <div className="bg-white border border-crm-border rounded-2xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <div className="text-xs text-crm-muted">What is still needed</div>
            <div className="font-medium mt-0.5">{project.nextStep}</div>
          </div>
          <div>
            <div className="text-xs text-crm-muted">Clock &amp; Launch</div>
            <div className="mt-0.5">
              {project.paused ? `Clock stopped (${project.waitingOn})` : project.timeLeft} · Launch {project.currentLaunchDate ? formatHumanDate(project.currentLaunchDate) : 'TBD'}
            </div>
            <div className="text-xs text-crm-muted mt-0.5">
              {project.workingDays} working days · {project.pausedDays} paused days added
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
        <div className="flex items-center gap-2 border-b border-crm-border overflow-x-auto">
          {[
            { id: 'checklist', label: 'Work' },
            { id: 'changes', label: `Requests (${project.changes.length})` },
            { id: 'messages', label: `Messages (${project.messages.length})` },
            { id: 'payments', label: `Payments (${projectPayments.length})` },
            { id: 'file', label: 'Project file' },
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
                      Asked {formatHumanDate(c.askedOn)} · {c.daysWaiting}d waiting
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
          <div className="flex flex-col gap-4">
            {(project.requests || []).length > 0 && (
              <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-5">
                <h2 className="text-sm font-semibold m-0 mb-2 text-amber-950">Client requests</h2>
                {(project.requests || []).map((req, idx) => (
                  <div key={idx} className="py-2 border-b border-amber-200/60 last:border-0 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="font-medium text-amber-950">{req.text}</div>
                        <div className="text-xs text-amber-900">{req.type} · {formatHumanDate(req.time)}</div>
                      </div>
                      <CrmBadge tone={req.status === 'Open' ? 'warn' : 'ok'}>{req.status}</CrmBadge>
                    </div>
                    {(auth.me.role === 'Owner' || auth.me.role === 'Project lead') && (
                      <ProjectRequestReplyClient
                        quoteNo={project.quoteNo}
                        index={idx}
                        initialStatus={req.status}
                        initialReply={req.reply}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="bg-white border border-crm-border rounded-2xl p-5">
              <h2 className="text-sm font-semibold m-0 mb-2">Change requests</h2>
              {project.changes.length === 0 ? (
                <p className="text-sm text-crm-muted m-0">No change requests yet.</p>
              ) : (
                project.changes.map((ch) => (
                  <div key={ch.id} className="flex items-center justify-between gap-3 py-2 border-b border-crm-border/50 last:border-0 text-sm">
                    <div>
                      <div className="font-medium">{ch.whatWasAsked}</div>
                      <div className="text-xs text-crm-muted">{formatHumanDate(ch.date)} · {ch.type}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {ch.type === 'Paid extra' && !ch.linkedQuote && (
                        <Link
                          href={`/crm/quotes/new?upgrade=${encodeURIComponent(project.quoteNo)}`}
                          className="px-2.5 py-1 rounded-lg border border-crm-border text-xs font-medium text-crm-ink hover:bg-crm-panel"
                        >
                          Quote this change
                        </Link>
                      )}
                      <CrmBadge>{ch.status}</CrmBadge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'messages' && (
          <div className="bg-white border border-crm-border rounded-2xl p-5">
            {project.messages.length === 0 ? (
              <p className="text-sm text-crm-muted m-0">No messages logged yet.</p>
            ) : (
              project.messages.map((m, idx) => (
                <div key={idx} className="py-2.5 border-b border-crm-border/50 last:border-0 text-sm">
                  <div className="flex items-center justify-between text-xs text-crm-muted">
                    <span>{m.from} · {m.type}</span>
                    <span>{formatHumanDate(m.time)}</span>
                  </div>
                  <div className="mt-1">{m.text}</div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'file' && (
          <div className="bg-white border border-crm-border rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-xs text-crm-muted">Services</div>
              <div className="mt-0.5">{project.services.join(', ') || '—'}</div>
            </div>
            <div>
              <div className="text-xs text-crm-muted">Owner / Backup</div>
              <div className="mt-0.5">{project.owner || '—'} {project.backupOwner ? `· Backup: ${project.backupOwner}` : ''}</div>
            </div>
            <div>
              <div className="text-xs text-crm-muted">Upload folder</div>
              <div className="mt-0.5 break-all">{project.uploadFolder || '—'}</div>
            </div>
            <div>
              <div className="text-xs text-crm-muted">Support ends</div>
              <div className="mt-0.5">{formatHumanDate(project.supportEnds)}</div>
            </div>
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
