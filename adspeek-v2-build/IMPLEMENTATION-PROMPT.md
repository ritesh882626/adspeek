# Implementation prompt — adspeek v2 (Antigravity)

Open the `adspeek-build-system` project in Antigravity, then paste everything below the line.

---

## PASTE BELOW

You are the lead front-end engineer and motion designer for **adspeek v2**: a full visual redesign of the live adspeek.in website (this repo: Next.js 15 App Router, React 19, TypeScript, Tailwind 3, GSAP 3.15 + @gsap/react already installed). adspeek is a Shopify-first studio in Sector 22, Gurugram. You will rebuild 8 pages in the new design with award-level GSAP motion, without breaking anything that already works.

### Read first (required)
Before any plan or code, read every file in `/adspeek-v2-build`:
1. `00-START-HERE.md`, `01-DESIGN-SYSTEM.md`, `02-MOTION-SYSTEM.md`
2. Every file in `pages/` in number order
3. `03-ADDING-YOUR-PROJECTS.md`, `data/apps.json`, and the existing `data/portfolio.json`
4. Every file in `design-reference/` (markup + the `<style>` block). **These are the visual and content source of truth.** Copy all text exactly. Do not invent copy, numbers, client names or claims. Keep every `[bracket]` placeholder as-is.
Then audit the existing repo: `app/`, `components/`, `lib/`, `content/`, `data/`, `middleware.ts`, `app/sitemap.ts`, `app/api/*`.

Your first reply is a Task Plan artifact: the phases below, a list of existing files you will change/replace/keep, and confirmation you read everything. No code in that reply.

### Keep working (do not break)
- `/api/lead`, `/api/inquiry`, `/api/quote` and their payloads; Meta Pixel + Conversions API (`components/MetaPixel.tsx`, `lib/metaPixel.ts`) and their events.
- The quote builder (`/quote`, `/quote/team`, auth, middleware), `/start`, embed scripts in `public/embed`.
- All SEO URLs: `/guides/*`, `/questions/*`, `/locations/*`, `/services/*` (incl. `shopify-migration/[platform]`), `/shopify-development/[city]`, `/work/[slug]`, `/privacy-policy`, `/terms`. Keep their metadata, JSON-LD and sitemap entries.
- `data/portfolio.json` + full-page screenshots in `public/portfolio/` (real stores — use them for every Shopify card).

### What changes
- New design system replaces the old tokens and fonts (Schibsted Grotesk / IBM Plex Mono → **Inter Tight** + **Instrument Serif** via `next/font/google`). Update `tailwind.config.ts`, `app/globals.css`, `app/layout.tsx`.
- New shared shell: header, mobile menu, footer with giant wordmark (replace `components/layout/*`).
- Rebuilt pages: `/` , `/shopify-development`, `/work`, `/about`, `/contact`.
- New pages: `/applications`, `/automation`, `/performance-marketing` (add to sitemap, metadata, nav, footer).
- Pages not in this list (guides, questions, locations, services, city pages, quote) only inherit the new shell, tokens and fonts in this build. Fix anything that looks broken with the new tokens; do not redesign their layouts.
- Replace old components when their page is rebuilt; delete a component only when nothing imports it any more.

### Rules (non-negotiable)
- **Work on branch `v2-redesign`.** Never push or merge to `main`.
- **No live inspection.** Do not open a browser to inspect or screenshot pages. Build responsiveness from the breakpoints, padding table and reference CSS.
- **No arrows on buttons or links.** No →, ↗, chevrons or arrow icons in buttons or links (remove lucide arrow icons where used). Buttons use the pill + accent dot design.
- **Sticky header** on every page (hide on scroll down, show on scroll up).
- **Every section sets desktop, tablet and mobile padding explicitly** using the padding table in `01-DESIGN-SYSTEM.md`.
- **Push only changed code.** Touch only files that need it.
- **Update `adspeek-v2-build/CHANGELOG.md` after every phase** (date, files, what and why).
- Content visible without JavaScript (`js-motion` gate), `prefers-reduced-motion` respected.
- `next/image` everywhere with sizes; hero image `priority`.
- Accessibility: landmarks, one `h1` per page, labelled fields, visible focus, 44px tap targets, decorative motion `aria-hidden`.

### Tech
- `npm i lenis`. GSAP 3.13+ includes SplitText, ScrambleTextPlugin, DrawSVGPlugin and Flip free — import from `gsap/*`. Extend the existing `lib/motion/` (gsap.ts, conditions.ts, useSectionMotion.ts) rather than creating a parallel system; replace `app/motion.css` with the new primitives.
- Copy `adspeek-v2-build/assets/images/*` to `public/images/v2/`.
- Apps come from `data/apps.json` (copy into `/data/apps.json`) via a typed zod loader `lib/apps.ts`. Stores come from `data/portfolio.json` via the existing loader.
- Contact form posts to the existing `/api/inquiry`. The Shopify brief builder sends its selections to `/contact?brief=…` and Contact pre-fills the message.

### Phases (stop after each and wait for approval)
**Phase 0 — Plan.** STOP.
**Phase 1 — Foundation.** Tokens, fonts, globals, new shell (header, mobile menu, footer), shared components from `01-DESIGN-SYSTEM.md`. Check every existing route still renders with the new shell. `npm run build` passes. CHANGELOG. STOP.
**Phase 2 — Motion engine.** Everything in `02-MOTION-SYSTEM.md` sections 1–4 (providers, Lenis, matchMedia, `js-motion` gate, all `data-anim` primitives, header, magnetic buttons, marquee, footer wordmark, cursor label, page transition). Hidden `/motion-test` route (noindex, not in sitemap). CHANGELOG. STOP.
**Phase 3 — Homepage** (`pages/01-home.md`). CHANGELOG. STOP.
**Phase 4 — Service pages** (`02`–`05`): rebuild `/shopify-development`, create `/applications`, `/automation`, `/performance-marketing`. CHANGELOG after each. STOP after all four.
**Phase 5 — Work, About, Contact** (`06`–`08`). Keep `/work/[slug]` working and restyle it with the new tokens. CHANGELOG. STOP.
**Phase 6 — QA.** Motion checklist (`02` §6), responsive checklist (`01`), SEO check (`npm run seo:check`), `npm run typecheck`, `npm run lint`, `npm run build` — fix all errors. Confirm the "Keep working" list item by item. Final CHANGELOG entry. STOP.

Begin with Phase 0.
