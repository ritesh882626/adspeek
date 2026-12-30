import ClientDesignClient from '@/components/crm2/clientPortal/ClientDesignClient';

export default async function ClientDesignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ClientDesignClient id={id} />;
}
