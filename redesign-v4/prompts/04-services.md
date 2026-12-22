# Prompt 04 — Services overview `/services` + 4 service pages

Designs: `02-services`, `03-service-shopify`, `04-service-apps`, `05-service-marketing`, `06-service-automation` (desktop + mobile). Markup: `SiteServices.dc.html`, `SiteShopify.dc.html`, `SiteApps.dc.html`, `SiteMarketing.dc.html`, `SiteAutomation.dc.html`. Clicks: `INTERACTIONS.md §3, §4`.

1. Move all service copy into `content/v4/services.ts` (one object per service: key, route, name, short, h1 (with highlighted word), sub, heroImages[3], who[3], gets[8], steps[4], faqs[4], relatedKeys). Copy word for word from the sources.
2. `/services`: blue hero with PhotoCollage; "Pick what you need." list of 4 service rows (outlined number, icon + title, text, 5 chips, photo with arrow) → service pages; "One team for the whole funnel." with 4 tiles; Safeguards; ToolsStrip; CtaBand.
3. One template `components/v4/service/ServicePage.tsx` used by `/shopify-development`, `/applications`, `/performance-marketing`, `/automation`:
   hero (breadcrumb, eyebrow, H1, sub, Start → `/start?service=<key>`, See our work → `/work?service=<key>`, PhotoCollage) → Who it's for (3 columns) → What you get (8 cards, varied icons as in the source) → How it works (blue, 4 staircase cards) → Safeguards ("Hard to fail, by design.") → FAQ → Other services (3 dark cards) → CtaBand.
4. Replace the old v3 content of those four routes; keep their URLs. If the old pages hold a quote builder, link it from nowhere public (see ROUTES.md).
5. Schema: `Service` JSON-LD per page (provider = Organization, areaServed = India + listed countries), FAQPage, BreadcrumbList.
