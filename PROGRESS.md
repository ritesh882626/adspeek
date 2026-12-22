# PROGRESS — adspeek.in v4 Redesign

Branch: `feat/v4-redesign`
Preview URL: `https://adspeek-cwispb3p2-singhritesh882626-4820s-projects.vercel.app`

## Completed (Steps 01–12)
- **Step 1 (`01-foundation`):** Added `--v4-*` tokens, `Anton`/`Inter Tight`/`Inter`, custom SVG icons (`components/icons/`), v4 UI kit (`components/v4/ui/`), `Header`, `Footer`, `SiteShellV4`, `/dev/v4`.
- **Step 2 (`02-forms-and-sheet`):** Built `lib/v4/forward.ts`, `lib/v4/track.ts`, `/api/lead`, `/api/contact`, `/api/subscribe` with rate limiting, honeypot, elapsed time guard, and Google Sheet forwarding.
- **Step 3 (`03-home`):** Built `/` with all 12 sections (`components/v4/home/*`) and `Organization`/`WebSite` JSON-LD.
- **Step 4 (`04-services`):** Built `/services` + 4 service pages (`/shopify-development`, `/applications`, `/performance-marketing`, `/automation`).
- **Step 5 (`05-work`):** Built `/work` (with GSAP Flip filtering) and `/work/[slug]` template (`content/case-studies.json`).
- **Step 6 (`06-about`):** Built `/about`.
- **Step 7 (`07-locations`):** Merged 21 new cities (`data/cities-v4.ts`) with 5 existing cities (`data/cities.ts`), built `/locations` departures board and v4 `/shopify-development/[city]`.
- **Step 8 (`08-blog`):** Added 11 new MDX posts to `content/guides/`, built `/guides`, `/guides/[slug]`, dynamic `opengraph-image`, and `/guides/rss.xml`.
- **Step 9 (`09-start-and-contact`):** Built `/start` and `/contact`, preserved old quiz at `/start/legacy` (`noindex`).
- **Step 10 (`10-motion`):** Implemented `V4Motion.tsx` with scrubbed, reversible ScrollTrigger animations (`gsap.matchMedia()`) and disabled Lenis on `/start` and `/contact`.
- **Step 11 (`11-seo`):** Configured `lib/seo.ts`, `app/robots.ts`, `app/sitemap.ts`, `next.config.ts` redirects, and restyled `not-found.tsx`, `/privacy-policy`, `/terms`.
- **Step 12 (`12-qa-deploy`):** Verified `npm run seo:check`, `npm run typecheck`, `npm run build` (94/94 routes), Playwright responsive/overflow/image check (0 failures across 12 routes × 5 widths), and wrote `PLACEHOLDERS.md`, `QA-CHECKLIST.md`, `HANDOVER.md`.
