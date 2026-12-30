import { redirect } from 'next/navigation';
import { BASE } from '@/lib/crm2/env';
import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken } from '@/lib/crm2/session';
import Frame, { type MeState } from '@/components/crm2/Frame';

export const dynamic = 'force-dynamic';

export default async function Crm2InLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = await teamToken();
  if (!token) {
    redirect(`${BASE}/login/`);
  }

  let initial: MeState;
  try {
    initial = (await asTeam(token, (q, me) => runRead(q, me, 'me', {}))) as MeState;
  } catch (e) {
    redirect(`${BASE}/login/?error=${(e as { code?: string })?.code === 'SIGN_IN' ? 'expired' : 'offline'}`);
  }

  return <Frame initial={initial}>{children}</Frame>;
}
