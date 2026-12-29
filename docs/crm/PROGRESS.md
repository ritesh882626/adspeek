# AdsPeek CRM — Progress

Branch: `feat/crm` (from `main` `0830383`, with `fix/quote-labels` merged at `7dfd9b1`)

## Done
- **Prompt 01–07:** Plan, Apps Script engine, CRM frame + Google OAuth, six read-only views, N-part payment plans, leads + 4-step quote builder + `/q/[token]`, payments + delivery stages/checklist/changes.
- **Prompt 08 (Client portal):**
  - Built separate `/client` portal (`app/client/layout.tsx`, `/client/login`, `/client`, `/client/payments`, `/client/files`, `/client/requests`) and `/api/client/*` (`code/request`, `code/verify`, `logout`, `home`).
  - Built allowlisted `buildSafeClientPayload()` in `lib/crm/client-portal.ts` (never leaks internalNotes, discountNote, costs, or other clients' records).
  - Added `lib/crm/client-portal.test.ts` verifying cross-client isolation, single-use OTP, non-approver colleague restriction, and zero internal field leakage (`82/82` tests passing).

## Next Exact Step
- **Prompt 09 (`prompts/09-settings-and-rest.md`):** `/crm/settings`, `/crm/monthly`, `/crm/expenses`, `/crm/reports`, `/api/crm/settings`, `/api/crm/expenses`, `docs/crm/ADD-A-SERVICE.md`, `docs/crm/ADD-A-SYSTEM.md`, plus full lifecycle & data-driven service test.
