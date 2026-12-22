# EXECUTE — build and deploy adspeek.in v4 (paste this into Antigravity)

You are building the v4 redesign of adspeek.in inside this repository (`adspeek-build-system`, Next.js 15 App Router, Tailwind, GSAP + ScrollTrigger, Lenis, MDX guides). Work from start to finish without skipping steps. Everything you need is in `redesign-v4/`.

## 0. Read before writing any code
Read these in order and keep them open:
1. `redesign-v4/README.md` — what's in the pack.
2. `redesign-v4/DESIGN-SYSTEM.md` — colours, type, components, motion.
3. `redesign-v4/ROUTES.md` — every page, route, data source and API.
4. `redesign-v4/INTERACTIONS.md` — what every click, hover, scroll and form does.
5. `redesign-v4/design/desktop/*.png` and `design/mobile/*.png` — the approved designs. Match them.
6. `redesign-v4/design/source/*.dc.html` — exact markup, copy and sizes for each page (inline styles; treat as reference, rebuild as React + Tailwind).
7. Existing project docs: `AGENTS.md`, `PROGRESS.md`, `DECISIONS.md`, `app/api/lead/route.ts`, `data/cities.ts`, `content/guides/`.

Then write a short plan to `redesign-v4/PLAN.md` (pages, components, order, risks) and continue — don't wait for approval unless something below is impossible.

## Hard rules
- **No prices** for adspeek services anywhere. **No stats, ratings, client counts, years or team size.** Placeholders in `[brackets]` live in `content/site.ts` only.
- Copy comes word for word from the `.dc.html` sources and the content files. Don't invent claims.
- Keep `/quote`, `/quote/team`, `/api/quote/*`, `/api/inquiry` working; remove `/quote` from public navigation.
- Keep existing URLs that rank: `/shopify-development`, `/applications`, `/performance-marketing`, `/automation`, `/shopify-development/[city]`, `/guides/[slug]`.
- All scroll motion is scrubbed and reversible; reduced motion shows final states.
- Mobile first-class: 365 px minimum width, no horizontal scroll, sections about one screen tall, card rows swipe sideways.
- Accessibility: semantic HTML, labels, focus rings, keyboard support, alt text.
- Commit after every prompt with a clear message. Update `PROGRESS.md` after every prompt.

## 1. Build, in this order (one prompt file at a time)
| Step | Prompt file | Output |
|---|---|---|
| 1 | `prompts/01-foundation.md` | tokens, fonts, icons, UI kit, header, footer, `/dev/v4` |
| 2 | `prompts/02-forms-and-sheet.md` | `/api/lead`, `/api/contact`, `/api/subscribe` → Google Sheet |
| 3 | `prompts/03-home.md` | `/` |
| 4 | `prompts/04-services.md` | `/services` + 4 service pages |
| 5 | `prompts/05-work.md` | `/work`, `/work/[slug]` |
| 6 | `prompts/06-about.md` | `/about` |
| 7 | `prompts/07-locations.md` | `/locations`, merged cities, city template |
| 8 | `prompts/08-blog.md` | `/guides`, `/guides/[slug]`, 10 new posts |
| 9 | `prompts/09-start-and-contact.md` | `/start`, `/contact` |
| 10 | `prompts/10-motion.md` | all scroll and micro motion |
| 11 | `prompts/11-seo.md` | metadata, schema, sitemap, performance |
| 12 | `prompts/12-qa-deploy.md` | QA, preview deploy, production after approval |
| 13 | `prompts/13-polish-pass.md` | Post-launch polish: motion smoothness + layout fixes from the live audit |
| 14 | `prompts/14-clients-nda-reviews.md` | Client names, NDA enquiry popup, review badges (real reviews only) |

After each step: run `npm run typecheck`, `npm run build`, open the page at 390 and 1440 next to its design PNG, fix differences, commit.

## 2. Assets
Copy `redesign-v4/assets/` into `public/v4/` (photos, the three cut-outs, the spark logo). Use `next/image`. The photos showing other brands (Ice Pop, Organic Blank billboard, Mirror poster, Brasileiragem sticker) are placeholders: keep them only on `/work` placeholder cards and flag them in `PLACEHOLDERS.md`.

## 3. Content
- Service copy: from the `.dc.html` sources → `content/v4/services.ts`.
- Blog: `redesign-v4/content/guides/*.mdx` → `content/guides/` (10 new posts; keep the 7 existing).
- Cities: `redesign-v4/content/cities/cities-v4.ts` → merge into `data/cities.ts` (keep the 5 existing cities as they are).
- Site settings (phone, email, city, socials, review links): `content/site.ts`. WhatsApp number `918796279223` (from `.env.example`).

## 4. Forms and Google Sheet
The sheet **adspeek — Website inputs** exists in Ritesh's Google Drive. Follow `redesign-v4/forms/SHEET-SETUP.md`: Ritesh pastes `Leads.gs` into the sheet's Apps Script and deploys it; you wire the three API routes to `LEAD_WEBHOOK_URL` + `LEAD_WEBHOOK_TOKEN`. Until those env vars exist, the routes log and return ok in development only.

## 5. Deploy
- Push `feat/v4-redesign`, open a PR, let Vercel build a preview. Post the preview URL in `PROGRESS.md`.
- Ritesh checks the preview against the designs and `INTERACTIONS.md`.
- On approval: set production env vars, merge to `main`, deploy, submit the sitemap in Search Console.

## 6. Finish
Write `redesign-v4/HANDOVER.md`: what was built, where each piece of content lives, how to add a city, a post and a case study, how to change site settings, and the list of remaining placeholders.
