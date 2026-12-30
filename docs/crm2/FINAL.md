# AdsPeek CRM v2 — Final Summary

Branch: `feat/crm-v2`  
Date: 2026-12-30

## Done
All 6 parts of CRM v2 (`app/crm2/`, `app/client2/`, `app/q2/`, `components/crm2/`) are built, verified, and committed on `feat/crm-v2`:

1. **Part 1 — Frame, login, UI primitives, and 6 role Overviews (`e9e8014`)**
   - Scoped CSS in `app/crm2/crm2.css` under `.c2` using `--font-body` (Inter) and `--font-ui` (Inter Tight), no Tailwind.
   - Login (`/crm2/login/`), shell (`Frame.tsx`) with role-filtered sidebar, mobile bottom nav + "More" sheet, live search, bell notices, account/role switcher, and 25s pulse polling.
   - Shared UI primitives in `components/crm2/ui/` (`useList`, `useSave`, `usePulse`, `useDraft`, `Toast`, `Drawer`, `Table`, `Pager`, `Empty`, `Loading`, `Failed`, `Stage`, `SourceLogo`, `Money`, `Day`, `Avatar`, `ErrorBanner`).
   - All 6 role Overviews (`OvOwner`, `OvSales`, `OvFind`, `OvLead`, `OvDev`, `OvAccounts`).
2. **Part 2 — Leads & Find people (`2d3c1dd`)**
   - `/crm2/leads/`, `/crm2/leads/people/` (multi-facet filters, mobile filter sheet, bulk actions, CSV export, undo delete), `/crm2/leads/companies/`, `/crm2/leads/companies/[id]/`, `/crm2/find/`.
   - Drawers: Person (`LvLead` with inline editing, notes with draft, quotes, history), Add Lead (`ALREADY_THERE` link), Bulk CSV Upload (4-step parser, batch upload of 200 with retry & undo), and Outreach Email (`people.email`).
3. **Part 3 — Quotes, public quote page, Clients (`8eb9439`)**
   - `/crm2/quotes/`, `/crm2/quotes/new/` (auto-save, discount approval rules, custom & preset payment parts, Step 2 send), `/crm2/quotes/[id]/`.
   - Public `/q2/[token]/` (accept with double-press safety, ask for change, expired/replaced/closed/missing link states).
   - `/crm2/clients/`, `/crm2/clients/[id]/` (projects, payments, quotes, notes, history, logins, edit), and Older Client 3-step drawer (`?older=1`).
4. **Part 4 — Projects, Monthly work, Tasks (`a637051`)**
   - `/crm2/projects/` (list & keyboard/drag-and-drop board with `?as=board`, new project drawer), `/crm2/projects/monthly/` (5-step monthly tracker), `/crm2/projects/[id]/` (stage line, move stage with payment gate handling, tasks, content/launch checklists, designs, client asks, settings, message client), `/crm2/projects/tasks/` (mine/all + task drawer).
5. **Part 5 — Payments, Printable Invoice, Expenses, Reports (`0e20114`)**
   - `/crm2/payments/`, `/crm2/payments/received/` (batch invoice send, cancel payment), Record Payment drawer (`?record=1`, advance application, duplicate-payment confirmation).
   - Printable A4 invoice at `/crm2/payments/invoice/[number]/` and `/client2/invoice/[number]/`.
   - `/crm2/expenses/` (month/category filters, add/edit/delete with undo) and `/crm2/reports/` (6-month In/Out/Kept chart + table, cost per client, team table, CSV export).
6. **Part 6 — Settings & Client Portal (`15bac95`)**
   - `/crm2/settings/{team,access,prices,emails,history,deleted}/` (super_admin only; Test mode banner without Live mode toggle).
   - `/client2/{login,/,design/[id],payments,files,invoice/[number]}/` (OTP email login, project switcher, design approval, change requests, payment claims, Drive folder, zero "CRM" wording).

## Verification Results
- `npm run crm2:check`: **302 / 302** tests passed, `tsc --noEmit` 0 errors.
- `npx vitest run`: **476 / 476** tests passed across 21 test files.
- `npm run build`: clean production build; all `/crm2/*`, `/client2/*`, and `/q2/*` routes have First Load JS **113–121 kB** (under 200 kB).
- `node scripts/crm2-screens.mjs all`: **598 right, 0 wrong** across desktop (1440px) and mobile (365px), all roles, and end-to-end flows. Screenshots saved in `.crm2-local/shots/`.

## Decisions
- Scoped all CRM v2 styles under `.c2` in `app/crm2/crm2.css` with `@media (max-width: 760px)` for mobile layout and fixed bottom nav bar.
- Created client-safe `components/crm2/constants.ts` for shared enums (`STAGES`, `SOURCES`, `PROJECT_STAGES`) so client components never pull server modules.
- Added `NoAccess` and `app/crm2/(in)/error.tsx` so restricted roles see `"Your role cannot open this page"`.
- Left Live email mode disabled in UI (`EmailsClient.tsx`) per brief.

## Blocked
- None.

## For Claude / Next
- Merge or test `feat/crm-v2` on a preview environment with `CRM2_ENABLED=true`, and switch email mode from `Test` to `Live` in DB/settings when ready to go live.
