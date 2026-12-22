import type { Metadata } from 'next';
import { SERVICES_V4 } from '@/content/v4/services';
import { ServicePage } from '@/components/v4/service/ServicePage';

const s = SERVICES_V4.marketing;

export const metadata: Metadata = {
  title: s.seoTitle,
  description: s.seoDescription,
  alternates: { canonical: `https://www.adspeek.in${s.route}` },
};

export default function PerformanceMarketingPage() {
  return <ServicePage service={s} />;
}
