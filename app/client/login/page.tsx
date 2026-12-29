import { headers } from 'next/headers';
import { ClientLoginClient } from '@/components/client/ClientLoginClient';
import { isLocalMockAuthAllowed } from '@/lib/crm/env';

export const dynamic = 'force-dynamic';

export default async function ClientLoginPage() {
  const hdrs = await headers();
  const allowMockHint = isLocalMockAuthAllowed(hdrs.get('host'));
  return <ClientLoginClient allowMockHint={allowMockHint} />;
}
