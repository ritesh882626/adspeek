# UPDATE-5: Responsive and QA fixes (desktop, tablet, mobile)

Audit of the live site https://www.adspeek.in on 30 Nov 2026. Tested at these widths:
- mobile 375
- tablet 768
- desktop 1024, 1280 and 1440

Pages tested: home, shopify-development, applications, automation, performance-marketing, work, about, contact, quote, services, guides, a guide article, and the Gurugram city pages.

**Summary.** The main problem is sideways scrolling on the homepage. It happens on every screen size, each time for a different reason, so the page feels broken on phones and on laptops alike. Every other page is mostly sound. They only need the small fixes listed below.

---

## How bad it is, page by page

| Page | 375 mobile | 768 tablet | 1024 | 1280 | 1440 |
|---|---|---|---|---|---|
| Home | **98px sideways scroll** | OK | **306px sideways scroll** | **50px sideways scroll** | **page can scroll ~2,100px sideways** |
| Performance marketing | "&check;" shows as text | same | same | same | same |
| Quote | two headers stacked | two headers | two headers | two headers | two headers |
| Shopify development | OK | step heading flickers hidden | OK | OK | OK |
| All other pages | OK | OK | OK | OK | OK |

---

## R1 — Homepage: Shopify gallery leaks sideways on desktop (CRITICAL)

**Where:** `components/home/v2/HomeShopify.tsx`, line ~287 (the rail):

```
className="flex gap-4 overflow-x-auto snap-x snap-mandatory lg:overflow-visible lg:snap-none no-scrollbar pb-4 pt-1"
```

**Why it breaks:** on desktop the rail turns into a pinned horizontal track that GSAP moves with `x`. Because of `lg:overflow-visible`, the full track width (~3,500px) adds to the page width.
- At 1440 the page measured `scrollWidth = 3580`. `body { overflow-x: hidden }` hides the scrollbar, but the page can still be pushed sideways by Lenis, keyboard focus, anchor links or trackpad gestures in some browsers.
- On iOS Safari, `overflow-x: hidden` on body is not reliable.

**Fix:**
1. On the section (or a new wrapper directly around the pinned element), add `overflow-x: clip` (Tailwind: `overflow-x-clip`). Use `clip`, not `hidden`, so `position: sticky` and the pin still work.
2. Keep `lg:overflow-visible` on the rail itself. The rail can move freely, and the wrapper hides what goes past the edge.
3. Pin the wrapper, not the whole section, so the pin-spacer stays the section's width. The UPDATE-4 H1 rules still apply: `pinSpacing: true`, the pinned element must not be taller than the viewport, and the parent must not be `display: flex`.

**Check:** at 1280 and 1440, `document.documentElement.scrollWidth === innerWidth` before, during and after the pinned scroll.

## R2 — Big section titles push the text off screen at 1024–1279 (CRITICAL)

**Where:** `components/shared/SectionHead.tsx`, line 33:

```
grid grid-cols-1 lg:grid-cols-[140px_1fr_340px] ...
```

**Why it breaks:** the big words ("Shopify.", "Automate.") are a fixed `168px` from `lg` up. "Automate." alone is 698px wide. The column widths add up to 140 + 698 + 340 + 2×32 gap = 1,242px, but the card is only 1,104px at 1280 and about 850px at 1024.
- A `1fr` column cannot shrink below its content, so the description paragraph is pushed off the right edge: 50px at 1280, 306px at 1024.
- The Shopify head ("Most of what we do starts here") overflows by 85px at 1024.

**Fix (both parts):**
1. Grid: `lg:grid-cols-1 xl:grid-cols-[140px_minmax(0,1fr)_340px]`.
   - Below 1280, the label, word and description stack vertically. Put the description under the word with `max-w-[520px]`.
   - At 1280 and above, use three columns with `minmax(0,1fr)`.
