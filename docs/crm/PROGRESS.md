# AdsPeek CRM — Progress

Branch: `feat/crm` (from `main` `0830383`, with `fix/quote-labels` merged at `7dfd9b1`)

## Done
- **Prompt 01 (Plan and check):** Baseline verified, `docs/crm/PLAN.md` and `docs/crm/PROGRESS.md` created.
- **Prompt 02 (Engine — Google Apps Script):**
  - Created `apps-script/Crm.gs` (no sheet IDs or secrets): all `crm.*`, `client.*`, and `link.*` handlers, `rev` tracking (`getRev_`/`bumpRev_`), optimistic concurrency (`expect` → `CHANGED`), `requestId` idempotency, `Copy`/`Test`/`Live` guards, role+scope checks, OTP rate limits + daily quota check, private quote links, `crmSetupPreview()`, and idempotent `crmSetup()`.
  - Created `apps-script/PATCHES.md` (Patches 1–11 against `workspace-script-v3.txt`) and `docs/crm/SETUP-SCRIPT.md`.
  - Created `apps-script/tests/harness.ts`, `crm-engine.test.ts` (6 tests), and `stress-test.test.ts` (all 10 pass-mark tests from `STRESS-TEST.md`) — `16/16` passing.

## Next Exact Step
- **Prompt 03 (`prompts/03-frame-and-login.md`):** CRM frame (`app/crm/layout.tsx`, `CrmNav`), `CrmData` interface (`lib/crm/data/index.ts`, `mock.ts`, `sheets.ts`), `CRM_ENABLED` 404 gate, Google OAuth + PKCE login (`/crm/login`), `/crm`, `/client`, `/q` tracker exclusion, `robots.ts` `/q/` fix, and tests.

## Decisions & Notes
- Merged `fix/quote-labels` into `feat/crm` per `RUN-ALL.md`.
- `crm-build/reference/workspace-script-current.gs` is missing; built `PATCHES.md` against `workspace-script-v3.txt` and added a "Check every Find this text first" step in `SETUP-SCRIPT.md`.
- Added 3 extra stress-test fixes in `PATCHES.md` (`Design approved` pauses when waiting on payment; `sendMail_` prefers current `Clients.Email`; `mainData_.todo` surfaces silent Content clients from day 10).
