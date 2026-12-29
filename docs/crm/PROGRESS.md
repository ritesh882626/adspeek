# AdsPeek CRM — Progress

Branch: `feat/crm` (from `main` `0830383`, with `fix/quote-labels` merged at `7dfd9b1`)

## Done
- **Prompt 01–03:** Plan, Apps Script engine + stress tests, CRM frame + Google OAuth + tracker isolation.
- **Prompt 04 (Read-only CRM):**
  - Built 6 read-only views + detail pages: `/crm` (Overview + Owner-only `"View as"` role switch), `/crm/leads` + `[id]`, `/crm/quotes` + `[no]`, `/crm/clients` + `[id]`, `/crm/payments`, `/crm/projects` + `[no]` (with `Checklist`, `Changes`, `Payments` tabs).
  - Search, status filters, tabs, and pagination synced in URL (`FilterBar.tsx`).
  - Server-computed totals excluding `Replaced` quotes, and role-based money hiding (`Project lead`, `Developer`).
  - Added `scripts/crm-compare.mjs` (`npm run crm:compare`) printing counts and rupee totals only (zero PII).

## Next Exact Step
- **Prompt 05 (`prompts/05-payment-plans.md`):** N-part payment plans in `catalogue-types.ts`, `pricing.ts`, `QuoteTermsScreen.tsx`, `QuoteBuilder.tsx`, `QuoteSummaryDesktop.tsx`, `QuoteAdjustScreen.tsx`, plus 7-case payment plan tests and `STRESS-TEST.md` check.
