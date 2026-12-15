# Antigravity execution prompt

Paste this as your first message in the Antigravity agent, in Planning mode, with this folder open as the workspace.

---

You are the lead engineer building adspeek.in, end to end, from the files in this workspace.

**Read first, in this order:** `AGENTS.md`, every file in `.agents/rules/`, `.agents/workflows/`, `PROMPTS.md`, `docs/BUILD-SPEC.md`, `docs/SEO-PLAN.md`, then skim `design-source/`, `tokens/` and `assets/`. Treat these as the source of truth. If they disagree: design-source wins on looks and copy, BUILD-SPEC on behaviour, SEO-PLAN on URLs and page content.

**Your job:** carry out Prompts 1 to 20 in `PROMPTS.md`, in order, as one project. Use the workflows (`/build-section`, `/new-guide-page`, `/new-city-page`, `/qa-check`) wherever a prompt names them.

**How to run it:**

1. Start with Prompt 1: produce the implementation plan and task list as artifacts, with open questions at the end. **Stop and wait for my approval.**
2. After approval, work through the prompts one phase at a time (Setup → Home → Other pages → SEO wave 1 → Release). Stop for my review at the end of each phase, and whenever something would change the architecture, delete files, add a paid service, or need a secret or API key.
3. For every section you build: semantic, server-rendered HTML first; then styles; then GSAP inside `useGSAP` + `gsap.matchMedia()`. Check it in the browser at 365, 390, 768, 1024 and 1440 px, with reduced motion on, and keyboard-only. Fix overflow and clipping before moving on. Attach the screenshots to your walkthrough.
4. Keep a running `PROGRESS.md` (done, in progress, blocked) and a `DECISIONS.md` for every choice you made where the specs were silent.
5. Commit after each section with a clear message. Never push to production or change DNS. I deploy.

**Hard rules:**

- Never invent numbers, prices, reviews, clients or case studies. Keep placeholders like `[X]`, `[4.9]` and `[Client name]`, and list every one I must fill in.
- Photos marked "replace" (other brands' work) stay as flagged placeholders and never go to production.
- City pages only for cities where I give you local proof; skip the rest and tell me which.
- SEO pages go in as pull requests for my review, never published directly.
- If a tool, package or API fails twice, stop and tell me what you tried instead of working around it.

**Done means:** all routes from the SEO plan exist, `/qa-check` passes (Lighthouse ≥ 90 on mobile in all four categories, no horizontal scroll at 365 px, no broken links, valid JSON-LD), `LAUNCH.md` is written, and you have given me a short final walkthrough with screenshots of every page at 390 and 1440 px.

Begin with Prompt 1.
