import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken, type Role } from '@/lib/crm2/session';
import OvOwner from '@/components/crm2/overview/OvOwner';
import OvSales from '@/components/crm2/overview/OvSales';
import OvFind from '@/components/crm2/overview/OvFind';
import OvLead from '@/components/crm2/overview/OvLead';
import OvDev from '@/components/crm2/overview/OvDev';
import OvAccounts from '@/components/crm2/overview/OvAccounts';

export const dynamic = 'force-dynamic';

const ROLES: Role[] = [
  'super_admin',
  'sales',
  'researcher',
  'project_lead',
  'maker',
  'accounts',
];

export default async function Crm2OverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ as?: string }>;
}) {
  const sp = await searchParams;
  const asRole = ROLES.includes(sp.as as Role) ? (sp.as as Role) : undefined;

  const token = await teamToken();
  const { data, name } = await asTeam(token, async (q, me) => ({
    data: await runRead(q, me, 'overview', asRole ? { as: asRole } : {}),
    name: me.name,
  }));

  switch (data.as) {
    case 'sales':
      return <OvSales data={data} userName={name} />;
    case 'researcher':
      return <OvFind data={data} userName={name} />;
    case 'project_lead':
      return <OvLead data={data} userName={name} />;
    case 'maker':
      return <OvDev data={data} userName={name} />;
    case 'accounts':
      return <OvAccounts data={data} userName={name} />;
    default:
      return <OvOwner data={data} userName={name} />;
  }
}
