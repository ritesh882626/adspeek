# AdsPeek CRM — Final Check Guide for Ritesh

## A. Look first (sample data on this computer — zero setup)

Run this one command in `/Users/ritesh/Downloads/adspeek-build-system`:

```bash
APPS_SCRIPT_URL= APPS_SCRIPT_TOKEN= LEAD_SHEET_URL= LEAD_WEBHOOK_URL= LEAD_WEBHOOK_TOKEN= META_CAPI_TOKEN= NEXT_PUBLIC_META_PIXEL_ID= CRM_ENABLED=true CRM_DATA_SOURCE=mock npm run dev
```

Then open `http://localhost:3000/crm/login` and click any of the **Local sample logins**:
- **Owner (`owner@example.com`):** Full CRM + Settings + **View as** role preview
- **Project lead (`lead@example.com`):** Projects, checklists, designs (no money amounts)
- **Sales (`sales@example.com`):** Own leads & quotes
- **Accounts (`accounts@example.com`):** Payments, expenses, reports
- **Developer (`dev@example.com`):** Assigned projects & build checklist only
- **Client portal:** Open `http://localhost:3000/client/login`, enter `rohan@example.com`, and type code `123456` (also visible in `/crm/dev` → **Dev email outbox**).

*(Sample logins work ONLY when `CRM_DATA_SOURCE=mock` and the server is running locally — they are blocked in Vercel builds and with `sheets`.)*

---

## B. Ten-minute test (click through locally)

1. Sign in as **Owner** at `/crm/login` → see `/crm` **Today** list and role metrics.
2. Open `/crm/leads` → click `TL0001` (**LoomCraft Studio**) → log a WhatsApp note → click **Create quote from lead**.
3. In `/crm/quotes/new`, pick **Growth store package**, set a **Two parts** or **Custom 40/60** payment plan, and click **Create quote & private link**.
4. Open the generated `/q/...` link → review scope, payment schedule, and agreement → type your name, tick the box, and click **Accept & sign**.
5. Open `/crm/payments` → select an unpaid part → click **Preview & record payment** → confirm.
6. Open `/crm/projects/TESTQ-2026-0002` → toggle a checklist item, add a **Paid extra** change request, and click **Draft missing-items email**.
7. Open `/crm/settings` → add a service (e.g. `TEST SEO audit`) and verify it appears in `/crm/quotes/new` with no code change.
8. Open `/client/login` → sign in as `rohan@example.com` with `123456` → mark a to-do item `"I've added this"` and view payments.

---

## C. Connect to Google Sheets & Google Sign-In

1. **Apps Script:** Follow [SETUP-SCRIPT.md](file:///Users/ritesh/Downloads/adspeek-build-system/docs/crm/SETUP-SCRIPT.md) (`apps-script/Crm.gs` + `apps-script/PATCHES.md`). Run `crmSetupPreview()`, then `crmSetup()`. Keep `Rules → Mode` on **Copy** first.
2. **Google Sign-In:** Follow [SETUP-LOGIN.md](file:///Users/ritesh/Downloads/adspeek-build-system/docs/crm/SETUP-LOGIN.md) to add OAuth redirect URIs for localhost, Preview, and `www.adspeek.in`.
3. **Document templates:** Follow [SETUP-DOCUMENTS.md](file:///Users/ritesh/Downloads/adspeek-build-system/docs/crm/SETUP-DOCUMENTS.md) to replace fixed 10/30/60 cells with `{{pay1_*}}`–`{{pay6_*}}`.
4. **Vercel Preview variables (names only — never paste values in chat):**
   `CRM_ENABLED`, `CRM_DATA_SOURCE`, `CRM_SCRIPT_URL`, `CRM_SCRIPT_TOKEN`, `CRM_SESSION_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `CRM_OWNER_EMAIL`.
   Also set Preview `APPS_SCRIPT_URL` and `APPS_SCRIPT_TOKEN` to the Workspace script for testing Prompt 05 quotes.

---

## D. Check with real sheets

1. With `Mode = Copy`, run `npm run crm:compare` and check that counts and rupee totals match the sheets.
2. Switch Workspace `Mode` to **Test** and run one `TEST` client end-to-end (lead → quote → `/q/[token]` → payment → checklist → handover) on desktop and phone.

---

## E. Go live

Follow [GO-LIVE.md](file:///Users/ritesh/Downloads/adspeek-build-system/docs/crm/GO-LIVE.md) step by step after giving written approval. Also review [SECURITY-REVIEW.md](file:///Users/ritesh/Downloads/adspeek-build-system/docs/crm/SECURITY-REVIEW.md) and the 6 role guides under `docs/crm/guides/`.

---

## F. Honest list

- **Tested locally with mock data & fake Google services only:** All `150/150` Vitest tests (`17/17` files, including `28/28` in `lib/crm/connected.test.ts`, `22/22` in `lib/crm/connected-2.test.ts`, `16/16` in `lib/crm/connected-3.test.ts`, `7/7` engine tests, `10/10` stress-test pass marks), `npm run typecheck`, `npm run build`, and `npm run crm:pages` (`85/85` production routes across all 5 team roles, client portal, and `/q/demo-kora-link`) passed locally with zero console errors. Desktop (`1440px`) and mobile (`390px`) screenshots are saved in `docs/crm/screens/`.
- **Not yet tested against live Google Sheets / live Google OAuth:** Because we did not touch `.env.local` or live sheets, live `Crm.gs` execution, `crmSetup()`, real Google OAuth sign-in, and real sheet comparison (`npm run crm:compare` against `sheets`) remain for you to verify in Preview (`Copy` / `Test` mode).
- **`workspace-script-current.gs`:** Was not present in `crm-build/reference/`; patches were written against `workspace-script-v3.txt` and verified against `apps-script/PATCHES.md` via `apps-script/tests/harness.ts`. Check every "Find this" snippet in `PATCHES.md` before applying to your live script.
