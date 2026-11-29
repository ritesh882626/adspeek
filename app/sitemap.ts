import type { MetadataRoute } from 'next';
import { getAllGuides } from '@/lib/guides';
import { CITY_ORDER } from '@/data/cities';
import {
  getServices,
  getMigrationPages,
  getLocations,
  getCountries,
  getQuestions,
} from '@/lib/content';

const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.adspeek.in').replace(/\/+$/, '');

export default function sitemap(): MetadataRoute.Sitemap {
  const currentDate = new Date();

  const corePages = [
    '',
    '/shopify-development',
    '/applications',
    '/automation',
    '/performance-marketing',
    '/work',
    '/about',
    '/contact',
    '/quote',
    '/guides',
    '/services',
    '/locations',
    '/questions',
    '/privacy-policy',
    '/terms',
  ];

  const coreRoutes: MetadataRoute.Sitemap = corePages.map((path) => ({
    url: path === '' ? `${baseUrl}/` : `${baseUrl}${path}/`,
    lastModified: currentDate,
    changeFrequency: path === '' ? 'weekly' : 'monthly',
    priority: path === '' ? 1.0 : path === '/shopify-development' ? 0.9 : 0.8,
  }));

  // Guides
  const guides = getAllGuides();
  const guideRoutes: MetadataRoute.Sitemap = guides.map((guide) => ({
    url: `${baseUrl}/guides/${guide.slug}/`,
    lastModified: new Date(guide.updated || guide.date),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  // City landing pages
  const cityRoutes: MetadataRoute.Sitemap = CITY_ORDER.map((slug) => ({
    url: `${baseUrl}/shopify-development/${slug}/`,
    lastModified: currentDate,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  // Services & Migration child pages
  const services = getServices();
  const serviceRoutes: MetadataRoute.Sitemap = services.map((s) => ({
    url: `${baseUrl}/services/${s.slug}/`,
    lastModified: currentDate,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const migrationPages = getMigrationPages();
  const migrationRoutes: MetadataRoute.Sitemap = migrationPages.map((m) => ({
    url: `${baseUrl}/services/shopify-migration/${m.platform}/`,
    lastModified: currentDate,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  // Locations: Countries & Places
  const countries = getCountries();
  const countryRoutes: MetadataRoute.Sitemap = countries.map((c) => ({
    url: `${baseUrl}/locations/${c.slug}/`,
    lastModified: currentDate,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const allLocations = getLocations();
  const placeLocations = allLocations.filter((l) => l.type === 'state' || l.type === 'city');
  const placeRoutes: MetadataRoute.Sitemap = placeLocations.map((p) => ({
    url: `${baseUrl}/locations/${p.parentCountry}/${p.slug}/`,
    lastModified: currentDate,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  // Questions
  const questions = getQuestions();
  const questionRoutes: MetadataRoute.Sitemap = questions.map((q) => ({
    url: `${baseUrl}/questions/${q.slug}/`,
    lastModified: currentDate,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [
    ...coreRoutes,
    ...guideRoutes,
    ...cityRoutes,
    ...serviceRoutes,
    ...migrationRoutes,
    ...countryRoutes,
    ...placeRoutes,
    ...questionRoutes,
  ];
}
