# Website inputs → Google Sheet

**Sheet:** [adspeek — Website inputs](https://docs.google.com/spreadsheets/d/1HsFB7Y7G8mFVEGBW7Lid06axqxtMOIDko0ViJOakXkw/edit) (in Ritesh's Google Drive)
**Sheet ID:** `1HsFB7Y7G8mFVEGBW7Lid06axqxtMOIDko0ViJOakXkw`

## Tabs
| Tab | Filled by | Columns |
|---|---|---|
| Leads | `/start` form, audit badge, service/city CTAs | Timestamp, Lead ID, Name, WhatsApp, Email, Brand or website, Services, Goal, Start timing, Message, WhatsApp updates OK, Page, Landing page, UTM source/medium/campaign/content/term, gclid, fbclid, Referrer, Device, **Status**, Owner, Next follow-up, Notes |
| Contact | `/contact` form | Timestamp, Message ID, Topic, Name, Phone, Email, Message, Page, UTM source/medium/campaign, Referrer, Device, **Status**, Owner, Notes |
| Newsletter | footer + blog sign-ups | Timestamp, Email, Page, Source, UTM source, UTM campaign, Status |
| Log | errors and test pings | Timestamp, Type, Result, Detail |

Status is a dropdown: New → Contacted → Call booked → Quote sent → Won / Lost / Spam. Owner, Next follow-up and Notes are for you; the website never writes them.

## One-time setup (Ritesh, about 5 minutes)
1. Open the sheet → **Extensions → Apps Script**.
2. Delete what's in `Code.gs` and paste all of `apps-script/Leads.gs`. Save.
3. **Project Settings (gear) → Script Properties → Add**:
   - `API_TOKEN` = a long random string (e.g. from a password generator, 32+ characters)
   - `NOTIFY_EMAIL` = the email that should get new-lead alerts
4. In the editor choose `testPing` → **Run** → allow the permissions. A row appears in **Log**.
5. **Deploy → New deployment → Web app** → Execute as **Me**, Who has access **Anyone** → Deploy → copy the URL.
6. In Vercel → Project → Settings → Environment Variables (Preview and Production):
   - `LEAD_WEBHOOK_URL` = the web-app URL
   - `LEAD_WEBHOOK_TOKEN` = the same value as `API_TOKEN`
7. Redeploy. Submit the form on the preview site; a row should appear in **Leads**.

After editing `Leads.gs` later: **Deploy → Manage deployments → Edit → Version: New version → Deploy** (the URL stays the same).

## Why a separate sheet from the quote system
The quote system's master sheet handles quotations, proposals and invoices with its own token. Website leads go here so public form traffic never touches billing data. When a lead becomes a client, create the quote from the quote system as usual.
