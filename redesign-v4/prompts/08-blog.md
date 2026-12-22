# Prompt 08 — Blog `/guides` + article `/guides/[slug]`

Designs: `11-blog`, `12-blog-article`. Markup: `SiteBlog.dc.html`, `SiteArticle.dc.html`. Clicks: `INTERACTIONS.md §9, §10`.

1. Copy the 10 new posts from `redesign-v4/content/guides/*.mdx` into `content/guides/` (same frontmatter as the existing 7). Keep the existing 7. Images: use the `cover` frontmatter path; until real covers exist, map categories to the v4 photos in `public/v4/`.
2. `/guides` (nav label "Blog"): blue hero with newsletter card; featured post (frontmatter `featured: true`, newest first); category chips with URL sync; 3-column grid; Load more (6 at a time); CtaBand.
3. `/guides/[slug]`: blue title band (breadcrumb, H1, byline "By the adspeek team", date, read time) → cover image overlapping the band → 3-column body: sticky TOC (from h2s, active highlight), article (MDX with styled h2, lists, blockquote as lime panel, tables), sticky share column → inline CTA box after the 2nd h2 (links to `/start?service=<frontmatter.service>`) → "Keep reading" 3 related posts (same category first) → CtaBand. Reading progress bar.
4. Schema: `Article` + FAQPage (from frontmatter `faq`) + BreadcrumbList. OG image: generate with `next/og` using the post title on blue with the spark.
5. RSS at `/guides/rss.xml`.
