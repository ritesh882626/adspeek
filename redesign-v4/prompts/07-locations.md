# Prompt 07 — Locations `/locations` + city pages

Designs: `09-locations`, `10-city-template`. Markup: `SiteLocations.dc.html`, `SiteCity.dc.html`. Clicks: `INTERACTIONS.md §7, §8`. Content: `redesign-v4/content/cities/cities-v4.ts` (new cities, ready to merge) + existing `data/cities.ts` (Gurugram, Delhi, Noida, Mumbai, Bangalore).

1. Merge: add the cities from `cities-v4.ts` into `data/cities.ts` (same `City` type — the file already matches it; it adds `region`, `country` and `code` fields, add them to the type as optional). Do not change the 5 existing cities' text.
2. `/locations`: blue hero with "Now serving" departures card; search box filtering both boards; dark "Cities across India." departures board (code, city, region, service tags, arrow) and "And abroad." board — rows come from `CITIES` grouped by `country`; split-flap row motion; "Distance doesn't slow us down." + ChatMock; CtaBand.
3. City template at `/shopify-development/[city]` (existing route) rebuilt in the v4 design: hero (breadcrumb Home / Locations / City, H1 from `h1Lead` + lime `h1Highlight`, `heroText`, collage) → "What we do for <City> brands." 4 service cards → `whyLocal` cards → `marketText` paragraphs under `marketHeading` → `areas` chips → Safeguards ("Same process, wherever you are.") → city FAQ → nearby city chips (only existing slugs) → CtaBand "Got a brand in <City>?".
4. SEO per city: `seoTitle`, `metaDescription`, canonical, `LocalBusiness`-style `ProfessionalService` JSON-LD with `areaServed` = the city (only Gurugram gets an address), FAQPage, BreadcrumbList. Never render `sources`.
5. `generateStaticParams` for every city; add all to the sitemap.
