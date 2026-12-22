---
description: Full pre-release QA for performance, SEO, accessibility and responsiveness
---

1. `pnpm build` must pass with no TypeScript or ESLint errors.
2. Run Lighthouse (mobile) on Home, one service, one guide, one city and one tool page. Every category ≥ 90; report LCP, CLS and INP.
3. Crawl the site locally (for example with `npx linkinator`) and fix every broken link.
4. For each page type, view source and confirm the full text, canonical, title, description and JSON-LD are present without JS.
5. Check `robots.txt`, `sitemap.xml`, the redirects, and that `/tools/*?id=` pages are `noindex`.
6. Browser pass at 365, 390, 768, 1024, 1440 and 1920 px, plus 844×390 landscape: no horizontal scroll; every mobile section fits about one screen.
7. Reduced motion on: no loops or parallax; everything still visible.
8. Keyboard-only pass through the nav, work ring, tabs, the Before/After switch, FAQ, form and mobile menu.
9. Submit the form in all three outcomes (success, validation error, network error) and confirm the `dataLayer` events.
10. Write `QA-REPORT.md` with the results and screenshots.
