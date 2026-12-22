# adspeek.in v4 — Handover Guide

## 1. What Was Built
- **Design System & Layout:** `app/tokens.css`, `tailwind.config.ts`, `app/layout.tsx` (`Anton`, `Inter Tight`, `Inter`), `components/icons/*`, `components/v4/ui/*`, `components/v4/layout/{Header,Footer,SiteShellV4}`.
- **Pages:**
  - `/` (`app/page.tsx`) — 12-section Home page (`components/v4/home/*`)
  - `/services` (`app/services/page.tsx`) & 4 service routes (`/shopify-development`, `/applications`, `/performance-marketing`, `/automation` via `components/v4/service/ServicePage.tsx` + `content/v4/services.ts`)
  - `/work` & `/work/[slug]` (`content/case-studies.json` + `components/v4/work/WorkGrid.tsx`)
  - `/about` (`app/about/page.tsx`)
  - `/locations` (`app/locations/page.tsx` + `components/v4/locations/LocationsBoards.tsx`) & `/shopify-development/[city]` (26 cities across `data/cities.ts` + `data/cities-v4.ts`)
  - `/guides`, `/guides/[slug]`, `/guides/[slug]/opengraph-image`, `/guides/rss.xml` (`lib/guides.ts`, `content/guides/*.mdx`)
  - `/start` (`StartFormV4.tsx` → `/api/lead`), `/start/legacy` (old quiz, `noindex`), `/contact` (`ContactFormV4.tsx` → `/api/contact`), Footer/Blog newsletter (→ `/api/subscribe`)
  - Restyled `/privacy-policy`, `/terms`, `app/not-found.tsx`
  - Preserved untouched: `/quote`, `/quote/team`, `/api/quote/*`, `/api/inquiry`

## 2. How to Edit Common Items
- **Phone, Email, Office, Reply Time, Reviews:** Edit `content/site.ts`. WhatsApp number uses `NEXT_PUBLIC_WHATSAPP_NUMBER` (`918796279223`).
- **Add a City:** Add an entry to `CITIES_V4` in `data/cities-v4.ts` and add its slug to `CITY_ORDER` in `data/cities.ts` and `LOCATION_ORDER` in `data/cities-v4.ts`.
- **Add a Blog Post:** Add a `.mdx` file in `content/guides/` matching the existing frontmatter (`title`, `slug`, `description`, `category`, `service`, `featured`, `readMinutes`, `date`, `author`, `faq`).
- **Publish a Case Study:** Replace a placeholder entry in `content/case-studies.json` with real client details and photos, then set `"published": true`.

## 3. Google Sheet & Environment Variables
1. Follow `redesign-v4/forms/SHEET-SETUP.md` to deploy `redesign-v4/forms/apps-script/Leads.gs` on **adspeek — Website inputs**.
2. Set `LEAD_WEBHOOK_URL` and `LEAD_WEBHOOK_TOKEN` in Vercel Environment Variables (Preview + Production).
