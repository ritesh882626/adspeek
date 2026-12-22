# Routes (v4)

Keep existing URLs where they already rank. New routes are marked **new**.

| Page | Route | Design | Data |
|---|---|---|---|
| Home | `/` | 01-home | `content/site.ts`, `content/services.json` |
| Services overview | `/services` | 02-services | `content/services.json` |
| Shopify stores | `/shopify-development` | 03-service-shopify | `content/services.json › shopify` |
| App development | `/applications` | 04-service-apps | `› apps` |
| Performance marketing | `/performance-marketing` | 05-service-marketing | `› marketing` |
| Automation & tracking | `/automation` | 06-service-automation | `› automation` |
| Our work | `/work` | 07-work | `content/case-studies.json` (placeholders until real projects) |
| Case study | `/work/[slug]` | article layout (12) | `content/case-studies.json` |
| About | `/about` | 08-about | inline |
| Locations | `/locations` | 09-locations | `data/cities.ts` (all cities) |
| City page | `/shopify-development/[city]` | 10-city-template | `data/cities.ts` + `redesign-v4/content/cities/cities-v4.ts` |
| Blog list | `/guides` (nav label "Blog") | 11-blog | `content/guides/*.mdx` |
| Blog article | `/guides/[slug]` | 12-blog-article | mdx frontmatter + body |
| Start a project | `/start` | 13-start-a-project | form → `/api/lead` |
| Contact | `/contact` | 14-contact | form → `/api/contact` |
| Quote builder | `/quote` | unchanged | keep live, **remove from nav** (no prices on the public site) |
| Privacy, Terms, 404 | existing | restyle with v4 tokens | |

API routes
| Route | Method | Body | Goes to |
|---|---|---|---|
| `/api/lead` | POST | see INTERACTIONS §11 | Apps Script → Sheet tab **Leads**; Meta CAPI `Lead` |
| `/api/contact` (**new**) | POST | `{type:'contact', topic, name, phone, email, message, page, utm_*}` | Sheet tab **Contact** |
| `/api/subscribe` (**new**) | POST | `{type:'newsletter', email, page, source}` | Sheet tab **Newsletter** |

Env (Vercel): `LEAD_WEBHOOK_URL` (Apps Script web-app URL), `LEAD_WEBHOOK_TOKEN` (same as Script property `API_TOKEN`), `NEXT_PUBLIC_WHATSAPP_NUMBER=918796279223`, existing Meta vars.
Every server route adds `token: LEAD_WEBHOOK_TOKEN` to the JSON before forwarding; the token never reaches the browser.
