import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isOn } from '@/lib/crm2/env';
import './crm2.css';

export const metadata: Metadata = {
  title: 'adspeek CRM',
  robots: { index: false, follow: false },
};

export default function Crm2RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isOn()) notFound();
  return <div className="c2">{children}</div>;
}
