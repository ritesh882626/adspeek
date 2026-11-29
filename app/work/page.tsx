import type { Metadata } from 'next';
import { WorkClient } from '@/components/work/v2/WorkClient';

export const metadata: Metadata = {
  title: "Work — Shopify Stores & Applications | adspeek",
  description:
    "Shopify stores and applications we've designed and built. Tap a project to see it live.",
  alternates: {
    canonical: 'https://www.adspeek.in/work/',
  },
  openGraph: {
    title: "Work — Shopify Stores & Applications | adspeek",
    description:
      "Shopify stores and applications we've designed and built. Tap a project to see it live.",
    url: 'https://www.adspeek.in/work/',
    type: 'website',
  },
};

export default function WorkPage() {
  return <WorkClient />;
}
