import Link from 'next/link';
import { redirect } from 'next/navigation';
import { requireActor } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { CrmShell } from '@/components/crm/CrmShell';
import { CrmBadge, StateBlock } from '@/components/crm/DataTable';
import { formatHumanDate } from '@/lib/crm/format';

export const dynamic = 'force-dynamic';

export default async function CrmClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const auth = await requireActor('Clients', 'see');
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
  const [pulse, client, quotes, payments, projects] = await Promise.all([
    data.getPulse(),
    data.getClient({ actor: auth.actor }, id),
    data.listQuotes({ actor: auth.actor }),
    data.listPayments({ actor: auth.actor }),
    data.listProjects({ actor: auth.actor }),
  ]);

  if (!client) {
    return (
      <CrmShell me={auth.me} initialPulse={pulse}>
        <StateBlock kind="empty" title="Client not found" action={<Link href="/crm/clients" className="text-sm underline">Back to clients</Link>} />
      </CrmShell>
    );
  }

  const hideMoney = auth.me.role === 'Developer' || auth.me.role === 'Project lead';
  const clientQuotes = quotes.filter((q) => client.projects.includes(q.quoteNo) || client.projects.includes(q.parentNo));
  const clientPayments = payments.filter((p) => client.projects.includes(p.quoteNo));
  const clientProjects = projects.filter((p) => client.projects.includes(p.quoteNo));

  const itemsByService = new Map<string, Array<{ item: string; billing: string; amount: number }>>();
  clientQuotes
    .filter((q) => q.status !== 'Replaced')
    .forEach((q) => {
      q.items.forEach((it) => {
        const list = itemsByService.get(it.service) || [];
        list.push({ item: it.item, billing: it.billing, amount: it.amount });
        itemsByService.set(it.service, list);
      });
    });

  return (
    <CrmShell me={auth.me} initialPulse={pulse}>
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <Link href="/crm/clients" className="text-xs text-crm-muted hover:text-crm-ink">
              ← Back to clients
            </Link>
            <h1 className="text-xl font-semibold text-crm-ink mt-1 m-0">{client.business || client.name}</h1>
            <div className="text-xs text-crm-muted mt-0.5">
              {client.clientId} · Since {formatHumanDate(client.clientSince)}
            </div>
          </div>
          <CrmBadge tone="ok">{client.status}</CrmBadge>
        </div>

        {/* Contacts */}
        <div className="bg-white border border-crm-border rounded-2xl p-5">
          <h2 className="text-sm font-semibold m-0 mb-3">Contacts</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {client.contacts.map((ct) => (
              <div key={ct.email} className="border border-crm-border rounded-xl p-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{ct.name}</span>
                  {ct.mainApprover && <CrmBadge tone="accent">Main approver</CrmBadge>}
                </div>
                <div className="text-xs text-crm-muted mt-1">{ct.email} · {ct.phone}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Items bought grouped by service */}
        <div className="bg-white border border-crm-border rounded-2xl p-5">
          <h2 className="text-sm font-semibold m-0 mb-3">Items bought</h2>
          {Array.from(itemsByService.entries()).map(([service, its]) => (
            <div key={service} className="mb-3 last:mb-0">
              <div className="text-xs font-semibold uppercase tracking-wider text-crm-muted mb-1">{service}</div>
              {its.map((it, idx) => (
                <div key={idx} className="flex justify-between text-sm py-1 border-b border-crm-border/40 last:border-0">
                  <span>{it.item} ({it.billing})</span>
                  {!hideMoney && <span className="font-mono">₹{it.amount.toLocaleString('en-IN')}</span>}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Projects & Checklist progress */}
        <div className="bg-white border border-crm-border rounded-2xl p-5">
          <h2 className="text-sm font-semibold m-0 mb-3">Projects & Files</h2>
          {clientProjects.map((p) => {
            const doneCount = p.checklist.filter((c) => c.status === 'Done').length;
            return (
              <div key={p.quoteNo} className="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-crm-border/50 last:border-0 text-sm">
                <div>
                  <Link href={`/crm/projects/${p.quoteNo}`} className="font-mono underline">{p.quoteNo}</Link>
                  <span className="ml-2 text-crm-muted">Stage: {p.stage}</span>
                </div>
                <div className="text-xs text-crm-muted font-mono">
                  Checklist: {doneCount}/{p.checklist.length} done · Launch {p.currentLaunchDate || 'TBD'}
                </div>
              </div>
            );
          })}
          {client.uploadFolder && (
            <div className="mt-3 text-xs">
              <a href={client.uploadFolder} target="_blank" rel="noopener noreferrer" className="text-crm-accentDark underline">
                Open Drive upload folder
              </a>
            </div>
          )}
        </div>

        {!hideMoney && clientPayments.length > 0 && (
          <div className="bg-white border border-crm-border rounded-2xl p-5">
            <h2 className="text-sm font-semibold m-0 mb-3">Payments</h2>
            {clientPayments.map((p) => (
              <div key={p.paymentId} className="flex items-center justify-between text-sm py-1.5 border-b border-crm-border/50 last:border-0">
                <span>{p.payment} ({p.dueWhen})</span>
                <span className="font-mono">
                  ₹{p.received.toLocaleString('en-IN')} / ₹{p.amount.toLocaleString('en-IN')} · {p.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </CrmShell>
  );
}