2. Word size: change the fixed `168px` to `font-size: clamp(64px, 11.5vw, 168px)` (this goes in SectionHead's `word` class). Keep `line-height: 0.9` and `letter-spacing: -0.04em`.

**Check:** at 1024, 1180, 1280 and 1440, the "Automate." card and the "Shopify." head have no element past the right edge. The word still looks big, roughly 118px at 1024.

## R3 — Homepage CTA image is wider than the phone (CRITICAL on mobile)

**Where:** `components/home/v2/HomeCta.tsx`, line 116:

```
className="relative aspect-[4/3] lg:aspect-auto min-h-[340px] lg:min-h-[520px] rounded-[20px] overflow-hidden bg-line shadow-sm"
```

**Why it breaks:** `aspect-[4/3]` plus `min-h-[340px]` forces the width to 340 × 4/3 = 453px, on a 375px screen. This causes 98px of sideways scroll.

**Fix:** `relative w-full aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:min-h-[520px] rounded-[20px] overflow-hidden bg-line shadow-sm`
- No `min-h` below `lg`.

**Check:** at 360, 375, 390 and 412, `scrollWidth === innerWidth`.

## R4 — Safety net for sideways scroll (all pages)

**Where:** `app/globals.css`, line ~39 (currently `overflow-x: hidden`).

**Fix:** set this on both `html` and `body`:

```css
html, body { overflow-x: clip; }
```

- `clip` does not create a scroll container, so `position: sticky` (the header) and GSAP pins keep working.
- This is a safety net only. R1–R3 must still be fixed at the source.

## R5 — Homepage process: "Discovery" heading is cut off at 1024

**Where:** `components/home/v2/HomeProcess.tsx`, step H3.

**Why:** the H3 is 357px of content in a 348px box.

**Fix:** on the step titles, use `font-size: clamp(28px, 3.2vw, 44px)` and add `min-w-0` on the step column.

## R6 — Homepage apps row spills 28px at 1440

**Where:** `components/home/v2/HomeApps.tsx`, line ~219, `lg:grid lg:grid-cols-5`.

**Why:** the cards still keep `flex-shrink-0 w-[200px] sm:w-[220px]` inside the grid.

**Fix:**
- Add `lg:w-auto lg:min-w-0` on `.phone-card`.
- Change the grid to `lg:grid-cols-[repeat(5,minmax(0,1fr))]`.

## R7 — Performance marketing: "&check;" shows as text

**Where:** `app/performance-marketing/page.tsx`, line 267.

**Why:** React does not decode `&check;`.

**Fix:**
- Replace it with a small inline SVG tick: `<svg viewBox="0 0 12 12" className="w-3 h-3"><path d="M2 6.5l2.5 2.5L10 3.5" fill="none" stroke="currentColor" strokeWidth="2"/></svg>`.
- Or use the character `✓`.
- Then search the whole repo for other entities: `grep -rn "&[a-z]\+;" app components`.

## R8 — Quote page shows two headers

**Where:** `components/quote/QuoteHeader.tsx` renders its own sticky header with an "adspeek" logo, directly below the site header.

**Fix:**
- In `components/layout/Header.tsx`, skip rendering on `/quote` and `/quote/team`: `const pathname = usePathname(); if (pathname?.startsWith('/quote')) return null;`
- Keep the QuoteHeader. It has the step and back controls.
- Make sure QuoteHeader's logo links to `/` and its padding matches the site header: 20px mobile, 32px tablet, 48px desktop.
- This also removes the section overlap the audit flagged on /quote.

## R9 — Tap targets too small on mobile

Measured at 375. The target is at least 44px tall.

| Element | Now | Fix |
|---|---|---|
| Footer links | 23px | `py-2.5 inline-block` (or `min-h-[44px] flex items-center`) |
| Hero service list links | 23–24px | `py-2.5` |
| Header logo | 32px | `py-2.5 -my-2.5` (keeps the look, grows the hit area) |
| Desktop nav items (Shopify(01) etc.) | 31px | `py-2` on desktop is fine; no change needed |

## R10 — Text too small to read on mobile

Minimum body text is 12px, and small uppercase labels are 11px at the very smallest.
- **"Latest launch"** label in `HomeHero.tsx` (~line 302): 11px → 12px.
- **App captions** in `HomeApps.tsx`: 10–11px → 12px.
- **"Trigger / Action / Saved RTO"** in `components/automation/v2/AutomationHeroPills.tsx`: 11px → 12px.
  - Also: "Saved RTO" reads like a result claim. Keep it only if it is a real, client-approved metric. Otherwise relabel it as "RTO check".

## R11 — Old scrolling window component still in use

UPDATE-3 (U1) said to use static images everywhere. `WorkWindow` (the auto-scrolling browser frame with "DESKTOP" labels at 10px) is still used in:
- `components/home/SelectedWork.tsx` (check it is not imported anywhere; delete it if unused)
- `components/city/NearbyWork.tsx` (city pages)
- `components/shopify/RelatedWork.tsx`
- `components/work/WorkGrid.tsx`

**Fix:** swap each one for the static cover card used on /work v2: `/images/work/<id>-cover.jpg`, `aspect-[16/10]`, rounded 12px, name plus category below. Use `data/portfolio.json` and only `published: true` items.

## R12 — Branding leftovers

`data/cities.ts` line 35: change `seoTitle: '... | AdsPeek'` to `'... | adspeek'`.
- Search for other old spellings: `grep -rn "AdsPeek" app components data lib content`. Change the visible ones to "adspeek".
- Leave legal names in schema if needed.

## R13 — Shopify development: step heading sometimes invisible at 768

"1. What are we building?" measured `opacity: 0` on load at 768. The same thing happened once on the homepage "What we do" H3 on mobile.

**Why:** the reveal tween's ScrollTrigger start point is already passed on load, or the trigger was set up before images loaded.

**Fix:**
- Use `gsap.from(..., { immediateRender: false })` with `once: true`.
- Call `ScrollTrigger.refresh()` after `window.load` and after fonts load: `document.fonts.ready.then(() => ScrollTrigger.refresh())`.
- As a fallback, any element with `data-anim` that is already in the viewport when the page loads gets `gsap.set(el, { autoAlpha: 1 })`.

---

## QA checklist (Antigravity must run every item before asking for review)

Run this in the browser console on every page listed at the top, at widths 360, 375, 390, 412, 768, 1024, 1180, 1280, 1440 and 1920:

```js
document.documentElement.scrollWidth === innerWidth
```

It must be `true` at the top of the page, at the middle, and right after the Shopify pin finishes.

- [ ] No horizontal scroll on any page at any width above
- [ ] Section titles never cut off and never push text off the card (R2)
- [ ] Homepage CTA image fits inside the screen on phones (R3)
- [ ] Only one header on /quote (R8)
- [ ] No raw HTML entities visible anywhere (R7)
- [ ] All mobile tap targets ≥ 44px tall (R9)
- [ ] No text under 12px on mobile (R10)
- [ ] No WorkWindow / "DESKTOP" frames left (R11)
- [ ] All headings visible on first load, without scrolling, at 375 and 768 (R13)
- [ ] Sticky header still sticks on all pages after R4
- [ ] GSAP pins still work on desktop after R1 and R4; mobile motion (MOBILE-MOTION.md) unchanged
- [ ] Lighthouse mobile on home: no layout shift above 0.1

---

## PROMPT FOR ANTIGRAVITY

```
Read adspeek-v2-build/v2-update/UPDATE-5.md fully before writing any code.

Work on branch fix/responsive. Never push to main. Push only changed files.

Do the fixes in 3 phases. After each phase, add a CHANGELOG.md entry and stop for me to check.

Phase 1 – Sideways scroll (R1, R2, R3, R4)
- R1: HomeShopify – wrap the pinned track in an overflow-x-clip wrapper, pin the wrapper, pinSpacing true.
- R2: SectionHead – stack below 1280 (xl: three columns with minmax(0,1fr)), word size clamp(64px, 11.5vw, 168px).
- R3: HomeCta image – remove min-h below lg, use w-full aspect-[4/5] sm:aspect-[4/3].
- R4: globals.css – html, body { overflow-x: clip }.

Phase 2 – Page fixes (R5, R6, R7, R8, R13)
- R5 process title clamp, R6 apps grid minmax, R7 replace &check; with an SVG tick and search for other entities.
- R8 hide the site Header on /quote routes, keep QuoteHeader.
- R13 reveal tweens: immediateRender false, once true, refresh after fonts and window load, in-view fallback.

Phase 3 – Polish (R9, R10, R11, R12)
- R9 tap targets 44px, R10 no text under 12px, R11 replace WorkWindow with static cover cards from data/portfolio.json (published only), R12 "AdsPeek" → "adspeek" in visible text and titles.
- Do not invent metrics. If "Saved RTO" is not a real number I gave you, relabel it "RTO check".

Rules that always apply:
- No arrows on buttons or links.
- Header stays sticky.
- Every section keeps explicit padding for mobile, tablet and desktop.
- Do not do live inspection of the production site. Test on localhost.
- Before saying a phase is done, run the QA checklist in UPDATE-5.md at all listed widths and report the scrollWidth results in a table.
```
