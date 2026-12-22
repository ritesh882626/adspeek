# Prompt 02 — Forms → Google Sheet

Read first: `redesign-v4/forms/SHEET-SETUP.md`, `redesign-v4/forms/apps-script/Leads.gs`, `INTERACTIONS.md §11, §12, §1.2`, current `app/api/lead/route.ts`.

The Google Sheet **adspeek — Website inputs** already exists in Ritesh's Drive with tabs Read me, Leads, Contact, Newsletter, Log. The Apps Script in `Leads.gs` receives `{token, type:'lead'|'contact'|'newsletter', ...}` and appends a row by header name.

Do:
1. `lib/v4/forward.ts`: `forwardToSheet(type, payload)` → POST JSON to `process.env.LEAD_WEBHOOK_URL` with `token: process.env.LEAD_WEBHOOK_TOKEN`, `redirect: 'follow'`, 10 s timeout; returns `{ok}`. Apps Script answers 200 with `{ok:false}` on errors, so read the JSON, don't trust the status code alone.
2. Update `app/api/lead/route.ts`: accept the v4 body `{services[], goal, when, note, name, phone, email, website, whatsappOptIn, page, landingPage, utm_*, gclid, fbclid, referrer, device, hp, elapsedMs}` with zod. Phone: normalise Indian numbers to `+91XXXXXXXXXX`; accept any number starting with `+` and 8–15 digits for international. Drop silently (return ok) if `hp` is filled or `elapsedMs < 3000`. Forward with `type:'lead'`. Keep the Meta CAPI `Lead` call (same `event_id` as the browser pixel). Keep the legacy quiz branch working.
3. New `app/api/contact/route.ts` (`type:'contact'`) and `app/api/subscribe/route.ts` (`type:'newsletter'`) with the same validation, honeypot and forwarding.
4. Rate limit each route: 5 requests / minute / IP (in-memory map is fine on Vercel for now).
5. Client helper `lib/v4/track.ts` collects `page`, `landingPage` (first page of the session, stored in sessionStorage), UTM params (stored on first landing), `gclid`, `fbclid`, `referrer`, `device` (mobile/desktop).
6. Add env vars to `.env.example`: `LEAD_WEBHOOK_URL=`, `LEAD_WEBHOOK_TOKEN=`.
7. Test with the Apps Script deployed: submit each form from the dev site and confirm one row lands in the right tab with the right columns. Then send a bad token and confirm the API returns an error the UI shows.

Done when: three forms write to the three tabs, errors show the inline error banner, and nothing breaks on `/quote`.
