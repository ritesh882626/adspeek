import type { Metadata } from 'next';
import { JetBrains_Mono } from 'next/font/google';
import { notFound } from 'next/navigation';
import { isCrmEnabled } from '@/lib/crm/env';

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'adspeek — Proposal & Quote',
  robots: { index: false, follow: false },
};

export default function QuoteLinkLayout({ children }: { children: React.ReactNode }) {
  if (!isCrmEnabled()) {
    notFound();
  }
  return (
    <div className={`${jetbrainsMono.variable} min-h-screen bg-crm-page text-crm-ink font-sans antialiased`}>
      {children}
    </div>
  );
}
