# AdsPeek CRM — Final Check Guide for Ritesh

This file grows as Prompts 02–10 are built. Read **Part A** first to preview everything locally with sample data (zero Google/Vercel setup needed).

---

## A. Look first (local sample data — no setup needed)
*(Completed after Prompt 03/10)*

## B. Ten-minute test
*(Completed after Prompt 10)*

## C. Connect to Google Sheets & Google Sign-In
- **Apps Script:** See [SETUP-SCRIPT.md](file:///Users/ritesh/Downloads/adspeek-build-system/docs/crm/SETUP-SCRIPT.md) for pasting `apps-script/Crm.gs` and applying `apps-script/PATCHES.md`.
- **Google Sign-In & Vercel Preview variables:** See [SETUP-LOGIN.md](file:///Users/ritesh/Downloads/adspeek-build-system/docs/crm/SETUP-LOGIN.md). Names only: `CRM_ENABLED`, `CRM_DATA_SOURCE`, `CRM_SCRIPT_URL`, `CRM_SCRIPT_TOKEN`, `CRM_SESSION_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `CRM_OWNER_EMAIL`. Mode stays on `Copy`, then `Test`.
- **Document templates:** See [SETUP-DOCUMENTS.md](file:///Users/ritesh/Downloads/adspeek-build-system/docs/crm/SETUP-DOCUMENTS.md) to replace fixed 10/30/60 rows with `{{pay1_*}}`–`{{pay6_*}}`.

## D. Check with real sheets
*(Completed after Prompt 10)*

## E. Go live
*(Link to `docs/crm/GO-LIVE.md` added in Prompt 10)*

## F. Honest list
- **Apps Script (`apps-script/Crm.gs`, `apps-script/PATCHES.md`):** Tested in Node `vm` against `crm-build/reference/workspace-script-v3.txt` with fake Google services (`16/16` engine & stress-test pass marks). Not yet pasted into or tested against the live Google Apps Script deployment.
- **`workspace-script-current.gs`:** Not present in `crm-build/reference/`; patches were authored against `workspace-script-v3.txt`. Check every "Find this" snippet before editing your live script.
