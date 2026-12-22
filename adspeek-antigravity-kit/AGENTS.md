# adspeek.in — project rules for the agent

You are building **adspeek.in**, the website of adspeek, a growth agency in India with four services: **Shopify stores, app development, marketing (ads and creatives), and automation & tracking**. The site must be fun, bold and trustworthy, show real work, read like a person wrote it, and be easy for Google, Bing and AI assistants to crawl and quote.

## Sources of truth (read before any task)

| File | What it decides |
|---|---|
| `docs/BUILD-SPEC.md` | Stack, pages, sections, animation spec, breakpoints, edge cases, tracking |
| `docs/SEO-PLAN.md` | URLs, the 10 topic hubs, 10 city pages, question bank, free tools, technical SEO checklist |
| `design-source/*.dc.html` | Final layouts and copy. Desktop: `Main`, `Services`, `Quote`, `About`, `Contact`, `Blog`. Mobile: `Mobile*`. Shared: `Nav`, `Footer`, `LeadForm`. Ignore `<x-dc>`, `<sc-for>`, `<sc-if>`, `<dc-import>` and `{{…}}`: they are design-tool templating |
| `tokens/tokens.json`, `tokens/tokens.css` | Colours, fonts, radii, shadows, breakpoints |
| `assets/` | Photos, icons, doodles, iPhone frame, wordmark |

If two sources disagree: design-source wins on looks and copy, BUILD-SPEC wins on behaviour, SEO-PLAN wins on URLs, metadata and page content.

## Stack

Next.js (App Router, TypeScript strict), Tailwind with the tokens mapped in, GSAP 3 + ScrollTrigger + `@gsap/react` (`useGSAP`), Lenis (desktop only), `next/font` (Space Grotesk, Inter, Caveat), `next/image`, MDX for guides, React Hook Form + Zod, Vercel hosting. Static generation by default.

## Non-negotiables

1. Every word of content is in the server-rendered HTML. Animations move content that is already there; they never inject it.
2. Works from **365px** to 1920px+. No horizontal scroll at any width.
3. Mobile: one section ≈ one screen (≈90% of the visible viewport); wide lists scroll sideways instead of stacking. See `.agents/rules/03-mobile.md`.
4. `prefers-reduced-motion` gets a calm, complete site.
5. Placeholders stay placeholders (`[X]`, `[4.9]`, `[Client name]`). Never invent numbers, reviews or clients.
6. Lighthouse ≥ 90 in all four categories on mobile; LCP < 2.5 s, CLS < 0.05, INP < 200 ms.
7. Images marked "replace" in `assets/README` are other brands' work: keep them as placeholders, flagged in the CMS, never in production.

## How to work

- Plan first: write an implementation plan and task list, and wait for approval on anything that changes the architecture.
- Build one section at a time. After each section, check it in the browser at **365, 390, 768, 1024 and 1440 px** and attach screenshots to your walkthrough.
- Keep components small and named after the design (`WorkRing`, `AdsShowcase`, `LeadForm`…).
- When you are unsure, choose the more accessible and faster option and note it in `DECISIONS.md`.
