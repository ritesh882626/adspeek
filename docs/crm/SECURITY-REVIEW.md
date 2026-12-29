# AdsPeek CRM — Security Review

Reviewed against `BLUEPRINT.md` section 9 and `DATA-AND-API.md` section 6.

| Control | Implementation & File | Status |
|---|---|---|
| No passwords/secrets in sheets or client bundle | `lib/crm/env.ts`, `apps-script/Crm.gs`, `app/crm/settings/page.tsx` | Verified (`apps-script/tests/crm-engine.test.ts`) |
| Soft deletes only (`Off` / `Closed` / `Lost`) | `apps-script/Crm.gs` (`crm.project.cancel`, `importUndo`), `app/api/crm/settings/route.ts` | Verified (`lib/crm/connected.test.ts` — `importUndo`, `cancelProject`) |
| Actor + event logging on every write | `apps-script/Crm.gs` (`crmLogEvent_`, `user_()`) | Verified (`apps-script/tests/crm-engine.test.ts`) |
| Marketing trackers & Lenis excluded from `/crm`, `/client`, `/q` | `lib/crm/paths.ts`, `components/MetaPixel.tsx`, `components/layout/SmoothScroll.tsx`, `app/layout.tsx` | Verified (`lib/crm/auth.test.ts` — `isCrmOrPortalPath`) |
| `noindex`, `no-store`, `Referrer-Policy: no-referrer`, `robots.ts` | `app/crm/layout.tsx`, `app/client/layout.tsx`, `app/q/layout.tsx`, `next.config.ts`, `app/robots.ts` | Code checked (headers in `next.config.ts`; live header check pending deploy) |
| Team Google Sign-In (PKCE, state, nonce, `email_verified`, Team Active check, ≤60s re-check) | `app/api/crm/auth/google/route.ts`, `app/api/crm/auth/callback/route.ts`, `lib/crm/auth.ts` | Code checked (live OAuth requires `GOOGLE_CLIENT_ID`/`SECRET` on Preview) |
| Separate `CRM_SESSION_SECRET` (never `SESSION_SECRET`) | `lib/crm/auth.ts` | Verified (`lib/crm/auth.test.ts`) |
| Client OTP (constant reply, salted SHA-256, 10m expiry, 5 tries, script rate limits & daily quota check) | `apps-script/Crm.gs` (`client.code.*`), `app/api/client/code/*` | Verified (`apps-script/tests/crm-engine.test.ts`) |
| Copy mode sends no client OTP or notification emails | `apps-script/Crm.gs` (`client.code.request`, `sendMail_`) | Verified (`lib/crm/connected.test.ts` — `no real email leaves in Copy mode`) |
| Client data scoped strictly to session `clientId` + ≤60s `Client access` re-check | `lib/crm/auth.ts` (`requireClientActor`), `lib/crm/client-portal.ts`, `app/api/client/home/route.ts` | Verified (`lib/crm/client-portal.test.ts`, `apps-script/tests/crm-engine.test.ts`) |
| Private quote links allowlisted (`internalNotes` / `discountNote` never returned) | `apps-script/Crm.gs` (`link.quote.get`), `app/api/q/[token]/route.ts` | Verified (`lib/crm/connected.test.ts` — `private quote link never exposes internalNotes or discountNote`) |
| Unknown script actions refused; `Roles` scope enforced on every list/record | `apps-script/Crm.gs` (`crmHandleTeam_`, `crmHandleClient_`, `crmHandleLink_`) | Verified (`lib/crm/connected.test.ts`, `apps-script/tests/crm-engine.test.ts`) |
| `Origin` header check on all mutating routes | `lib/crm/auth.ts` (`verifySameOrigin`) on all `/api/crm/*`, `/api/client/*`, `/api/q/*` | Verified (`lib/crm/auth.test.ts`) |
| Sample mock logins refused on Vercel & with `sheets` data source | `lib/crm/env.ts` (`isLocalMockAuthAllowed`) | Verified (`lib/crm/auth.test.ts`) |
