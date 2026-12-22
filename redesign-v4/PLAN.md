# adspeek.in v4 Redesign — Build Plan

Branch: `feat/v4-redesign` (branched from `feat/v3-rebuild`)

## 1. Pages & Routes
- `/` — Home (`SiteHome.dc.html` / `MobileHomeV4.dc.html`)
- `/services` — Services overview (`SiteServices.dc.html`)
- `/shopify-development` — Shopify stores (`SiteShopify.dc.html`)
- `/applications` — App development (`SiteApps.dc.html`)
- `/performance-marketing` — Performance marketing (`SiteMarketing.dc.html`)
- `/automation` — Automation & tracking (`SiteAutomation.dc.html`)
- `/work` & `/work/[slug]` — Our work + case study template (`SiteWork.dc.html` + article layout)
- `/about` — About (`SiteAbout.dc.html`)
- `/locations` — Locations departures board (`SiteLocations.dc.html`)
- `/shopify-development/[city]` — City template (`SiteCity.dc.html`, merged 5 existing + 21 new cities from `cities-v4.ts`)
- `/guides` & `/guides/[slug]` — Blog list + article (`SiteBlog.dc.html` + `SiteArticle.dc.html`, 7 existing + 10+ new MDX guides)
- `/start` — Start a project 3-tap form (`SiteStart.dc.html` → `/api/lead`)
- `/contact` — Contact page (`SiteContact.dc.html` → `/api/contact`)
- `/dev/v4` — v4 foundation style guide
- Restyled with v4 tokens: `/privacy-policy`, `/terms`, `app/not-found.tsx`
- Preserved untouched: `/quote`, `/quote/team`, `/api/quote/*`, `/api/inquiry`

## 2. Core Components & Architecture
- **Tokens & Typography:** `--v4-*` CSS variables in `app/tokens.css`, `colors.v4.*` in `tailwind.config.ts`, `Anton`, `Inter Tight`, `Inter` via `next/font/google`.
- **Icons (`components/icons/`):** Exact SVG ports (`Spark`, `ArrowDiag`, `ServiceIcon`, `ToolIcon`, `SafeIcon`, `Star`).
- **UI Kit (`components/v4/ui/`):** `Button`, `Label`, `SectionHead`, `Container`, `Section`, `Highlight`, `Chip`, `Breadcrumb`, `Faq`, `ChatMock`, `ToolsStrip`, `Safeguards`, `CtaBand`, `PhotoCollage`, `FloatingWhatsApp`.
- **Layout (`components/v4/layout/`):** `Header` (light/blue variants, desktop mega-menu, sticky scroll behaviour, mobile full-screen sheet), `Footer` (4 columns, newsletter form → `/api/subscribe`, giant outlined `ADSPEEK` letter-rise), `SiteShellV4`.
- **Forms & API (`lib/v4/forward.ts`, `lib/v4/track.ts`):** `/api/lead`, `/api/contact`, `/api/subscribe` with Zod validation, honeypot, elapsed time check, rate limiting (5/min/IP), and Apps Script forwarding (`LEAD_WEBHOOK_URL` + `LEAD_WEBHOOK_TOKEN`).
- **Motion (`components/v4/motion/`):** Scrubbed, reversible GSAP + ScrollTrigger animations under `useGSAP` + `gsap.matchMedia()`, Lenis on desktop (disabled on `/start`, `/contact`, `/quote`), full `prefers-reduced-motion` support.

## 3. Execution Order (Prompts 01–12)
1. `01-foundation.md` — Tokens, fonts, icons, UI kit, Header, Footer, SiteShellV4, `/dev/v4`
2. `02-forms-and-sheet.md` — `lib/v4/forward.ts`, `lib/v4/track.ts`, `/api/lead`, `/api/contact`, `/api/subscribe`
3. `03-home.md` — Home page `/`
4. `04-services.md` — `/services` + 4 service pages
5. `05-work.md` — `/work` + `/work/[slug]`
6. `06-about.md` — `/about`
7. `07-locations.md` — `/locations` + merged `data/cities.ts` + `/shopify-development/[city]`
8. `08-blog.md` — `/guides` + `/guides/[slug]` + copy new MDX posts
9. `09-start-and-contact.md` — `/start` + `/contact`
10. `10-motion.md` — Scrubbed GSAP motion & micro-interactions across all pages
11. `11-seo.md` — Metadata, JSON-LD schemas, sitemaps, robots, redirects, performance
12. `12-qa-deploy.md` — Playwright 365/390/768/1024/1440 checks, `PLACEHOLDERS.md`, `HANDOVER.md`, preview deploy

## 4. Risks & Mitigations
- **Coexistence with `/quote`:** Keep existing v3 CSS tokens and `SiteShell` logic scoped so `/quote` and `/quote/team` remain visually and functionally intact.
- **Google Sheet Env Vars:** `LEAD_WEBHOOK_URL` and `LEAD_WEBHOOK_TOKEN` may not be set locally; routes will log and return `{ ok: true }` in dev mode while enforcing strict validation/forwarding when configured.
- **Placeholder Photos:** Photos of other brands (`icepop.jpg`, `billboard-green.jpg`, `poster-mirror.jpg`, `sticker-sky.jpg`) are strictly flagged in `PLACEHOLDERS.md`.
- **No Prices / No Invented Stats:** Zero pricing or fabricated metrics; all `[bracket]` placeholders live in `content/site.ts`.
