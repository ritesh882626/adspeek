# New CRM: progress

Next step: Complete (`docs/crm2/FINAL.md`)

## Done
- Server installed (`fab8241`)
- Part 1: Frame, login, CSS (`app/crm2/crm2.css`), UI primitives (`components/crm2/ui/`), and 6 role Overviews (`e9e8014`, 82/82 checks pass)
- Part 2: Leads summary, people list & filters, person drawer, add lead, bulk CSV upload, outreach email, companies list & detail, find people (`2d3c1dd`, 109/109 checks pass)
- Part 3: Quotes list, builder/editor, detail, public quote page `/q2/[token]/`, clients list, older client drawer, client detail (`8eb9439`, 97/97 checks pass)
- Part 4: Projects list, board, monthly work, project detail, tasks (`a637051`, 89/89 checks pass)
- Part 5: Payments to collect & received, record payment drawer, printable invoice, expenses, reports (`0e20114`, 90/90 checks pass)
- Part 6: Settings (`/crm2/settings/*`) & Client Portal (`/client2/*`) (`15bac95`, 131/131 checks pass)
- Full verification: `npm run crm2:check` (302/302), `npx vitest run` (476/476), `npm run build` (113–121 kB First Load JS), `node scripts/crm2-screens.mjs all` (598/598)

## Decisions
- Scoped `.c2` CSS in `app/crm2/crm2.css` with `@media (max-width: 760px)` for mobile layout and fixed bottom nav bar.
- Mapped internal role keys (`super_admin`, `project_lead`, etc.) to plain English labels in `Frame.tsx`.
- Added client-safe `components/crm2/constants.ts` for shared enums (`STAGES`, `SOURCES`, `PROJECT_STAGES`).
- Added `NoAccess` and `app/crm2/(in)/error.tsx` so restricted roles get a clean "Your role cannot open this page" response.

## Blocked

## For Claude
- Review `docs/crm2/FINAL.md` and `feat/crm-v2` before enabling `CRM2_ENABLED=true` or switching email mode to Live.
