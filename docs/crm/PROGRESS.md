# AdsPeek CRM — Progress

Branch: `feat/crm` (from `main` `0830383`, with `fix/quote-labels` merged at `7dfd9b1`)

## Done
- **Prompt 01 (Plan and check):** Baseline verified, `docs/crm/PLAN.md` and `docs/crm/PROGRESS.md` created.
- **Prompt 02 (Engine — Google Apps Script):** `apps-script/Crm.gs`, `apps-script/PATCHES.md`, `docs/crm/SETUP-SCRIPT.md`, and `apps-script/tests/` (`16/16` tests passing).
- **Prompt 03 (Frame, data layer & team sign-in):**
  - `lib/crm/data/` (`types.ts`, `mock.ts`, `sheets.ts`, `index.ts`) with Zod validation, 25s timeout, 1 read retry / idempotent write retry, 10s pulse cache, scoped list caching.
  - Tracker isolation (`lib/crm/paths.ts`, `MetaPixel.tsx`, `SmoothScroll.tsx`, `app/layout.tsx`, `app/page.tsx`, `app/robots.ts` with `/q/` trailing slash, `next.config.ts` `no-store` + `no-referrer`).
  - `lib/crm/auth.ts` (`jose` + `CRM_SESSION_SECRET`, Google OAuth + PKCE, `requireActor`, `requireTeamSession`, `verifySameOrigin`), `middleware.ts` (`CRM_ENABLED` 404 gate), `/api/crm/auth/*`, `/api/crm/pulse`.
  - CRM UI frame (`app/crm/layout.tsx`, `components/crm/CrmShell.tsx`, `components/crm/ui.tsx`), `/crm/login` (`TeamLoginClient.tsx`), `/crm/dev` (`CrmDevShowcase.tsx`), `docs/crm/SETUP-LOGIN.md`, and `lib/crm/auth.test.ts` (`6/6` tests passing).

## Next Exact Step
- **Prompt 04 (`prompts/04-read-only.md`):** Six read-only screens (`/crm`, `/crm/leads` + `[id]`, `/crm/quotes` + `[no]`, `/crm/clients` + `[id]`, `/crm/payments`, `/crm/projects` + `[no]`) with live/mock `CrmData`, server-side role/scope filtering, and desktop/mobile responsive checks.

## Decisions & Notes
- Kept marketing pages in place and guarded trackers by whole path parts (`isCrmOrPortalPath`) per `RUN-ALL.md`.
- `Inter` is already loaded by root `app/layout.tsx`; `app/crm/layout.tsx` loads `JetBrains_Mono` only for CRM.
