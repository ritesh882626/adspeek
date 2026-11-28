import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { ContactClient } from '@/components/contact/v2/ContactClient';

export const metadata: Metadata = {
  title: "Contact — Let's talk | adspeek",
  description:
    'Tell us about your store or idea. The more you share, the more useful our first reply will be. Sector 22, Gurugram.',
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title: "Contact — Let's talk | adspeek",
    description:
      'Tell us about your store or idea. The more you share, the more useful our first reply will be. Sector 22, Gurugram.',
    url: '/contact',
    type: 'website',
  },
};

export default function ContactPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-paper" />}>
      <ContactClient />
    </Suspense>
  );
}
