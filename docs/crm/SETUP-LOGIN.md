# AdsPeek CRM — Google Sign-In & Vercel Setup

Follow these steps to enable Google Sign-In for `/crm/login`. Never paste secrets or tokens into chat or commit them to Git.

## 1. Create a Google Cloud OAuth Client
1. Open Google Cloud Console → **APIs & Services → Credentials → Create Credentials → OAuth client ID**.
2. Application type: **Web application** (name: `AdsPeek CRM`).
3. Under **Authorized redirect URIs**, add:
   - Local: `http://localhost:3000/api/crm/auth/callback`
   - Fixed Preview URL: `https://<your-preview-alias>/api/crm/auth/callback`
   - Production: `https://www.adspeek.in/api/crm/auth/callback`
4. Copy the Client ID and Client Secret into your password manager.

## 2. Set Environment Variables in Vercel (Preview first)
Add these server-only environment variables (never prefix any of them with `NEXT_PUBLIC_`):
- `CRM_ENABLED` (`true` on Preview while testing; `false` on Production until Prompt 10 go-live)
- `CRM_DATA_SOURCE` (`sheets` when connected to Google Apps Script, or `mock` locally)
- `CRM_SCRIPT_URL` (Workspace Web App URL)
- `CRM_SCRIPT_TOKEN` (Workspace API token)
- `CRM_SESSION_SECRET` (random string of at least 32 characters; do **not** reuse `SESSION_SECRET`)
- `GOOGLE_CLIENT_ID` (from Step 1)
- `GOOGLE_CLIENT_SECRET` (from Step 1)
- `CRM_OWNER_EMAIL` (your Google email, used if the Team tab is empty)

Keep `APPS_SCRIPT_URL`, `APPS_SCRIPT_TOKEN`, `TEAM_USERS`, and `SESSION_SECRET` untouched on Production.
