import type { MetadataRoute } from 'next';
import { getAllGuides } from '@/lib/guides';
import { CITY_ORDER } from '@/data/cities';
import caseStudies from '@/content/case-studies.json';

const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.adspeek.in').replace(/\/+$/, '');

export default function sitemap(): MetadataRoute.Sitemap {
  const currentDate = new Date();

  const corePages = [
    '',
    '/services',
    '/shopify-development',
    '/applications',
    '/performance-marketing',
    '/automation',
    '/work',
    '/about',
    '/locations',
    '/guides',
    '/start',
    '/contact',
    '/privacy-policy',
    '/terms',
  ];

  const coreRoutes: MetadataRoute.Sitemap = corePages.map((p) => ({
    url: p === '' ? `${baseUrl}/` : `${baseUrl}${p}/`,
    lastModified: currentDate,
    changeFrequency: p === '' ? 'weekly' : 'monthly',
    priority: p === '' ? 1.0 : p === '/services' || p === '/shopify-development' ? 0.9 : 0.8,
  }));

  const guides = getAllGuides();
  const guideRoutes: MetadataRoute.Sitemap = guides.map((g) => ({
    url: `${baseUrl}/guides/${g.slug}/`,
    lastModified: new Date(g.updated || g.date || currentDate),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const cityRoutes: MetadataRoute.Sitemap = CITY_ORDER.map((slug) => ({
    url: `${baseUrl}/shopify-development/${slug}/`,
    lastModified: currentDate,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const workRoutes: MetadataRoute.Sitemap = caseStudies
    .filter((c) => c.published)
    .map((c) => ({
      url: `${baseUrl}/work/${c.slug}/`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.7,
    }));

  return [...coreRoutes, ...cityRoutes, ...guideRoutes, ...workRoutes];
}
