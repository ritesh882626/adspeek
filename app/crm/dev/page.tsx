import { notFound, redirect } from 'next/navigation';
import { requireTeamSession } from '@/lib/crm/auth';
import { getCrmData } from '@/lib/crm/data';
import { getCrmDataSource } from '@/lib/crm/env';
import { CrmShell } from '@/components/crm/CrmShell';
import { CrmDevShowcase } from '@/components/crm/CrmDevShowcase';

export const dynamic = 'force-dynamic';

export default async function CrmDevPage() {
  if (getCrmDataSource() !== 'mock') {
    notFound();
  }
  const auth = await requireTeamSession();
  if (!auth.ok) {
    redirect('/crm/login');
  }
  const data = getCrmData();
  const [pulse, emails] = await Promise.all([data.getPulse({ actor: auth.actor }), data.listDevEmails()]);

  return (
    <CrmShell me={auth.me} initialPulse={pulse}>
      <CrmDevShowcase initialEmails={emails} />
    </CrmShell>
  );
}
