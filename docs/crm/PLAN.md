# AdsPeek CRM — Implementation Plan

Branch: `feat/crm` (from `main` `0830383`).  
Baseline on `main`: `npm run typecheck` (pass), `npx vitest run` (`6/6` files, `45/45` tests pass), `npm run build` (`94/94` static pages pass).

## 1. Repository Fact Check (Prompt 01)

All five repository facts were verified against the codebase:
1. `middleware.ts`: matcher `/quote/team/:path*`, protects only `/quote/team/dashboard` and `/quote/team/admin`, and checks `req.cookies.has('adspeek_team_session')` without verifying the JWT signature.
2. `app/layout.tsx`: renders MetaPixel (`<MetaPixel />`), Google Tag (`GTM-WS7KK8PM`), `<SmoothScroll />` (Lenis), and home hero image `<link rel="preload">` tags on every route.
3. `lib/quote/catalogue-types.ts`: `catalogueSettingsSchema` defines `milestones: z.tuple([z.number(), z.number(), z.number()]).default([10, 30, 60])` — strictly three numbers.
4. `lib/quote/auth.ts`: `loginAttempts` is an in-memory `Map<string, { count, expires }>`, which does not share state across Vercel serverless instances.
5. `next.config.ts`: sets `trailingSlash: true`.

## 2. Folders & Files to Add

- **Apps Script engine & tests (Prompt 02):**
  - `crm-build/reference/workspace-script-v4.gs` (or CRM additions beside `workspace-script-v3.txt` — kept out of commits if `crm-build/` is untracked, or stored where Ritesh pastes into Apps Script) and automated stress/engine test suite extending `crm-build/reference/stress-test/`.
- **CRM data layer, auth & types (`lib/crm/`):**
  - `lib/crm/env.ts` (server-only env helpers, `CRM_ENABLED` flag, `CRM_DATA_SOURCE`), `lib/crm/auth.ts` (`jose` session cookies `adspeek_crm` / `adspeek_client`, Google OAuth + PKCE, email OTP hashing), `lib/crm/access.ts` (server-side role/scope guards).
  - `lib/crm/data/index.ts` (`CrmData` interface), `lib/crm/data/mock.ts` (invented sample data), `lib/crm/data/sheets.ts` (Apps Script adapter with `rev` pulse + scoped caching).
- **CRM, Client & Quote Approval APIs (`app/api/crm/`, `app/api/client/`, `app/api/q/`):**
  - Auth endpoints (`/api/crm/auth/google`, `/api/crm/auth/callback`, `/api/crm/auth/logout`), pulse (`/api/crm/pulse`), domain endpoints (`/api/crm/overview`, `/api/crm/leads`, `/api/crm/quotes`, `/api/crm/clients`, `/api/crm/payments`, `/api/crm/projects`, `/api/crm/monthly`, `/api/crm/expenses`, `/api/crm/reports`, `/api/crm/settings`, `/api/crm/team`), client endpoints (`/api/client/code/*`, `/api/client/home`, `/api/client/todo`, `/api/client/design`, `/api/client/request`), and private quote link endpoints (`/api/q/[token]`).
- **UI & Routes:**
  - `app/crm/layout.tsx` (loads Inter + JetBrains Mono, `noindex`, `no-store`, `Referrer-Policy: no-referrer`, `CrmNav` shell, freshness bar) and pages: `/crm/login`, `/crm`, `/crm/leads` (+ `[id]`), `/crm/quotes` (+ `new`, `[no]`), `/crm/clients` (+ `[id]`), `/crm/payments`, `/crm/projects` (+ `[no]`), `/crm/monthly`, `/crm/expenses`, `/crm/reports`, `/crm/settings`.
  - `app/client/layout.tsx` + pages: `/client/login`, `/client`, `/client/payments`, `/client/files`, `/client/requests`.
  - `app/q/layout.tsx` + `app/q/[token]/page.tsx` (private quote approval & plan change acceptance).
  - `components/crm/*` and `components/client/*` (responsive cards/tables, bottom-sheet mobile forms).
- **Docs:** `docs/crm/PLAN.md`, `docs/crm/PROGRESS.md`.

## 3. Existing Files to Edit & Why

