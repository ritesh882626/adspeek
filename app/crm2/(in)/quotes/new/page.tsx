import { runRead } from '@/lib/crm2/reads';
import { asTeam, teamToken } from '@/lib/crm2/session';
import { NoAccess } from '@/components/crm2/NoAccess';
import QuoteNewClient from '@/components/crm2/quotes/QuoteNewClient';

export const dynamic = 'force-dynamic';

export default async function QuoteNewPage({
  searchParams,
}: {
  searchParams: Promise<{ person?: string; client?: string; id?: string }>;
}) {
  const sp = await searchParams;
  const token = await teamToken();
  try {
    const { form, existing } = await asTeam(token, async (q, me) => ({
      form: await runRead(q, me, 'quotes.form', {
        ...(sp.person ? { person: sp.person } : {}),
        ...(sp.client ? { client: sp.client } : {}),
      }),
      existing: sp.id ? await runRead(q, me, 'quotes.one', { id: sp.id }) : null,
    }));
    return <QuoteNewClient initialForm={form} existingQuote={existing} />;
  } catch (e: any) {
    if (e?.code === 'NOT_ALLOWED') return <NoAccess />;
    throw e;
  }
}
