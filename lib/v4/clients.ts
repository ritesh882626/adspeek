import rawClients from '@/content/clients.json';

export type NdaClient = {
  slug: string;
  name: string;
  category: string | null;
  service: string | null;
  image: string | null;
};

export function cleanClientTag(val?: string | null): string | null {
  if (!val) return null;
  const trimmed = val.trim();
  if (!trimmed || /^\[.*\]$/.test(trimmed)) return null;
  return trimmed;
}

export const CLIENTS: NdaClient[] = rawClients.map((c) => ({
  slug: c.slug,
  name: c.name,
  category: cleanClientTag(c.category),
  service: cleanClientTag(c.service),
  image: c.image,
}));

export const SELECTED_WORK_FALLBACK_IMAGES = [
  '/v4/icepop.jpg',
  '/v4/wall-lime.jpg',
  '/v4/sofa-laptops.jpg',
  '/v4/billboard-green.jpg',
  '/v4/shoot-tees.jpg',
  '/v4/sticker-sky.jpg',
];

export function serviceTagToKey(service: string | null): string {
  if (!service) return 'other';
  const s = service.toLowerCase();
  if (s.includes('shopify') || s.includes('store')) return 'shopify';
  if (s.includes('app')) return 'apps';
  if (s.includes('market') || s.includes('ad')) return 'marketing';
  if (s.includes('auto') || s.includes('track')) return 'automation';
  return 'other';
}