- `app/layout.tsx` / `components/MetaPixel.tsx` / `components/layout/SmoothScroll.tsx`: exclude Meta Pixel, Google Tag, Lenis, and home hero preloads from `/crm`, `/client`, and `/q` (see Section 4).
- `middleware.ts`: gate `/crm/*`, `/client/*`, `/q/*`, and `/api/crm|client|q/*` with `CRM_ENABLED` (`404` when off) and fast cookie presence redirects, while keeping `/quote/team/*` intact. Every API route and Server Component still verifies the JWT, role, and `sessionVersion` itself.
- `app/robots.ts`: add `/crm`, `/client`, `/q` to `disallow`.
- `next.config.ts`: add `Cache-Control: no-store` and `Referrer-Policy: no-referrer` headers for `/crm/:path*`, `/client/:path*`, `/q/:path*`.
- `tailwind.config.ts`: add `crm` colour tokens (`ink: #18181B`, `accent: #EA580C`, `border: #E4E4E0`, `panel: #FAFAF9`, `page: #F4F4F2`) and `mono: ['var(--font-mono)', 'JetBrains Mono', 'monospace']`.
- `lib/quote/catalogue-types.ts`, `lib/quote/pricing.ts`, `components/quote/QuoteSummaryDesktop.tsx`, `components/quote/QuoteAdjustScreen.tsx`, `components/quote/QuoteTermsScreen.tsx`, `components/quote/QuoteBuilder.tsx` (Prompts 00/05 only): support N-part `paymentPlans` + `normalPlan` without changing live prices/GST.

## 4. Keeping Pixel, Tag & Smooth Scroll Off CRM Routes

Marketing pages (`/` and all public routes) continue using the root `app/layout.tsx` unchanged in look and behaviour. To keep Meta Pixel, GTM (`GTM-WS7KK8PM`), Lenis `<SmoothScroll />`, and the home hero `<link rel="preload">` tags out of `/crm`, `/client`, and `/q`:
- Option A (cleanest, zero risk to marketing): check the request pathname via Next.js `headers()` (`x-pathname` / `x-invoke-path` injected in `middleware.ts`) in `app/layout.tsx` (or use a `(marketing)` route group later — wait: `headers()` in root layout makes all routes dynamic, which would hurt static marketing SSG!).
- **Recommended Option B (preserves 100% static SSG on all 94 marketing pages):**
  1. `SmoothScroll.tsx`: add `pathname?.startsWith('/crm') || pathname?.startsWith('/client') || pathname?.startsWith('/q')` to its early return alongside `/quote`, `/start`, `/contact`.
  2. `MetaPixel.tsx`: return `null` on `/crm`, `/client`, `/q` before injecting the `<Script>` tag (using `usePathname()`).
  3. `app/layout.tsx` `<head>`: move the home hero `<link rel="preload">` tags into `app/page.tsx` (or a small head/preload check) and wrap the inline GTM `<script>` so it only initialises when `!['/crm', '/client', '/q'].some(p => location.pathname.startsWith(p))`, OR move `MetaPixel`, `GTM`, and `SmoothScroll` into a shared `(marketing)` layout while keeping `app/crm`, `app/client`, `app/q` in their own layouts (note: moving all marketing pages into `(marketing)` touches zero URLs and keeps all 94 pages statically generated, while guaranteeing zero marketing scripts in the HTML of `/crm`, `/client`, `/q`). We will confirm whether Ritesh prefers the `(marketing)` route-group split or pathname guard before Prompt 03.

## 5. Places Assuming Three Payments or a Typed Percentage

1. `lib/quote/catalogue-types.ts:17` — `milestones: z.tuple([z.number(), z.number(), z.number()]).default([10, 30, 60])`.
2. `lib/quote/catalogue.snapshot.json:2518` — `"milestones": [10, 30, 60]`.
3. `lib/quote/pricing.ts:48, 1168–1194` — `getMilestones()` and `calcTotals()` build a 3-item `milestones` array and compute `dueToStart` using `milestonesCfg[0].percent`.
4. `components/quote/QuoteSummaryDesktop.tsx:123` — hardcodes `"10% of one-time + first month + setup"`.
5. `components/quote/QuoteAdjustScreen.tsx:73, 105, 433` — falls back to `?? 10` for `firstMilestonePct` and `"10% of one-time + first month + setup"`.
6. `components/quote/QuoteBuilder.tsx:2848` — renders a fixed `grid-cols-3` for `totals.milestones`.
7. `lib/quote/pricing.test.ts:58–105` — tests assert the 3-part `10 / 30 / 60` split.

## 6. Script Comparison (`workspace-script-current.gs` vs `workspace-script-v3.txt`)

`crm-build/reference/workspace-script-current.gs` is **not present** in the repository; only `crm-build/reference/workspace-script-v3.txt` exists. Prompt 02 will build on `workspace-script-v3.txt` unless Ritesh pastes the live deployed script into `workspace-script-current.gs` first.

## 7. Risks & Questions

- **Missing `workspace-script-current.gs`:** Should we proceed using `workspace-script-v3.txt` as the base in Prompt 02, or do you want to paste the deployed script into `crm-build/reference/workspace-script-current.gs` first?
- **Script suppression of GTM on `/crm`, `/client`, `/q`:** Do you prefer moving public pages into an `app/(marketing)/layout.tsx` route group (zero GTM/pixel HTML ever emitted on CRM/client/q, keeps marketing SSG intact) or guarding inside `app/layout.tsx`?
- **Prompt 00 branch:** `fix/quote-labels` is already pushed for preview and awaiting your review; `feat/crm` does not include it yet until `fix/quote-labels` merges to `main`.
