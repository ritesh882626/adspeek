# UPDATE-PROMPT — final update for adspeek.in (29 Nov 2026)

## Before you paste
1. Copy the folder `v2-update` into `adspeek-build-system/adspeek-v2-build/` (it is already there if Claude pushed it).
2. In the project folder: `git checkout main && git pull && git checkout -b update/v2-final`
3. Open Antigravity on `adspeek-build-system`, Artifact Review Policy = Request Review, paste everything below the line.

---

## PASTE BELOW

You are updating the live adspeek.in site (this repo: Next.js 15 App Router, React 19, TypeScript, Tailwind 3, GSAP 3.15 + @gsap/react, Lenis). Work on branch `update/v2-final`. Never push or merge to `main`.

### Read first (required)
1. `adspeek-v2-build/v2-update/UPDATE-PROMPT.md` (this file) — decisions, data and new changes.
2. `adspeek-v2-build/FIX-GUIDE.md` — audit issues B1–B10 (buttons), M1–M6 (motion), F1–F14 (other).
3. `adspeek-v2-build/v2-update/MOTION-MAP.md` — the animation for every section and element.
4. `adspeek-v2-build/v2-update/PLACEHOLDERS.xlsx` — final values (tabs: Placeholders, Store roles, Apps, Decisions). Status "Remove element" = delete that element. Never leave a `[bracket]` on the site.
5. `adspeek-v2-build/v2-update/data/portfolio.json` and `data/apps.json` — the real work.
6. `adspeek-v2-build/01-DESIGN-SYSTEM.md`, `02-MOTION-SYSTEM.md`, and `design-reference/*.html` for visuals.
Your first reply: a plan listing every item ID below and every FIX-GUIDE ID with the files you will touch. No code. STOP.

### Rules
- No live inspection. No arrows on buttons or links. Sticky header. Every section keeps explicit desktop / tablet / mobile padding.
- Push only changed code. Never invent copy, numbers, client names or results — use only this folder.
- After each phase add a CHANGELOG entry to `adspeek-v2-build/CHANGELOG.md` (date, item IDs, files).
- Keep working: `/api/lead`, `/api/inquiry`, `/api/quote`, Meta Pixel + Conversions API, quote builder (`/quote`, auth, middleware), `/start`, all SEO URLs.

### Decisions (final)
| ID | Decision |
|---|---|
| D1 | Delete the 3 case studies (Krave Apparel, Aurora Skincare, Nova Tech): remove from `content/case-studies.json`, their `/work/[slug]` pages, sitemap, and any links. `/work/[slug]` returns 404 for them. |
| D2 | Main header button stays **"Get a quote" → /quote**. Make every other main CTA consistent: primary "Get a quote" (/quote), secondary "Start a project" (/contact). |
| D3 | Brand is written **adspeek** (lowercase) in titles, copy and schema `name`. |
| D4 | One host: **https://www.adspeek.in**, one trailing-slash rule, canonicals equal the final URL. |
| D5 | Real ad results (Pawnourish): **7.6× ROAS**, **1.5× lower cost per order**, **500+ orders from ads**. Chart caption: "Pawnourish · Meta ads". |
| D6 | Replace the fake app dashboard numbers with real app screenshots (see C4). |

### Business details (final)
- Reply time everywhere: **within 12 hours**.
- Phone +91 87962 79223 (schema `+91-8796279223`), email support@adspeek.in, Sector 22, Gurugram, Haryana **122015**, India.
- Socials: https://instagram.com/adspeeek · https://www.linkedin.com/in/adspeek-marketing-agency-74a742366/ (add LinkedIn to footer and schema `sameAs`).
- Role on every project: **"End-to-end: design, development, launch and growth"** (apps: "End-to-end: app design, development and launch").

### Changes
**C1 — Header readable on dark backgrounds (bug).** `bg-paper/85` computes to transparent because the `paper` colour token has no alpha channel, so dark nav text sits on dark sections. Fix the token (`paper: 'rgb(var(--paper-rgb) / <alpha-value>)'` with `--paper-rgb: 244 244 240`, same for ink, night, line, card) or use `bg-[rgba(244,244,240,0.9)]`. Header background: 90% paper + 12px backdrop blur + hairline border at all times. Check every page where the header passes over a night/forest section and the mobile menu button.

