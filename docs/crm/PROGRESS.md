# AdsPeek CRM — Progress

Branch: `feat/crm` (from `main` `0830383`, with `fix/quote-labels` merged at `7dfd9b1`)

## Done
- **Prompt 01–04:** Plan, Apps Script engine + stress tests, CRM frame + Google OAuth + tracker isolation, six read-only screens + `npm run crm:compare`.
- **Prompt 05 (Flexible N-part payment plans):**
  - Updated `lib/quote/catalogue-types.ts` (`paymentPlans`, `normalPlan` optional alongside `milestones`), `lib/quote/workspace.ts` (`computePaymentSchedule` matching `buildPayments_` rounding), and `lib/quote/pricing.ts` (`getMilestones` N-part support).
  - Updated `components/quote/QuoteTermsScreen.tsx` (quick `1 payment`, `2 parts`, `3 parts`, `Custom` buttons) and `QuoteBuilder.tsx` (`auto-fit` payment milestones grid).
  - Added `docs/crm/SETUP-DOCUMENTS.md` listing the exact `{{pay1_*}}`–`{{pay6_*}}` placeholders for Proposal & Quotation v3 templates.
  - Added `lib/quote/payment-plans.test.ts` testing all 7 scenarios from `DATA-AND-API.md` section 7 + Apps Script `buildPayments_` parity.

## Next Exact Step
- **Prompt 06 (`prompts/06-sales-actions.md`):** Leads write actions, `/crm/quotes/new` 4-step builder (with failing tests for migration faults 1–3 first), discount approval, private link `/q/[token]`, and agreement acceptance.
