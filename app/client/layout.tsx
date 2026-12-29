import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isCrmEnabled } from '@/lib/crm/env';

export const metadata: Metadata = {
  title: 'adspeek — Client Portal',
  robots: { index: false, follow: false },
};

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  if (!isCrmEnabled()) {
    notFound();
  }
  return (
    <div className="min-h-screen bg-crm-page text-crm-ink font-sans antialiased">
      {children}
    </div>
  );
}
