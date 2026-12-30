import { redirect } from 'next/navigation';
import { requireActor } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { CrmShell } from '@/components/crm/CrmShell';
import { CrmQuoteBuilder } from '@/components/crm/CrmQuoteBuilder';
import { StateBlock } from '@/components/crm/ui';

export const dynamic = 'force-dynamic';

export default async function CrmNewQuotePage({
  searchParams,
}: {
  searchParams: Promise<{ leadId?: string; revise?: string; upgrade?: string }>;
}) {
  const auth = await requireActor('Quotes', 'do');
  if (!auth.ok) {
    if (auth.status === 401) redirect('/crm/login');
    return (
      <div className="p-6 max-w-lg mx-auto">
        <StateBlock kind="no-access" title="No access" message={auth.error} />
      </div>
    );
  }

  const sp = await searchParams;
  const data = getCrmData();
  const [pulse, settings, leads, clients, initialRevise, initialUpgrade] = await Promise.all([
    data.getPulse({ actor: auth.actor }),
    data.getSettings({ actor: auth.actor }),
    data.listLeads({ actor: auth.actor }),
    data.listClients({ actor: auth.actor }),
    sp.revise ? data.getQuote({ actor: auth.actor }, sp.revise) : Promise.resolve(null),
    sp.upgrade ? data.getQuote({ actor: auth.actor }, sp.upgrade) : Promise.resolve(null),
  ]);

  const initialLead = sp.leadId ? leads.find((l) => l.leadId === sp.leadId) || null : null;

  return (
    <CrmShell me={auth.me} initialPulse={pulse}>
      <CrmQuoteBuilder
        role={auth.me.role}
        settings={settings}
        leads={leads}
        clients={clients}
        initialLead={initialLead}
        initialRevise={initialRevise}
        initialUpgrade={initialUpgrade}
      />
    </CrmShell>
  );
}
