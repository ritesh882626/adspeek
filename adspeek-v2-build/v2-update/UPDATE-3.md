# UPDATE-3 — static work images, lifestyle photos, text motion, heading fixes, Automate revamp (29 Nov 2026)

Builds on the live site after commit `0a69001` (v2-final). Branch: `update/v2-polish`. Never push to `main`.
Read with: `UPDATE-PROMPT.md`, `MOTION-MAP.md`, `../01-DESIGN-SYSTEM.md`, `../02-MOTION-SYSTEM.md`.

## U1 — Show fixed images for all work (no scrolling websites)
- Remove every auto-scrolling website window: the `objectPosition` / `peekScroll` tweens and the full-page screenshot frames. Files that use them include `components/work/WorkWindow.tsx`, `components/work/WorkGrid.tsx`, `components/home/SelectedWork.tsx`, `components/city/NearbyWork.tsx`, `components/shopify/RelatedWork.tsx`, `components/home/v2/HomeShopify.tsx`, `components/work/v2/WorkClient.tsx`. Delete code that becomes unused.
- Every store card uses its fixed cover image: `/images/work/<id>-cover.jpg` (copy from `v2-update/assets/work/` if not already in `public/images/work/`). Every app card uses `/images/apps/<id>.jpg`.
- Card image frame: 16:10 for stores (`object-fit: cover; object-position: top center`), phone frame 9:19.5 for apps (`object-fit: cover; object-position: top`). `next/image` with `sizes`.
- Show ALL the work we built (9 stores + 5 apps from `data/portfolio.json` and `data/apps.json`):
  - Homepage (01) Shopify: all 9 stores in a horizontal gallery (desktop: pinned horizontal scroll; mobile: swipe with scroll-snap), not just 4.
  - Homepage (02) Apps: all 5 apps as a row of phones (desktop: fanned row; mobile: swipe).
  - /shopify-development rail: all 9. /applications: all 5. /work: all 14 with filters.
- Card hover (desktop): image scales 1 → 1.04 (0.8s), store name underline draws, cursor "View" label. Click opens the live URL / Play Store link in a new tab.

## U2 — "Have a store in mind?" image
Replace the CTA image on the homepage (and every page that reuses this CTA block) with `assets/lifestyle/01-camera-shoot.jpg` → `public/images/lifestyle/01-camera-shoot.jpg`. Portrait crop, `object-position: center 30%`, radius 20px.

## U3 — Lifestyle photos (make the site feel alive)
Copy `v2-update/assets/lifestyle/*.jpg` → `public/images/lifestyle/`. These are mood photos: use them as atmosphere, never caption them as "our team", "our office" or a client. Alt text describes the scene (e.g. "Photographer framing a street fashion shoot").

| File | Where |
|---|---|
| 01-camera-shoot | Homepage CTA "Have a store in mind?" (U2) |
| 02-studio-moodboard | Homepage (04) Ads — beside the creative concepts stack; /performance-marketing "Creative lab" header image |
| 03-design-desk | Homepage Process step "Design" (image reveals on hover/active); /shopify-development "Four ways we work" side image |
| 04-strategy-presentation | /performance-marketing Channels section side image |
| 05-team-laptops | /about hero side image (replaces brand-card photo) or story section |
| 06-dev-night | /applications "How we build" section image |
| 07-client-meeting | /contact "What happens next" image; /about Studio section |
| 08-audio-session | /performance-marketing creative testing (video hooks) accent image |
| 09-whiteboard-planning | Homepage Process step "Discovery"; /automation "How it's set up" image |

Process rows (homepage): on desktop, when a step becomes active, its image (03 for Design, 09 for Discovery; others none) floats beside the heading — clip reveal from left, slight rotation −3°→0, follows cursor ±20px inside the row.
Also add an "Inside the work" strip on /about: a horizontal, slowly drifting row of photos 02–09 (velocity-linked like the marquees), 320px tall desktop / 200px mobile, radius 16px, captions none.

## U4 — GSAP on important text layouts
Use SplitText with `autoSplit: true`, masks, and server-visible text (no `opacity:0` on headings before hydration). Apply to:

