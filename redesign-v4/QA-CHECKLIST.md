# QA Checklist — adspeek.in v4

Branch: `feat/v4-redesign`

## Build & Automated Checks
- [x] `npm run seo:check` passed (0 errors, 0 warnings)
- [x] `npm run typecheck` passed (0 errors)
- [x] `npm run build` passed (94/94 static/SSG pages compiled cleanly)

## Responsive & Assets (Playwright Verified)
Tested across `365, 390, 768, 1024, 1440` px on `/`, `/services/`, `/shopify-development/`, `/work/`, `/about/`, `/locations/`, `/shopify-development/mumbai/`, `/guides/`, `/guides/shopify-store-launch-checklist/`, `/start/`, `/contact/`, `/quote/`:
- [x] Zero horizontal overflow (`scrollWidth <= innerWidth`) across all 12 routes × 5 widths
- [x] Zero broken `<img>` elements (`naturalWidth === 0` count = 0)
- [x] Every route renders a semantic `<h1>`
- [x] `/quote/` and `/quote/team/` preserved untouched

## Interactive & Form Behaviour
- [x] Header: desktop mega-menu, sticky scroll background, hide on scroll-down / show on scroll-up, mobile full-screen sheet with Esc & body scroll lock
- [x] Footer: 4 columns, newsletter `/api/subscribe` form, giant outlined `ADSPEEK` with per-letter motion
- [x] Services panels on `/`: 4 desktop hover/focus expanding panels; stacked open cards on mobile
- [x] Work `/work`: filter chips with `?service=` URL sync + GSAP Flip animation
- [x] Locations `/locations`: live search filtering India & International boards + split-flap row motion
- [x] Blog `/guides` & `/guides/[slug]`: category filters, load more, reading progress bar, sticky TOC with IntersectionObserver, share buttons, dynamic `opengraph-image`, RSS at `/guides/rss.xml`
- [x] `/start` & `/contact`: RHF + Zod validation, `+91` / international phone normalisation, honeypot, elapsed time bot guard, rate limiting, Apps Script forwarding via `LEAD_WEBHOOK_URL` + `LEAD_WEBHOOK_TOKEN`
