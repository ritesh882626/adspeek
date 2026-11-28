import { z } from 'zod';
import appsData from '@/data/apps.json';

export const AppSchema = z.object({
  id: z.string(),
  name: z.string(),
  client: z.string(),
  url: z.string(),
  category: z.string(),
  tags: z.array(z.string()),
  role: z.string(),
  image: z.string(),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
});

export type AppItem = z.infer<typeof AppSchema>;

export function getApps(): AppItem[] {
  try {
    const raw = (appsData as { apps: unknown[] }).apps || [];
    return z.array(AppSchema).parse(raw).filter((app) => app.published);
  } catch (err) {
    console.error('[apps] Failed to parse apps.json:', err);
    return [];
  }
}

export function getFeaturedApps(): AppItem[] {
  return getApps().filter((app) => app.featured);
}
