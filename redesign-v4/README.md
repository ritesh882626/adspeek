# adspeek.in — v4 redesign pack

Everything Antigravity needs to build and deploy the v4 site. **Start with `EXECUTE.md`.**

| File / folder | What it is |
|---|---|
| `EXECUTE.md` | The master prompt: paste into Antigravity to run the whole build from start to deploy |
| `prompts/01–12` | One prompt per build step (foundation, forms, each page, motion, SEO, QA/deploy) |
| `DESIGN-SYSTEM.md` | Colours, type, spacing, components, custom icons, motion spec |
| `INTERACTIONS.md` | What happens on every click, hover, scroll and form submit, page by page |
| `ROUTES.md` | Page → route → design → data, plus API routes and env vars |
| `design/desktop/*.jpg` | Full-page approved designs at 1440 px (14 pages) |
| `design/mobile/*.jpg` | Full-page approved designs at 390 px (14 pages) |
| `design/source/*.dc.html` | Exact markup/copy/sizes for each page (design-canvas files) + `IMAGE-MAP.md` |
| `assets/` | Photos and cut-outs → copy to `public/v4/` |
| `forms/` | Google Sheet setup (`SHEET-SETUP.md`) and the Apps Script web app (`apps-script/Leads.gs`) |
| `content/guides/*.mdx` | 10 new SEO blog posts (same frontmatter as `content/guides`) |
| `content/cities/cities-v4.ts` | 21 new city pages (15 India + 6 international) in the `City` format of `data/cities.ts` |

Google Sheet for website inputs: **adspeek — Website inputs** (`1HsFB7Y7G8mFVEGBW7Lid06axqxtMOIDko0ViJOakXkw`) in Ritesh's Drive — tabs Leads, Contact, Newsletter, Log.

Live design canvas (for reference): https://claude.ai/artifact/FrXyKzTHhLB8etgxrxbr6R → page "Website — all pages".
