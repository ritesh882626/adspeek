import { redirect } from 'next/navigation';
import { CLIENT_BASE } from '@/lib/crm2/env';
import { portalHome } from '@/lib/crm2/portal';
import { asClient, clientToken } from '@/lib/crm2/session';
import ClientFrame from '@/components/crm2/clientPortal/ClientFrame';

export const dynamic = 'force-dynamic';

export default async function Client2InLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = await clientToken();
  if (!token) {
    redirect(`${CLIENT_BASE}/login/`);
  }

  let initial: { me: any; home: any };
  try {
    initial = await asClient(token, async (q, me) => ({
      me,
      home: await portalHome(q),
    }));
  } catch {
    redirect(`${CLIENT_BASE}/login/`);
  }

  return <ClientFrame initial={initial}>{children}</ClientFrame>;
}
