# AdsPeek CRM — Progress

Branch: `feat/crm` (from `main` `0830383`, with `fix/quote-labels` merged at `7dfd9b1`)

## Done (Prompts 01–10 Complete)
- **01:** Plan (`docs/crm/PLAN.md`), baseline check.
- **02:** `apps-script/Crm.gs`, `PATCHES.md`, `SETUP-SCRIPT.md`, `apps-script/tests/` (`16/16` engine & stress tests).
- **03:** CRM frame, `CrmData` (`mock.ts` + `sheets.ts`), Google PKCE OAuth, `CRM_ENABLED` 404 gate, tracker isolation, `SETUP-LOGIN.md`.
- **04:** Six read-only screens + detail views + `npm run crm:compare`.
- **05:** N-part payment plans + `buildPayments_` parity tests + `SETUP-DOCUMENTS.md`.
- **06:** Leads actions, `/crm/quotes/new` 4-step builder, `/q/[token]` approval, migration fault 1–3 tests.
- **07:** Payment recording, project stages/checklist/design/changes/WhatsApp/cancel/refund.
- **08:** Separate `/client` portal, OTP login, allowlisted payloads, security tests.
- **09:** `/crm/settings`, `/crm/monthly`, `/crm/expenses`, `/crm/reports`, `ADD-A-SERVICE.md`, `ADD-A-SYSTEM.md`, full lifecycle test.
- **10:** `importPreview`/`importRun`/`importUndo` in `Crm.gs`, `SECURITY-REVIEW.md`, `GO-LIVE.md`, 6 guides in `docs/crm/guides/`, `FINAL-CHECK.md` (Parts A–F), Playwright 1440/390/365 verification.
- **Fix Round 2:** Rebuilt CRM & Client screens against `screens-v2/`, fixed `DataTable`/money/access/pause/dormant/extra-round rules, `ACTIONS.md`, `SCREENS-CHECK.md`, `connected-2.test.ts` (`22/22`).
- **Fix Round 3:** Exact 83-row `service-steps.json` checklist + `Match item name` + launch-blocking gate + auto-tick (steps 20 & 26), single `Main approver` + `Viewer` colleague access, complete write-scope checks, Owner-only capped refunds, `mode` removed from Settings + payment plan validation, quote refund rule & `ClientHome` waiting box, Overview silent panel + `crm.request.reply` close flow, `connected-3.test.ts` (`16/16`).

## Not Done (Requires Ritesh)
- Applying `apps-script/Crm.gs` + `PATCHES.md` in Google Apps Script, configuring Google OAuth & Vercel Preview env vars, and running `GO-LIVE.md`.
