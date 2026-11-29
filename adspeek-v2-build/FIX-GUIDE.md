# adspeek.in — Site Audit & Fix Guide (29 Nov 2026)

Live check of www.adspeek.in at 1440px and 375px plus a read of the `adspeek-build-system` code. Real values for every placeholder are in `PLACEHOLDERS.xlsx` (same folder). Issue IDs below are referenced by the fix prompt.

Already working (do not break): header hide/show, no content stuck invisible, no horizontal scroll, mobile menu, reduced-motion handling, Shopify brief builder → /contact pre-fill, Meta Pixel, all 45 internal links return 200.

## Buttons and links

| # | Problem | Where | Cause | Fix | Priority |
| --- | --- | --- | --- | --- | --- |
| B1 | "About us" pill has no side padding (63px wide) | Home, About section | `plain` button variant sets padding 0 | Give `plain` `padding: 0 22px` in `components/ui/Button` | High |
| B2 | Brief-builder chips, contact "What do you need?" chips and contact info rows have 0px padding | /shopify-development, /contact | `px-4.5`, `py-4.5`, `gap-4.5` are not Tailwind 3 classes | Use `px-[18px]`, `py-[18px]`, `gap-[18px]` in `components/shopify/v2/ShopifyBriefBuilder.tsx` (173, 207), `components/contact/v2/ContactClient.tsx` (137–160, 190, 280), `components/contact/NextSteps.tsx` 28, `components/city/BuilderBand.tsx` 22 | High |
| B3 | All 7 Work cards link to `#` | /work | `components/work/v2/WorkClient.tsx` hard-coded placeholder cards | Build grid from `data/portfolio.json` (published + Show=Yes) and `data/apps.json`; each card opens its live URL in a new tab | High |
| B4 | The 4 home store cards (Arhan Rugs, Mi Amour, Pawnourish, Reliquary House) all go to /work | Home, Shopify section | `href="/work"` | Open each store's live URL in a new tab (or `/work#<id>`) | Medium |
| B5 | "See the store" opens /work next to a placeholder store | Home hero card | Placeholder card | Use the latest real store (PLACEHOLDERS P01–P04) | High |
| B6 | Header CTA "Get a quote" (/quote) vs every other CTA "Start a project" (/contact) | Header | Old CTA kept | Follow Decision D2 | Medium |
| B7 | Guides missing from header and mobile menu | All pages | Nav list | Add "Guides" to header nav and mobile menu | Medium |
| B8 | Arrow buttons on old pages: "View Service", "Explore WooCommerce Migration", "Explore India Hub", "Read Full Answer" | /services, /locations, /questions | Legacy components | Swap to v2 pill button, no arrows | Medium |
| B9 | Nav/footer/hero-list links 23–31px tall | Header, footer, hero service list | Tight line height | On phones `min-height: 44px` via padding | Low |
| B10 | "What we do" cards jump to same-page anchors; hero list opens service pages | Home | Mixed targets | Link both to the service pages | Low |

## Animations and motion

| # | Problem | Where | Cause | Fix | Priority |
| --- | --- | --- | --- | --- | --- |
| M1 | Hero headline visible at 7.0s (it is the LCP element) | Home hero and split-text page heroes | H1 hidden until JS splits/animates it | H1 visible in server HTML; animate transform only (masked lines), start on first frame, never `opacity:0` before hydration | High |
| M2 | Results-chart line doesn't draw (console: "length cannot be measured when vector-effect is non-scaling-stroke") | Home "Ads" section, /performance-marketing hero | DrawSVG on a path with `vector-effect="non-scaling-stroke"` | Remove `vector-effect` from the animated path + `pathLength="1"`, or tween `stroke-dashoffset` 1→0 | Medium |
| M3 | Two motion systems loaded | Site-wide | Old `components/home/useHeroMotion.ts`, `components/sections/useCtaMotion.ts`, `app/motion.css` (`data-motion`), `components/motion/ViewfinderCursor.tsx` beside `useAnimPrimitives` | Move remaining users to `data-anim`, then delete old files and CSS | Medium |
| M4 | Split lines can break wrongly after resize / late font load | All `split-lines` / `split` headings | `new SplitText()` once, no re-split | `SplitText.create(el,{type:"lines",mask:"lines",autoSplit:true,onSplit(self){return gsap.from(self.lines,{...})}})` | Medium |
| M5 | Hero store image is a 1600px file shown at 116px, lazy-loaded | Home hero "Latest launch" card | Plain `<img loading="lazy">` | `next/image` with `priority`, `sizes="132px"` | Medium |
| M6 | Confirm auto-scrolling store windows scroll and pause on hover | Home + Shopify store cards | Not verifiable in test | Check by eye after fixes | Low |

