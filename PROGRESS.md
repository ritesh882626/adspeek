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

## In Progress
- **Prompt 3 — Layout Shell:** Global `Nav`, `MobileMenu`, `Footer`, `SkipLink`, `PageTransition`, and sticky mobile header.

## Blocked / Waiting on Ritesh
- Confirmation on legacy 301 redirects, local proof for the 10 launch cities (Prompt 18), and replacement assets for flagged placeholder photos (`icepop.jpg`, `poster-mirror.jpg`).