| Text | Effect |
|---|---|
| Home hero H1 | Masked lines slide up (stagger 0.08); "sell." clip-wipes in then a 6px accent underline draws and fades; on scroll the H1 moves `yPercent:-20` and letter-spacing tightens −0.055em → −0.065em (desktop). |
| Giant section words (Shopify., Apps., Automate., Ads., Work., Let's talk.) | Chars rise from `yPercent:110` with `rotate:8 → 0` and `skewX:-8 → 0`, stagger 0.03, scrubbed `top 85% → top 45%`. Desktop: as the section scrolls past, the word drifts `xPercent: 0 → -4`. |
| Statements (home About, /automation "The problem", process intro) | Word-by-word reading highlight: colour scrubs dim → ink (or dim → white on dark), with a 2px underline sweeping under the currently "read" line. |
| Section H2s | Words masked rise (stagger 0.05); serif italic part slides in from `x:-20` 0.15s later and fades from muted to its colour. |
| Labels "(…)" | ScrambleText (chars "lowerCase", 0.8s) on enter; on desktop hover of the section head, re-scramble. |
| Numbers (7.6×, 1.5×, 500+, 12 hours, counts) | Count up with snap (7.6 keeps one decimal), then a quick `scale 1.06 → 1` settle. |
| CTA headings ("Have a store in mind?") | Lines reveal; the italic serif word gets a hand-drawn SVG underline that draws (DrawSVG) after the reveal. |
| Footer wordmark | Letters rise (scrubbed); desktop: cursor-proximity lift. |
| Marquee texts | Velocity-linked speed and skew (existing), plus direction flip on scroll up. |
| FAQ questions | On open, the question text shifts `x:8` and the answer lines reveal (stagger 0.04). |

## U5 — Headings not visible (bug)
Measured on the live site: dark text on dark backgrounds.
- Homepage "Apps." (ink #111410 on #0E100D — contrast 1.03), homepage "Automate." (ink on forest #0F3D2E — 1.53), /automation "Pre-built flows." (1.53) and its label "(03 / Services)" (2.4).
- Cause: `components/shared/SectionHead.tsx` hard-codes `text-ink` on the H2 and `text-muted` on label/description; pages try to override with `[&_.sh-word]:!text-white`, but the H2 has no `sh-word` class.
- Fix: add a `tone?: 'light' | 'dark'` prop to `SectionHead` (and any other heading component). `dark` = H2 white, label `#9A9F96` (on night) / `#A8C2B6` (on forest), description same, border `white/10`. Use `tone="dark"` everywhere a SectionHead sits on night or forest. Remove the dead `[&_.sh-word]` overrides.
- Add a QA check: every text element must meet WCAG contrast (4.5:1 body, 3:1 for text ≥24px) against its real background, on every page, desktop and mobile.

## U6 — Automate section revamp (homepage (03) + /automation flow library)
Replace the plain pill rows with an animated **workflow canvas** that shows a process being completed.

Layout (desktop): forest card. Left column (300px): 4 flow tabs — Orders (COD confirmation), Carts (abandoned cart), Stock (low-stock alert), Leads (new lead to quote); each tab has an icon, title and one-line result. Right: the canvas for the active flow.
Canvas: 5 nodes in a gently curving horizontal path, joined by SVG bezier connectors.
- Node = 64px rounded-square tile (white 8% fill, white 12% border) with a lucide icon (24px) + label under it + a small status dot.
- COD flow nodes: `ShoppingBag` "Order placed" → `MessageCircle` "WhatsApp confirmation sent" → `MousePointerClick` "Customer taps Confirm" → `Sheet` "Order tagged + sheet updated" → `Truck` "Shipped with tracking".
- Cart flow: `ShoppingCart` "Cart abandoned" → `Clock` "Wait 30 min" → `MessageCircle` "WhatsApp reminder" → `Mail` "Email follow-up" → `BadgeCheck` "Checkout recovered".
- Stock flow: `Package` "Stock below limit" → `Bell` "Team alert on WhatsApp" → `Sheet` "Reorder sheet updated" → `ClipboardCheck` "Supplier PO drafted" → `BadgeCheck` "Restocked".
- Leads flow: `Inbox` "Lead submitted" → `Gauge` "Scored" → `Route` "Routed to sales" → `FileText` "Quote drafted from Sheets" → `Send` "Quote sent".
- Under the canvas: a status ticker (monospace-like small text) that types each step as it runs, e.g. "Order #1042 · confirmation sent on WhatsApp", and a progress bar 0→100%. At the end: a "Completed" chip with a check icon and the result line (from the existing copy, e.g. "Only confirmed orders ship"). No invented numbers or time-saved stats.
Use only generic lucide icons (no WhatsApp/Shopify brand logos). Text and icons white / `#A8C2B6`; active and completed states use the accent `#C8F03C`.

Motion (GSAP timeline per flow, ~5s):
1. Node 1 pops (`scale .8→1`, `back.out(1.7)`), its dot turns accent, ticker types line 1.
2. Connector draws (DrawSVG 0→100%, 0.5s) while a small accent "packet" circle travels along the path (MotionPath along the same bezier).
3. Next node lights: border → accent, icon `rotate -8→0`, a soft pulse ring expands and fades.
4. Repeat to the last node; progress bar fills in step.
5. Completed chip springs in; all nodes show a check badge; 1.5s hold.
6. Auto-advance to the next tab (tab underline slides across with Flip), loop. Clicking a tab jumps to that flow; hovering the canvas pauses.
Desktop on /automation: pin the section while the 4 flows play once with scroll (scrub), then release. Homepage: no pin, autoplay in view, paused out of view.
Mobile (<640): vertical stepper — nodes stacked with vertical connectors on the left, same sequence, tabs become a horizontal scroll chip row. Reduced motion: all nodes shown completed, no movement.

## U7 — QA
Typecheck, lint, seo:check, build. Contrast check (U5). Confirm no `objectPosition` scroll tween remains. Report U1–U7 as Fixed / Not fixed. CHANGELOG entry per phase.

---

## PROMPT FOR ANTIGRAVITY (paste below this line)

You are polishing the live adspeek.in site (this repo, Next.js 15, React 19, Tailwind 3, GSAP + @gsap/react, Lenis). Work on branch `update/v2-polish`; never push to main.
Read `adspeek-v2-build/v2-update/UPDATE-3.md` fully (U1–U7), plus `UPDATE-PROMPT.md`, `MOTION-MAP.md`, `01-DESIGN-SYSTEM.md`, `02-MOTION-SYSTEM.md`. Assets are in `adspeek-v2-build/v2-update/assets/` (work, apps, lifestyle).
Rules: no live inspection, no arrows on buttons/links, sticky header, explicit desktop/tablet/mobile padding per section, push only changed code, never invent copy/numbers/clients, CHANGELOG entry after each phase, keep all APIs, Pixel/CAPI, quote builder and SEO URLs working, headings visible in server HTML, gsap.matchMedia with reduced-motion fallbacks, no pins on mobile.
First reply: a plan listing U1–U7 with the files you will touch. No code. STOP.
Phase 1: U5 (heading contrast) + U1 (static images, all work) + U2. STOP.
Phase 2: U3 (lifestyle photos) + U6 layout (workflow canvas, static). STOP.
Phase 3: U4 (text motion) + U6 motion. STOP.
Phase 4: U7 QA, report each item Fixed / Not fixed. STOP.
