# AdsPeek CRM — Progress

Branch: `feat/crm` (from `main` `0830383`, with `fix/quote-labels` merged at `7dfd9b1`)

## Done
- **Prompt 01–06:** Plan, Apps Script engine + stress tests, CRM frame + Google OAuth, six read-only screens, N-part payment plans, leads actions, 4-step quote builder, `/q/[token]`.
- **Prompt 07 (Money and delivery):**
  - Added `/api/crm/payments` (single/multi-part transfer, reversing entry with reason, overpayment refused) and `PaymentsActionClient.tsx` with confirmation preview.
  - Added `/api/crm/projects` (fixed stage order, Owner override & cancel/refund, checklist toggles, design versions, change requests, WhatsApp notes) and `ProjectActionsClient.tsx` with launch readiness indicator and editable missing-items email draft.
  - Added `lib/crm/delivery-and-money.test.ts` (`78/78` tests passing).

## Next Exact Step
- **Prompt 08 (`prompts/08-client-portal.md`):** Separate `/client` portal (`app/client/layout.tsx`, `/client/login`, `/client`, `/client/payments`, `/client/files`, `/client/requests`, `/api/client/*`) + allowlisted client responses + full client security tests.
