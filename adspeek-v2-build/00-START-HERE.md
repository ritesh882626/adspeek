# adspeek v2 — start here

This folder sits inside your live website project (`adspeek-build-system`). It redesigns the site in the new direction, with GSAP motion, using Antigravity.

## Step 0 — save your current work first
Your project has 4 uncommitted changes (SiteShell, FinalCtaSection, HeroSection, estimate modal). Commit them before starting, so you can always go back:
```
git add -A && git commit -m "wip: before v2 redesign"
git checkout -b v2-redesign
```
Antigravity works on the `v2-redesign` branch. Your live site (main → Vercel) is untouched until you merge.

## What's inside
| File / folder | What it is |
|---|---|
| `IMPLEMENTATION-PROMPT.md` | **The one prompt you paste into Antigravity.** |
| `01-DESIGN-SYSTEM.md` | Colours, fonts, spacing, components, breakpoints. |
| `02-MOTION-SYSTEM.md` | GSAP setup and every reusable animation. |
| `pages/` | One file per page, section by section: layout, padding, content, animation. |
| `design-reference/` | Static HTML of every page. Open `index.html` in a browser to see the target. |
| `assets/images/` | Images from your adspeek folder (app placeholders, ad creatives, brand photo). |
| `data/apps.json` | Your applications. Add real names and links here. |
| `03-ADDING-YOUR-PROJECTS.md` | How to add stores and apps. |
| `CHANGELOG.md` | The agent logs every change here. |

## How to use it
1. Do Step 0.
2. In Antigravity, open the `adspeek-build-system` folder and set Artifact Review Policy to **Request Review**.
3. Paste the prompt from `IMPLEMENTATION-PROMPT.md`.
4. Approve each phase when it stops. Check it on `npm run dev` before approving.
5. When everything is approved: merge `v2-redesign` into `main` and push. Vercel deploys it.

## Pages
- `/` — Homepage (reference: `design-reference/index.html`)
- `/shopify-development` — Shopify development (reference: `design-reference/shopify.html`)
- `/applications` — Applications (reference: `design-reference/apps.html`)
- `/automation` — Automation (reference: `design-reference/automation.html`)
- `/performance-marketing` — Performance marketing (reference: `design-reference/ads.html`)
- `/work` — Work (reference: `design-reference/work.html`)
- `/about` — About (reference: `design-reference/about.html`)
- `/contact` — Contact (reference: `design-reference/contact.html`)