## Other faults

| # | Area | Problem | Where | Fix | Priority |
| --- | --- | --- | --- | --- | --- |
| F1 | Trust | 3 case studies with invented numbers and a made-up client quote | /work/krave-apparel, /work/aurora-skincare, /work/nova-tech (`content/case-studies.json`), in sitemap | Follow Decision D1 (recommended: delete) and remove from sitemap | Critical |
| F2 | Trust | Visible placeholders: `[Store name]`, `[App project name]`, `[000]`, `[Brand name]`, `[Ad creative]`, `[Offer line]`, `[client]`, `[X]×`, `[Client name]`, `[App name]`, "within [X] hours" | Home, /work, /applications, /about, /contact | Fill from PLACEHOLDERS.xlsx; Status "Remove element" = delete the element | Critical |
| F3 | Trust | /work shows 7 concept screenshots that aren't clients | /work | Real stores from `data/portfolio.json`; apps only when real | Critical |
| F4 | Trust | Store role sentences need confirming | `data/portfolio.json` | Use "Store roles" tab | High |
| F5 | Layout | `.wrap` sections inside `<main>` (flex column) shrink: client tiles 502px wide at 1440 (tiles 61px); "How we build" 1163px; "The problem" 1164px; "Ads." 1039px; "Creative lab" 1245px | Home, /shopify-development, /automation, /performance-marketing | Add `width: 100%` to `.wrap` in `app/globals.css` | High |
| F6 | SEO | Organization schema placeholders `[SITE URL]`, `[LOGO URL]`, `[PHONE]`, `[PIN]`, `[social links]` | `components/seo/OrganizationSchema.tsx` | Fill from PLACEHOLDERS P17–P21 | High |
| F7 | SEO | Live host is www.adspeek.in but `SITE_URL`, sitemap and legacy canonicals use adspeek.in; v2 canonicals lack the trailing slash the live URLs use | `lib/seo.ts`, `app/sitemap.ts`, v2 page metadata | `SITE_URL` per Decision D4, one trailing-slash rule, canonicals = final URL | High |
| F8 | SEO | /contact, /quote, /start send 1–3 words of HTML, no H1 | Those routes | Server-render heading + intro; keep only the form client-side | High |
| F9 | SEO | `/og-image.jpg` 404; v2 pages have no share image | Legacy + v2 pages | Add 1200×630 `public/og-image.jpg` (PLACEHOLDERS P24) and `openGraph.images` everywhere | Medium |
| F10 | SEO | Sitemap misses /services/*, /locations/*, /questions/*, /quote; includes fake case studies | `app/sitemap.ts` | Add missing routes, drop case studies | Medium |
| F11 | SEO | Titles end "| AdsPeek | AdsPeek" | Services, locations, questions, case studies, legal | `constructMetadata` appends brand only if missing | Medium |
| F12 | Consistency | "AdsPeek" vs "adspeek" | Site-wide | Decision D3 | Low |
| F13 | Consistency | Services, locations, questions, privacy, terms still old design (#0C5A48) | Those routes | Restyle with v2 tokens/components | Medium |
| F14 | Code | Unused components with placeholders: `components/contact/ContactWays.tsx`, `components/contact/BriefForm.tsx`, `components/shopify/Procedure.tsx`, `components/about/Numbers.tsx`, `components/contact/Office.tsx`; `data/team.ts` used only by unused Team section | `components/`, `data/` | Delete | Low |
