# Prompt 05 — Our work `/work` + case study template

Design: `07-work`. Markup: `SiteWork.dc.html`. Clicks: `INTERACTIONS.md §5`.

1. `content/case-studies.json`: replace with the v4 shape `[{slug, client, service, serviceKey, what, image, featured, year, brief, built[], howItRan[], next, gallery[], published}]`. Seed 10 placeholder entries matching the design (client "[Client brand N]", images from `public/v4/`), all `published:false` except as placeholders on the grid. Real projects come later from `adspeek-portfolio/data/portfolio.json` (do not import yet — Ritesh will confirm which ones).
2. `/work`: blue hero + collage; filter chips with URL sync and FLIP animation; 3-column grid where items 1 and 6 span 2 columns; note line; "The full story, not just a screenshot" dark section; CtaBand "Want your project here?".
3. `/work/[slug]`: use the blog article layout (hero, cover image, body sections: The brief / What we built / How it ran / What's next, gallery, CTA). Only build pages for `published:true` items; others 404. `generateStaticParams` from the JSON.
