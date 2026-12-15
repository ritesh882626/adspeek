# SEO and AI-search crawlability

- Static generation (SSG/ISR) for every public page. View-source must show the full text, headings, FAQ and links.
- One `<h1>` per page. The answer to the page's main question sits in its first 2–3 sentences, under a heading that matches the question.
- URLs follow `docs/SEO-PLAN.md`: `/services/<service>/`, `/guides/<hub>/<question>/`, `/locations/<city>/`, `/tools/<tool>/`, `/work/<client>/`. Lowercase, hyphenated, trailing slash, one canonical per page. `bangalore → bengaluru`, `gurgaon → gurugram` as 301s.
- Metadata via Next.js `generateMetadata`: unique title (≤ 60 chars) and description (≤ 155 chars), canonical, Open Graph and Twitter image.
- JSON-LD: Organization (with `sameAs`) on every page; ProfessionalService with `areaServed` on service and city pages; Service, Article + Person author, FAQPage (only where the FAQ is visible), BreadcrumbList, WebApplication on tools. AggregateRating only from reviews shown on the page.
- `robots.txt` allows Googlebot, Bingbot, OAI-SearchBot and PerplexityBot; disallows `/api/` and `/tools/*?id=`. Sitemaps are split by type, with accurate `lastmod`. IndexNow pings Bing on publish.
- Real HTML tables and lists, never images of text. Every image has `alt`, `width` and `height`.
- Breadcrumbs on every page. Internal links: each question page links to its hub, one service, one tool and one case study.
- GA4 "AI assistants" channel group (chatgpt.com, perplexity.ai, gemini.google.com, copilot.microsoft.com, claude.ai). Every form submission carries the landing page, UTMs, gclid/fbclid and referrer.
