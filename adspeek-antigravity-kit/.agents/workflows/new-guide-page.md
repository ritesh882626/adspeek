---
description: Write and publish one SEO guide (topic hub or question page) from the SEO plan
---

1. Ask for the hub or question from `docs/SEO-PLAN.md` (section "The first 10 topic hubs" or "Question bank").
2. Search the web for the 5–10 pages that rank for its main query today. Note what they cover, what they miss and the exact phrasing people use (Google "People also ask", Reddit, Quora, Shopify Community). Save notes to `research/<slug>.md` with links.
3. Draft `content/guides/<hub>/<slug>.mdx` using the brief template in the plan: answer first (2–3 sentences with a number), a key-facts box, one real HTML table, H2s written as questions, an `[ADSPEEK PROOF]` block, an FAQ of 5–8 questions, the matching free tool and the 3-question form.
4. Add frontmatter: title (≤ 60 chars), description (≤ 155), author, lastChecked date, hub, related service, related tool, related case study, sources.
5. Render it and check: the answer is in the first screen on mobile; Article, FAQPage and BreadcrumbList JSON-LD validate; internal links go to the hub, one service, one tool and one case study.
6. Run the five anti-dump checks from `.agents/rules/05-content-quality.md` and report the result.
7. Do not publish: open a PR and list every price or number that adspeek must confirm.
