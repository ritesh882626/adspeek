# CHANGELOG — adspeek v2

The build agent adds an entry after every phase.

| Date | Phase | Files added / changed | What and why |
|---|---|---|---|
| 2026-11-28 | Phase 1: Foundation | `app/layout.tsx`, `app/globals.css`, `tailwind.config.ts`, `components/layout/Header.tsx`, `components/layout/MobileMenu.tsx`, `components/layout/Footer.tsx`, `components/layout/SiteShell.tsx`, `components/shared/Button.tsx`, `components/shared/SectionHead.tsx`, `components/shared/CtaBand.tsx`, `components/shared/FaqAccordion.tsx`, `components/shared/StoreWindowCard.tsx`, `components/shared/BigCard.tsx`, `public/images/v2/*` | Migrated typography to Inter Tight and Instrument Serif italic via `next/font/google`. Defined v2 CSS token variables and custom Tailwind theme tokens. Rebuilt shared shell with sticky auto-hiding 3-column Header, full-screen night MobileMenu overlay, and Footer with giant responsive wordmark. Built shared UI primitives without arrow icons. Verified all 56 static/SSG/dynamic routes render cleanly and `npm run build` passes. |
