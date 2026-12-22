import { ImageResponse } from 'next/og';
import { getGuide } from '@/lib/guides';

export const runtime = 'nodejs';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function GuideOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getGuide(slug);
  const title = article?.frontmatter.title || 'adspeek Growth Guides';
  const category = article?.frontmatter.category || 'Insights';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: '#2540FF',
          color: '#FFFFFF',
          padding: '64px 72px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <svg width="36" height="36" viewBox="0 0 40 40">
            <path
              d="M20 2 C 21.5 13, 27 18.5, 38 20 C 27 21.5, 22 26, 20.6 34 L 17 38 C 17.5 30, 13 22, 2 20 C 13 18.5, 18.5 13, 20 2 Z"
              fill="#D7FF3A"
            />
          </svg>
          <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: '-0.03em' }}>
            adspeek
          </span>
          <span
            style={{
              marginLeft: 'auto',
              background: '#D7FF3A',
              color: '#0E0F13',
              padding: '8px 20px',
              borderRadius: 999,
              fontSize: 20,
              fontWeight: 800,
              textTransform: 'uppercase',
            }}
          >
            {category}
          </span>
        </div>

        <div
          style={{
            fontSize: 64,
            fontWeight: 800,
            lineHeight: 1.05,
            maxWidth: 1020,
          }}
        >
          {title}
        </div>

        <div style={{ fontSize: 22, opacity: 0.85 }}>
          adspeek.in · Shopify, Apps, Ads &amp; Tracking
        </div>
      </div>
    ),
    { ...size }
  );
}
