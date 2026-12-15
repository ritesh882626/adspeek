---
description: Create one city page (/locations/<city>/) from the SEO plan without making a doorway page
---

1. Ask which city, and what local proof exists (clients, case studies, reviews). If there is none, stop and say the page should wait.
2. Read the city's row in `docs/SEO-PLAN.md` (industries, problems, hubs to link, proof to collect).
3. Write `content/locations/<city>.mdx`: answer first (who we help in this city and how we work: remote, with meetings on request; never claim an office that doesn't exist), the city's industries and their problems, the local proof block, four service cards, a 4–6 question city FAQ, and the form with the city pre-filled.
4. Compare the text with every other city page. At most 40% may be shared; rewrite anything closer.
5. Add ProfessionalService JSON-LD with `areaServed` set to the city, FAQPage and BreadcrumbList. Use LocalBusiness with an address only for a real office.
6. Add the 301 for the city's alternate spelling, if it has one.
7. Open a PR with a summary of what is unique on this page.
