# AdsPeek Workspace — Apps Script Setup (`Crm.gs`)

Follow these steps in order. Do not change `Mode` away from `Copy` until Ritesh is ready to test.

1. **Check every "Find this" text first**
   - Open your deployed AdsPeek Workspace Apps Script project.
   - Before editing anything, search for every **"Find this"** snippet in `apps-script/PATCHES.md` (Patches 1–16).
   - If any snippet differs from your live script, stop and compare before replacing.

2. **Save a rollback copy**
   - Copy your current script files to a safe local backup, and note the current **Web app deployment version number** (Manage deployments).

3. **Back up the Workspace spreadsheets**
   - Run `backup_()` once or make manual Drive copies of the Workspace spreadsheets (including Delivery).

4. **Set Script Properties (Project Settings → Script Properties)**
   - Ensure `API_TOKEN` is set.
   - Add `DELIVERY_SHEET_ID` with your Delivery spreadsheet ID (never commit this ID to Git).
   - Optionally add `CRM_OWNER_EMAIL` (defaults to your Google account email when `Team` is empty).

5. **Add `Crm.gs` and apply `PATCHES.md`**
   - Create a new script file named `Crm.gs` in the Apps Script project and paste the contents of `apps-script/Crm.gs`.
   - Apply Patches 1–16 from `apps-script/PATCHES.md` to the main script file.

6. **Preview and run setup**
   - Select `crmSetupPreview` in the Apps Script toolbar and click **Run**. Read the Execution Log to verify which tabs, columns, seed rows, and triggers will be added (nothing is written).
   - Select `crmSetup` and click **Run**. It is safe to run twice; it creates missing tabs/columns, seeds `Roles`, `Systems`, `Service steps`, and adds you to `Team` without overwriting existing data.

7. **Deploy a new version of the same Web App**
   - Click **Deploy → Manage deployments → Edit (pencil) → New version → Deploy**.
   - Keep the existing Web App URL unchanged.

8. **Keep Mode on `Copy`**
   - Verify `Rules → Mode` is still `Copy` (reads work; writes return `COPY_MODE`). Switch to `Test` only when running `TEST` quotes/projects.
