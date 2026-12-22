import { getAllGuides } from '@/lib/guides';
import { SITE_CONFIG } from '@/content/site';

export const dynamic = 'force-static';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const guides = getAllGuides();
  const baseUrl = SITE_CONFIG.domain;

  const itemsXml = guides
    .map(
      (g) => `
    <item>
      <title>${escapeXml(g.title)}</title>
      <link>${baseUrl}/guides/${g.slug}</link>
      <guid>${baseUrl}/guides/${g.slug}</guid>
      <description>${escapeXml(g.description)}</description>
      <pubDate>${new Date(g.date || Date.now()).toUTCString()}</pubDate>
      <category>${escapeXml(g.category)}</category>
    </item>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>adspeek — Growth Guides</title>
    <link>${baseUrl}/guides</link>
    <description>${escapeXml(SITE_CONFIG.tagline)}</description>
    <language>en-in</language>
    ${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
