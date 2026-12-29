# AdsPeek CRM — Go-Live Checklist

Run these steps **in order** only after Ritesh gives written approval.

1. **Back up both sets of sheets:** Run `backup_()` in Apps Script and verify today's backup folder in Google Drive (includes `delivery`).
   - *Rollback:* Restore from Drive copies.
2. **Correct the stage of the 4 current clients** in the Workspace `Projects` tab (Shrichitt Ayurveda, The Taste Company, Oh My Kaju, Lumeora).
   - *Rollback:* Edit the cell back.
3. **Clear TEST records:** Run `clearTests()` in Apps Script (removes `TEST*` and `TL*` rows only).
   - *Rollback:* Cannot restore deleted test rows; safe because no real records are touched.
4. **Preview and run client import:** Run `importPreview()`, review every row, then run `importRun()`.
   - *Rollback:* Run `importUndo()` to mark `OLD-*` rows `Off`.
5. **Point website quote variables to Workspace (Vercel Preview → Production):** Set `APPS_SCRIPT_URL`, `APPS_SCRIPT_TOKEN` to Workspace, and set `CRM_ENABLED=true`, `CRM_DATA_SOURCE=sheets`, `CRM_SCRIPT_URL`, `CRM_SCRIPT_TOKEN`, `CRM_SESSION_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `CRM_OWNER_EMAIL`.
   - *Rollback:* Revert Vercel env vars and redeploy.
6. **Run `goLive()` in Apps Script:** Stops automatically if `reconcile_()` finds any total mismatch.
   - *Rollback:* Set `Rules → Mode` back to `Copy` or `Test`.
7. **Merge `feat/crm` into `main` and deploy to production.**
   - *Rollback:* Redeploy previous Vercel production deployment.
8. **Make 1 real small lead and quote** to verify live creation and `/q/[token]`.
9. **Give portal access to 1 friendly client first**, verify login + checklist + upload folder, then invite remaining clients.
   - *Note:* Emails already sent cannot be unsent.
10. **Switch `/quote` & `/quote/team` over** following `QUOTE-MIGRATION.md` (ask Ritesh whether `/quote` uses `request` or `calculator` mode first).
11. **Set the older 5 Google Sheets to view-only** for all team members.
