# adspeek.in — Antigravity kit

Open this folder as your workspace in Google Antigravity and paste `EXECUTE.md` as your first message. It runs the prompts in `PROMPTS.md` in order and stops for your review after each phase.

| Path | What it is |
|---|---|
| `AGENTS.md` | Project rules the agent loads automatically: goal, sources of truth, stack, non-negotiables |
| `.agents/rules/` | Always-on rules: design system, GSAP motion, mobile (one section = one screen), SEO and AI search, content quality |
| `.agents/workflows/` | Slash commands: `/build-section`, `/new-guide-page`, `/new-city-page`, `/qa-check` |
| `PROMPTS.md` | The 20 prompts to paste, in order, plus monthly SEO prompts |
| `docs/BUILD-SPEC.md` | Full website build spec (stack, pages, animations, edge cases, tracking) |
| `docs/SEO-PLAN.md` | SEO and AI-search plan: hubs, cities, question bank, tools, technical checklist, platforms |
| `design-source/` | Final page designs (desktop, mobile and shared components) |
| `tokens/` | Design tokens as JSON and CSS |
| `assets/` | Photos, icons, doodles, iPhone frame, wordmark (see `assets/` notes in the build spec on which photos must be replaced) |

**If your Antigravity version doesn't pick up the rules or workflows:** older builds read `.agent/` (singular) instead of `.agents/`. Copy both folders across, or add them in the agent panel under … › Customizations.

**Before prompt 18** collect the local proof per city (clients, case studies, reviews). City pages without it are skipped on purpose.
