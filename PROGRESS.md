# PROGRESS — adspeek.in (`adspeek-antigravity-kit`)

Branch: `feat/v3-rebuild`

## Done
- **Prompt 1 — Read & Plan:** Full implementation plan and task list approved ([implementation-plan.md](file:///Users/ritesh/.gemini/antigravity/brain/3f223ac7-d344-432d-92fc-7df5b18b7e8f/implementation-plan.md)).
- **Prompt 2 — Scaffold:**
  - `tokens/tokens.css` imported via `app/tokens.css` & `app/globals.css`; `tokens/tokens.json` mapped into `tailwind.config.ts`.
  - `Space Grotesk`, `Inter`, `Caveat` loaded via `next/font/google` in `app/layout.tsx`.
  - `lib/gsap.ts` registering `ScrollTrigger`, `SplitText`, `Flip`, `Draggable`, `InertiaPlugin`, `MotionPathPlugin`, `Observer`, and `useGSAP`.
  - `SmoothScroll.tsx` syncing Lenis to `gsap.ticker` (desktop-only, off on touch & `prefers-reduced-motion: reduce`).
  - Copied `adspeek-antigravity-kit/assets/*` into `public/`.
  - Built `IPhoneFrame`, `KitButton`, `Sticker`, `RotatingBadge`, and `/dev/styleguide`.
- **Prompt 3 — Layout Shell:**
  - `Nav.tsx` (desktop pill nav + sticky mobile header with `Start a project` + GSAP mobile sheet with Esc/focus-trap/scroll-lock).
  - `Footer.tsx` (navy rounded panel, newsletter form, 3 columns with `.hs.hs-auto` mobile swipe, GSAP scroll reveal).
  - `SkipLink.tsx`, `PageTransition.tsx`, `SiteShell.tsx`, `content/site.ts`.
- **Prompt 4 — LeadForm & `/api/lead`:**
  - Built 3-question `LeadForm.tsx` (React Hook Form + Zod, Indian `+91` WhatsApp normalisation, `sessionStorage` resume, honeypot + timing check, `aria-live`, no-JS `<noscript>` fallback, GSAP step slide + starburst/tick success, `dataLayer` events `form_start`, `form_step`, `generate_lead`).
  - Updated `app/api/lead/route.ts` to handle both the new `LeadForm` (forwarding to `LEAD_WEBHOOK_URL`) + no-JS form POST + legacy `/start` quiz.
  - Verified `/dev/styleguide/` at 365, 390, 768, 1024, and 1440 px (`overflow=false` on all 5 widths).

## In Progress
- **Phase 0 Review:** Waiting for Ritesh's approval to start **Phase 1 — Home page (Prompts 5–11)**.

## Blocked / Waiting on Ritesh
- Confirmation on legacy 301 redirects, local proof for the 10 launch cities (Prompt 18), and replacement assets for flagged placeholder photos (`icepop.jpg`, `poster-mirror.jpg`).
