# AdsPeek CRM — Progress

Branch: `feat/crm` (from `main` `0830383`, with `fix/quote-labels` merged at `7dfd9b1`)

## Done
- **Prompt 01–08:** Plan, Apps Script engine, CRM frame + Google OAuth, six read-only views, N-part payment plans, leads + 4-step quote builder + `/q/[token]`, payments + delivery actions, `/client` portal + security tests.
- **Prompt 09 (Settings, services, monthly, expenses & reports):**
  - Built `/crm/settings` (`SettingsClient.tsx`, `/api/crm/settings`) for Services, Payment plans, Team (cannot turn off last active Owner), Systems, Health & secret status (`Set`/`Not set` only).
  - Built `/crm/monthly`, `/crm/expenses` (`ExpensesClient.tsx`, `/api/crm/expenses`), `/crm/reports` (data-driven service revenue & profit per project).
  - Added `docs/crm/ADD-A-SERVICE.md` and `docs/crm/ADD-A-SYSTEM.md`.
  - Added `lib/crm/full-lifecycle.test.ts` verifying no-code `"TEST SEO audit"` addition + 40/60 quote + acceptance + expense (`83/83` tests passing).

## Next Exact Step
- **Prompt 10 (`prompts/10-import-and-go-live.md`):** Import functions (`importPreview`, `importRun`, `importUndo` in Apps Script), `docs/crm/SECURITY-REVIEW.md`, `docs/crm/GO-LIVE.md`, 6 simple-English role/client guides (`docs/crm/guides/`), `docs/crm/FINAL-CHECK.md` (Parts A–F), Playwright 1440/390/365 checks, and final `feat/crm` verification + push.
