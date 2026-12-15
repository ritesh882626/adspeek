# adspeek.in — Antigravity prompts, in order

Paste these into the Antigravity agent one at a time. Wait for each to finish, review the plan and screenshots, then send the next. The rules in `AGENTS.md` and `.agents/rules/` load automatically, so the prompts stay short. Workflows run as slash commands: `/build-section`, `/new-guide-page`, `/new-city-page`, `/qa-check`.

Use **Planning** mode for prompts 1–4 and 18, and **Fast** mode for small fixes.

---

## Phase 0 — Setup

**Prompt 1 — Read and plan**
> Read `AGENTS.md`, every file in `.agents/rules/`, `docs/BUILD-SPEC.md`, `docs/SEO-PLAN.md`, and skim `design-source/`. Then write an implementation plan for the whole site: folder structure, routes (including every URL in the SEO plan), the component list per page, the content model (`content/*.ts` and MDX), and the order you will build in. List open questions at the end. Don't write code yet.

**Prompt 2 — Scaffold**
> Approved. Scaffold the Next.js project as planned: TypeScript strict, Tailwind with `tokens/tokens.json` mapped into the theme and `tokens/tokens.css` imported, `next/font` for Space Grotesk, Inter and Caveat, ESLint and Prettier, `lib/gsap.ts` registering ScrollTrigger, SplitText, Flip, Draggable, InertiaPlugin and MotionPathPlugin, and Lenis synced to the GSAP ticker (desktop only, off for reduced motion). Copy `assets/` into `public/`. Add a `/dev/styleguide` page that shows the colours, type scale, buttons, stickers, badges and the iPhone frame. Show me the style guide at 390 and 1440 px.

**Prompt 3 — Layout shell**
> Build the global layout: Nav (from `design-source/Nav.dc.html`), the mobile menu sheet, Footer (`Footer.dc.html`), the skip link, page transitions, and the sticky mobile header with "Start a project". Follow the GSAP and mobile rules. Check it at all five widths.

**Prompt 4 — The form**
> Build `LeadForm` from `design-source/LeadForm.dc.html` and the form spec in `docs/BUILD-SPEC.md` §4.3: 3 questions, React Hook Form + Zod, Indian WhatsApp number validation, honeypot and timing spam checks, sessionStorage resume, `aria-live` step announcements, a no-JS fallback and the `/api/lead` route posting to `LEAD_WEBHOOK_URL`. Push the `form_start`, `form_step` and `generate_lead` dataLayer events. Test all three outcomes.

## Phase 1 — Home page

**Prompt 5 — Hero and work ring**
> /build-section Home › Hero with the bent 3D work ring. Desktop from `Main.dc.html`, mobile from `MobileHome.dc.html` (section `m-hero`). Ring settings are in `.agents/rules/02-motion-gsap.md`: drag and keyboard rotation, a pause button, speed-up on scroll velocity, and the flat-marquee fallback.

**Prompt 6**
> /build-section Home › marquee band, client logos and "Here's what we make".

**Prompt 7**
> /build-section Home › 01 Ads showcase (draggable creative strip).

**Prompt 8**
> /build-section Home › 02 Shopify showcase (store tabs with Flip transitions, iPhone frame).

**Prompt 9**
> /build-section Home › 03 Apps showcase (phones in the iPhone frame, parallax on desktop).

**Prompt 10**
> /build-section Home › 04 Automation Before/After (sticky notes → 6-step flow with an animated data dot).

**Prompt 11**
> /build-section Home › How we work, Reviews (two marquee rows, ratings from `content/reviews.json`), the Lead form section, FAQ, and a "Free tools" strip above the FAQ linking to the four tools.

## Phase 2 — Other pages

**Prompt 12**
> /build-section Services page, all sections, desktop and mobile (`Services.dc.html`, `MobileServices.dc.html`). Each service section lives at `/services/<service>/` as its own page too, with ProfessionalService and Service JSON-LD.

**Prompt 13**
> /build-section the About, Contact and Get started pages (desktop and mobile files for each).

**Prompt 14**
> Build the Blog and Guides system: MDX in `content/guides/<hub>/`, the hub template and question-page template from the SEO plan's brief template, author pages at `/team/<name>/`, breadcrumbs, the "Last checked" date, related links, the Blog listing from `Blog.dc.html` with Flip category filters and Fuse.js search, and RSS.

**Prompt 15 — Free tools**
> Build the four free tools from `docs/SEO-PLAN.md` § Free tools: Meta pixel checker (server route with a headless browser, rate-limited, 24 h cache, honest about not seeing CAPI), ROAS and break-even calculator, COD and RTO loss calculator (both client-side with formulas shown), and the store speed and SEO check (PageSpeed Insights API plus robots.txt and schema checks). Each at `/tools/<tool>/` with an 800–1,200-word guide underneath, WebApplication + FAQPage JSON-LD, noindex share links, and `tool_used` / `tool_result_viewed` events.

## Phase 3 — SEO wave 1

**Prompt 16 — Technical SEO**
> Implement every item in `docs/SEO-PLAN.md` § Technical SEO and AI-crawlability checklist: `generateMetadata` on all routes, JSON-LD components, `robots.txt` exactly as in the plan, split sitemaps with `lastmod`, IndexNow on publish, 301s (bangalore → bengaluru, gurgaon → gurugram, and every old adspeek.in URL I list), the GA4 "AI assistants" channel notes, and `/llms.txt`. Then show me view-source for one page of each type.

**Prompt 17 — The 10 hubs**
> Run /new-guide-page for each of the 10 hubs in the SEO plan, in the order given (website cost → Meta tracking → RTO → app cost → launch on Shopify → Shopify vs WooCommerce → Meta ads → server-side tracking → Flutter vs React Native → AI search). One PR per hub. Mark every price and number I must confirm.

**Prompt 18 — The 10 city pages**
> Run /new-city-page for Mumbai, Delhi, Bengaluru, Gurugram, Noida, Pune, Hyderabad, Ahmedabad, Surat and Jaipur. Here is the local proof we have per city: [paste]. Skip any city with no proof and tell me which.

## Phase 4 — Release

**Prompt 19**
> /qa-check

**Prompt 20 — Launch checklist**
> Prepare the launch: production env vars, Vercel project, domain and redirects, Search Console and Bing Webmaster Tools verification files, sitemap submission steps, and a post-launch checklist for week 1 (accounts from the SEO plan's platforms table, the first Reddit/Quora answers, review invites). Write it to `LAUNCH.md`.

---

## Prompts for every month after launch

- *"Read Search Console queries from the export I attached. List queries with impressions but no page that answers them, grouped by hub, and propose new question pages."* → then `/new-guide-page` for each approved one.
- *"Re-check every guide whose lastChecked date is over 90 days old: search for changes in prices, platform features and rules, and open PRs with the updates."*
- *"Run the 20 AI test prompts from the SEO plan in ChatGPT, Perplexity and Gemini (I'll paste the answers). Summarise where adspeek is mentioned or cited and what to improve."*