**C2 — Brand marquee (new component `BrandMarquee`).** Horizontally scrolling strip of the brands we've worked with, on desktop and mobile, on the homepage (replaces the static "Stores we've worked on" tiles) and on /work.
- Brands, in this order: Simons, Mark's, Sporting Life, Yellow, Arhan Rugs, HiHomes, Mi Amour, Reliquary House, Pawnourish, Sathee, Diagnostick, WORTH Network, Main Street Media, Trop c'est trop.
- Style like a premium client wall: each brand in an equal cell (min-width 220px desktop / 150px mobile, height 120 / 88px), hairline bottom border under each cell, monochrome ink, 55% opacity → 100% on hover.
- Use the official logo file when present: `public/logos/<id>.svg` (or .png), height 34px desktop / 26px mobile, `filter: grayscale(1)`. If a file is missing, render the brand name as a bold wordmark (Inter Tight 800, tracking −0.04em, 26px / 20px) — never a placeholder box.
- Motion per MOTION-MAP (infinite loop, velocity speed/skew, hover slow-down, reduced-motion = static scrollable row). Duplicate the list for a seamless loop; `aria-hidden` on the duplicate; the visible list is a `<ul>` with brand names for screen readers.

**C3 — Work placement (real projects only).** Replace `data/portfolio.json` with `v2-update/data/portfolio.json` (keep each existing entry's `platform` value where the new file says "[keep current value…]"; keep existing `desktop`/`mobile` full-page screenshots in `public/portfolio/`). Add `data/apps.json` from `v2-update/data/apps.json`. Copy images: `assets/work/*` → `public/images/work/`, `assets/apps/*` → `public/images/apps/`. Placement:
- Homepage hero "Latest launch": **Arhan Rugs** → https://arhanrugs.com/ (cover `/images/work/arhan-rugs-cover.jpg`, subtitle "Luxury handcrafted rugs · Shopify").
- Homepage (01) Shopify cards (4): Simons, Arhan Rugs, Mi Amour, Sporting Life — auto-scrolling full-page screenshots, each opens the live URL in a new tab.
- /shopify-development rail: all 9 published stores.
- Homepage (02) Apps: Sathee, Diagnostick, WORTH Network (phone screenshots).
- /applications "Apps we've shipped": all 5 apps, each opens its Play Store link.
- /work: all 9 stores + 5 apps, filters All (14) / Shopify stores (9) / Applications (5); card meta = name · category · role.
- City pages / RelatedWork / NearbyWork components read the same data.
- Hide (published:false) Roots, Stance, Adaore, Articture, The Pie Craft.

**C4 — Apps showcase.** Replace the dashboard mock on the homepage and /applications hero with three phone-framed screenshots (Sathee, Diagnostick, WORTH Network) with name + category captions. Remove `[App project name]`, `[000]`, `[00]`.

**C5 — Ads section and creative mockups.** Copy `assets/creatives/*.png` (The Ordinary, IVL, Morning Recovery, Chewsy phone mockups) → `public/images/creatives/`. Homepage (04) Ads: replace the sample ad card (`[Brand name]`, `[Ad creative]`, `[Offer line]`) with a fanned stack of the 4 mockups titled "Creative concepts" (do not call them clients). Results card per D5. /performance-marketing "Creative lab": use the same 4 mockups instead of the shoe/glasses/t-shirt images.

**C6 — Brand assets.** `assets/brand/og-image.jpg` → `public/og-image.jpg` (1200×630) and set `openGraph.images` + `twitter.images` on every page. `assets/brand/adspeek-logo-square-dark.png` → `public/logo-square.png` (schema `logo`) and the 512 version → `public/icon-512.png` (web manifest).

**C7 — Organization schema** (`components/seo/OrganizationSchema.tsx`): name "adspeek", url https://www.adspeek.in, logo https://www.adspeek.in/logo-square.png, telephone +91-8796279223, postalCode 122015, sameAs Instagram + LinkedIn.

**C8 — Animation.** Implement MOTION-MAP.md for every section and element on every page, on top of the existing primitives. Fix M1–M6 from FIX-GUIDE while doing it.

### Phases (STOP after each for approval)
**Phase 1 — Data and content:** D1–D6, business details, C3, C4, C6, C7, FIX-GUIDE F1–F4, F14. Search rendered JSX text and data for `\[[A-Za-z0-9X₹][^\]]{0,40}\]` — zero results allowed. STOP.
**Phase 2 — Header, buttons, layout:** C1, C2 (layout + static version), C5 (layout), FIX-GUIDE B1–B10, F5, F13. STOP.
**Phase 3 — Motion:** C8 (all of MOTION-MAP), C2 and C5 motion, FIX-GUIDE M1–M6. STOP.
**Phase 4 — SEO and QA:** FIX-GUIDE F6–F12 with D3/D4; sitemap without case studies and with /services/*, /locations/*, /questions/*, /quote. Run `npm run typecheck`, `npm run lint`, `npm run seo:check`, `npm run build`; fix all errors. Report every item ID (D, C, B, M, F) as Fixed / Not fixed + reason. STOP.
