import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { BASE, localToolsAllowed } from '@/lib/crm2/env';
import { teamToken } from '@/lib/crm2/session';
import LoginClient from '@/components/crm2/LoginClient';

export const dynamic = 'force-dynamic';

export default async function Crm2LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await teamToken()) {
    redirect(BASE);
  }
  const h = await headers();
  const host = h.get('host');
  const sp = await searchParams;
  return <LoginClient showLocal={localToolsAllowed(host)} errorCode={sp.error} />;
}
