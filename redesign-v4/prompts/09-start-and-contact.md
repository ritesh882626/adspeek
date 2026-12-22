# Prompt 09 — Start a project `/start` + Contact `/contact`

Designs: `13-start-a-project`, `14-contact`. Markup: `SiteStart.dc.html`, `SiteContact.dc.html`. Clicks: `INTERACTIONS.md §11, §12`. Backend: prompt 02.

`/start` — replaces the old quiz page (keep the old one at `/start/legacy` for a month, noindex).
- Blue band with H1 "Start a project." and intro; form card overlaps the band (−150 px) with the sticky "What happens next" + "Rather just chat?" column beside it (below it on mobile).
- Q1 service tiles (checkboxes, icon + name, "Not sure yet" dashed), Q2 goal pills + start-timing pills + optional message, Q3 name, WhatsApp, email, brand/website, WhatsApp opt-in.
- Selected state: lime fill + ink border + small tick (the canvas preview didn't show it; make sure it shows).
- react-hook-form + zod, query-param prefill, sessionStorage resume, honeypot, success panel, error banner, analytics — all as INTERACTIONS §11.

`/contact`
- Blue hero with a ChatMock on the right; 4 contact cards (WhatsApp, Email, Call, Office); "Write to us." with map-style blue panel and the form (topic chips, name, phone, email, message); quick-answer FAQ.
- Form posts to `/api/contact`.

Accessibility: every input has a visible label, errors are announced (`aria-live="polite"`), tiles and pills are real inputs (keyboard works), focus rings visible.
