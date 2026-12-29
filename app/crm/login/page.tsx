import { headers } from 'next/headers';
import { TeamLoginClient } from '@/components/crm/TeamLoginClient';
import { isLocalMockAuthAllowed } from '@/lib/crm/env';

export const dynamic = 'force-dynamic';

export default async function CrmLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;
  const hdrs = await headers();
  const host = hdrs.get('host');
  const allowMockLogin = isLocalMockAuthAllowed(host);

  return <TeamLoginClient errorCode={sp.error} allowMockLogin={allowMockLogin} />;
}
