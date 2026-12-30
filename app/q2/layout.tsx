import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isOn } from '@/lib/crm2/env';
import '../crm2/crm2.css';

export const metadata: Metadata = {
  title: 'adspeek Quote',
  robots: { index: false, follow: false },
};

export default function Q2Layout({ children }: { children: React.ReactNode }) {
  if (!isOn()) notFound();
  return (
    <div className="c2" style={{ background: '#FFFFFF', minHeight: '100vh' }}>
      {children}
    </div>
  );
}
