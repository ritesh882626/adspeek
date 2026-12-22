import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export interface GuideFaq {
  q: string;
  a: string;
}

export interface GuideFrontmatter {
  title: string;
  slug: string;
  description: string;
  category: string;
  service: string;
  featured: boolean;
  readMinutes: number | string;
  date: string;
  updated: string;
  author: string;
  authorRole: string;
  primaryKeyword?: string;
  secondaryKeywords?: string[];
  faq?: GuideFaq[];
  cover: string;
}

export interface GuideArticle {
  frontmatter: GuideFrontmatter;
  content: string;
}

const GUIDES_DIR = path.join(process.cwd(), 'content', 'guides');

export function getCategoryCover(category: string): string {
  const c = category.toLowerCase();
  if (c.includes('app')) return '/v4/app-hand.jpg';
  if (c.includes('ad') || c.includes('market') || c.includes('creative')) return '/v4/shoot-tees.jpg';
  if (c.includes('track') || c.includes('auto')) return '/v4/studio-flatlay.jpg';
  if (c.includes('shopify') || c.includes('store') || c.includes('ecom')) return '/v4/sofa-laptops.jpg';
  return '/v4/laptop-chair.jpg';
}

export function inferServiceFromCategory(category: string, explicit?: string): string {
  if (explicit) return explicit;
  const c = category.toLowerCase();
  if (c.includes('app')) return 'apps';
  if (c.includes('ad') || c.includes('market')) return 'marketing';
  if (c.includes('track') || c.includes('auto')) return 'automation';
  return 'shopify';
}

function resolveCover(cover: unknown, slug: string, category: string): string {
  if (typeof cover === 'string' && cover.startsWith('/')) {
    const diskPath = path.join(process.cwd(), 'public', cover.replace(/^\//, ''));
    if (fs.existsSync(diskPath)) return cover;
  }
  const slugJpg = `/images/guides/${slug}.jpg`;
  if (fs.existsSync(path.join(process.cwd(), 'public', 'images', 'guides', `${slug}.jpg`))) {
    return slugJpg;
  }
  return getCategoryCover(category);
}

export function extractHeadings(mdxContent: string): { id: string; text: string }[] {
  const lines = mdxContent.split('\n');
  const seen: Record<string, number> = {};
  const headings: { id: string; text: string }[] = [];

  for (const line of lines) {
    const m = /^##\s+(.+)$/.exec(line.trim());
    if (!m) continue;
    const text = m[1].replace(/[*_`[\]]/g, '').trim();
    const base = text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');
    const count = seen[base] || 0;
    seen[base] = count + 1;
    const id = count === 0 ? base : `${base}-${count}`;
    headings.push({ id, text });
  }
  return headings;
}

export function getAllGuides(): GuideFrontmatter[] {
  if (!fs.existsSync(GUIDES_DIR)) {
    return [];
  }
  const files = fs.readdirSync(GUIDES_DIR).filter((f) => f.endsWith('.mdx'));
  const guides: GuideFrontmatter[] = [];

  for (const file of files) {
    const filePath = path.join(GUIDES_DIR, file);
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const { data } = matter(fileContent);
    const slug = data.slug || file.replace(/\.mdx$/, '');
    const category = data.category || 'Shopify';

    guides.push({
      title: data.title || '',
      slug,
      description: data.description || '',
      category,
      service: inferServiceFromCategory(category, data.service),
      featured: !!data.featured,
      readMinutes: data.readMinutes || 5,
      date: data.date || '',
      updated: data.updated || data.date || '',
      author: data.author || 'adspeek team',
      authorRole: data.authorRole || 'adspeek Studio',
      primaryKeyword: data.primaryKeyword,
      secondaryKeywords: data.secondaryKeywords,
      faq: data.faq || [],
      cover: resolveCover(data.cover, slug, category),
    });
  }

  guides.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return guides;
}

export function getGuide(slug: string): GuideArticle | null {
  const filePath = path.join(GUIDES_DIR, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  const fileContent = fs.readFileSync(filePath, 'utf-8');
  const { data, content } = matter(fileContent);
  const category = data.category || 'Shopify';

  return {
    frontmatter: {
      title: data.title || '',
      slug: data.slug || slug,
      description: data.description || '',
      category,
      service: inferServiceFromCategory(category, data.service),
      featured: !!data.featured,
      readMinutes: data.readMinutes || 5,
      date: data.date || '',
      updated: data.updated || data.date || '',
      author: data.author || 'adspeek team',
      authorRole: data.authorRole || 'adspeek Studio',
      primaryKeyword: data.primaryKeyword,
      secondaryKeywords: data.secondaryKeywords,
      faq: data.faq || [],
      cover: resolveCover(data.cover, slug, category),
    },
    content,
  };
}

export function getRelatedGuides(slug: string, n = 3): GuideFrontmatter[] {
  const all = getAllGuides().filter((g) => g.slug !== slug);
  const current = getAllGuides().find((g) => g.slug === slug);
  const category = current?.category;

  const sameCategory = all.filter((g) => g.category === category);
  const otherCategory = all.filter((g) => g.category !== category);

  return [...sameCategory, ...otherCategory].slice(0, n);
}
