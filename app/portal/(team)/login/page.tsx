import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { BASE, localToolsAllowed } from '@/lib/crm2/env';
import { asTeam, teamToken } from '@/lib/crm2/session';
import LoginClient from '@/components/crm2/LoginClient';

export const dynamic = 'force-dynamic';

export default async function Crm2LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  // An old or ended login must stay here, or this page and the CRM would send each other back forever.
  const token = await teamToken();
  if (token && (await asTeam(token, async () => true).catch(() => false))) {
    redirect(`${BASE}/`);
  }
  const h = await headers();
  const host = h.get('host');
  const sp = await searchParams;
  return <LoginClient showLocal={localToolsAllowed(host)} errorCode={sp.error} next={sp.next} />;
}
