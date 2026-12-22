# Prompt 11 — SEO, schema, sitemap, performance

1. `lib/seo.ts`: one `buildMetadata()` used by every route (title ≤ 60 chars, description ≤ 155, canonical, OG, Twitter). Titles: "<Page> | adspeek".
2. JSON-LD: Organization + WebSite on home; Service on service pages; ProfessionalService per city (address only for Gurugram); Article on posts; FAQPage wherever an FAQ renders; BreadcrumbList on inner pages.
3. `app/sitemap.ts`: all static routes, every city, every published post and case study, with `lastModified` from content.
4. `app/robots.ts`: allow all except `/dev`, `/quote/team`, `/api`, `/start/legacy`.
5. Redirects in `next.config.ts` for any v3 URL that no longer exists (list them by diffing `app/` routes before/after).
6. Images: `next/image` everywhere, AVIF/WebP, explicit sizes, hero cut-out `priority`. Fonts `display: swap`, preload Anton.
7. Budgets: LCP < 2.5 s on 4G mobile, CLS < 0.05, INP < 200 ms, JS < 200 KB gzipped on content pages. Run Lighthouse mobile on home, a service page, a city page and a post; fix until all four score 90+ on Performance, 100 on SEO and Accessibility ≥ 95.
8. `npm run seo:check` must pass.
