import { redirect } from 'next/navigation';
import { requireActor } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { CrmShell } from '@/components/crm/CrmShell';
import { SettingsClient } from '@/components/crm/SettingsClient';
import { StateBlock } from '@/components/crm/ui';

export const dynamic = 'force-dynamic';

export default async function CrmSettingsPage() {
  const auth = await requireActor('Settings', 'see');
  if (!auth.ok) {
    if (auth.status === 401) redirect('/crm/login');
    return (
      <div className="p-6 max-w-lg mx-auto">
        <StateBlock kind="no-access" title="Owner only" message={auth.error} />
      </div>
    );
  }

  const data = getCrmData();
  const [pulse, settings] = await Promise.all([data.getPulse({ actor: auth.actor }), data.getSettings({ actor: auth.actor })]);

  // Never send values — only "Set" / "Not set"
  const secretStatus = [
    { label: 'CRM_SCRIPT_URL', set: Boolean(process.env.CRM_SCRIPT_URL) },
    { label: 'CRM_SCRIPT_TOKEN', set: Boolean(process.env.CRM_SCRIPT_TOKEN) },
    { label: 'CRM_SESSION_SECRET', set: Boolean(process.env.CRM_SESSION_SECRET) },
    { label: 'GOOGLE_CLIENT_ID', set: Boolean(process.env.GOOGLE_CLIENT_ID) },
    { label: 'GOOGLE_CLIENT_SECRET', set: Boolean(process.env.GOOGLE_CLIENT_SECRET) },
  ];

  return (
    <CrmShell me={auth.me} initialPulse={pulse}>
      <div className="flex flex-col gap-5">
        <h1 className="text-xl font-semibold text-crm-ink m-0">Settings</h1>
        <SettingsClient initial={settings} secretStatus={secretStatus} />
      </div>
    </CrmShell>
  );
}
