# Prompt 12 — QA and deploy

1. Responsive: every page at 365, 390, 430, 768, 1024, 1280, 1440, 1920. No horizontal scroll, no clipped text, tap targets ≥ 44 px.
2. Click-through: walk `INTERACTIONS.md` top to bottom and tick each row in `redesign-v4/QA-CHECKLIST.md` (create it from the doc's tables). Every link resolves; no `#` links left; external links open new tabs.
3. Forms: submit each form on the preview URL; confirm rows in the Google Sheet tabs; test error state by breaking the token on preview.
4. Content: no prices, stats, ratings or team counts anywhere (`grep -rn "₹\|%\|[0-9]\+ years" app components content/v4`) except inside blog posts where they are about Shopify/Meta/Google, not adspeek.
5. Placeholders: list every remaining `[bracket]` value in `redesign-v4/PLACEHOLDERS.md` with its file so Ritesh can fill them from the sheet.
6. Accessibility: axe on every template, keyboard-only walkthrough, screen-reader labels on icon buttons.
7. Deploy: push branch, open PR to `main`, Vercel preview. Set env vars on Vercel (Preview + Production). After Ritesh approves the preview: merge, production deploy, submit `sitemap.xml` in Google Search Console, request indexing for home, services and the top 10 cities.
8. Update `PROGRESS.md`, `DECISIONS.md` and `CHANGELOG.md`.
