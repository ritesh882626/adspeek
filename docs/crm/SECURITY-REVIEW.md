# AdsPeek CRM — Security Review

Reviewed against `BLUEPRINT.md` section 9 and `DATA-AND-API.md` section 6.

| Control | Implementation & File | Status |
|---|---|---|
| No passwords/secrets in sheets or client bundle | `lib/crm/env.ts`, `apps-script/Crm.gs`, `app/crm/settings/page.tsx` (shows `"Set"`/`"Not set"` only) | Verified (grep `.next/static/` = 0 matches) |
| Soft deletes only (`Off` / `Closed` / `Lost`) | `apps-script/Crm.gs` (`crm.project.cancel`, `importUndo`), `app/api/crm/settings/route.ts` | Verified |
| Actor + event logging on every write | `apps-script/Crm.gs` (`crmLogEvent_`, `user_()`) | Verified |
| Marketing trackers & Lenis excluded from `/crm`, `/client`, `/q` | `lib/crm/paths.ts`, `components/MetaPixel.tsx`, `components/layout/SmoothScroll.tsx`, `app/layout.tsx` | Verified (`isCrmOrPortalPath` tests + Playwright) |
| `noindex`, `no-store`, `Referrer-Policy: no-referrer`, `robots.ts` | `app/crm/layout.tsx`, `app/client/layout.tsx`, `app/q/layout.tsx`, `next.config.ts`, `app/robots.ts` (`/q/` keeps `/quote` & `/questions` allowed) | Verified |
| Team Google Sign-In (PKCE, state, nonce, `email_verified`, Team Active check, ≤60s re-check) | `app/api/crm/auth/google/route.ts`, `app/api/crm/auth/callback/route.ts`, `lib/crm/auth.ts` | Code verified (OAuth redirect requires live keys on Preview) |
| Separate `CRM_SESSION_SECRET` (never `SESSION_SECRET`) | `lib/crm/auth.ts` | Verified |
| Client OTP (constant reply, salted SHA-256, 10m expiry, 5 tries, script rate limits & daily quota check) | `apps-script/Crm.gs` (`client.code.*`), `app/api/client/code/*` | Verified in Apps Script tests |
| Client data scoped strictly to session `clientId` + allowlisted fields | `lib/crm/auth.ts` (`requireClientActor`), `lib/crm/client-portal.ts`, `app/api/client/home/route.ts` | Verified (`lib/crm/client-portal.test.ts`) |
| `Origin` header check on all mutating routes | `lib/crm/auth.ts` (`verifySameOrigin`) on all `/api/crm/*`, `/api/client/*`, `/api/q/*` | Verified |
| Sample mock logins refused on Vercel & with `sheets` data source | `lib/crm/env.ts` (`isLocalMockAuthAllowed`) | Verified (`lib/crm/auth.test.ts`) |
