# AdsPeek CRM — Progress

Branch: `feat/crm` (from `main` `0830383`, with `fix/quote-labels` merged at `7dfd9b1`)

## Done
- **Prompt 01–05:** Plan, Apps Script engine + stress tests, CRM frame + Google OAuth + tracker isolation, six read-only screens, N-part payment plans + document placeholders.
- **Prompt 06 (Leads, CRM Quote Builder, & Private Link `/q/[token]`):**
  - Added `/api/crm/leads`, `/api/crm/quotes`, `/api/crm/quotes/link`, `/api/q/[token]`.
  - Built `/crm/quotes/new` (`CrmQuoteBuilder.tsx`): 4-step builder (Who, What, Price & payment, Check & send) reading services from `settings`, keeping all items on revise, locking existing items on upgrade, splitting `(oneTime + setup)` only, and routing > sales limit to Owner.
  - Built `LeadActionsClient.tsx` on `/crm/leads/[id]` (status, Lost/Junk reason, WhatsApp/call notes, Create quote from lead).
  - Built `app/q/layout.tsx`, `app/q/[token]/page.tsx`, `QuoteAcceptClient.tsx` (agreement preview, exact version check, typed name + email + tick box).
  - Added `lib/crm/quote-migration.test.ts` verifying Faults 1–3 (`17`-item revise, clean reset, monthly excluded from payment split).

## Next Exact Step
- **Prompt 07 (`prompts/07-money-and-delivery.md`):** Record payments (multi-part, reversing entries, confirmation preview), project stage steps + Owner override + cancel/refund, checklist updates, design versions, change requests, missing-items draft email, WhatsApp notes, and `STRESS-TEST.md` check.
