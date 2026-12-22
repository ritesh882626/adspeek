# 13 — Polish pass: design + animation smoothness (live-site audit, 23 Dec 2026)

Audited https://www.adspeek.in on desktop (1280×800) and mobile (375×812).
Rule for this pass: **improve, don't invent.** No new sections, no new copy claims,
no numbers. Placeholder content (client names, reviews, [X] hours) is out of scope.

Work top to bottom. After each group, run `npm run build` and check both widths.

---

## A. Animation smoothness (do first — biggest feel improvement)

All in `components/v4/motion/V4Motion.tsx` unless noted.

### A1. Mobile: stop tying opacity to scroll position
On touch, `scrub` + `opacity` leaves cards half-faded whenever the user stops
mid-flick (seen on safeguard cards 02 and 08, the stack strip and the locations rows).
For the `(max-width: 700px)` branch, replace scrubbed reveals with one-shot reveals:

```ts
// mobile only: data-rise, data-stair-card
gsap.from(el, {
  y: 32, opacity: 0, duration: 0.6, ease: 'power3.out',
  scrollTrigger: { trigger: el, start: 'top 90%', once: true },
});
```
Keep scrub on desktop (Lenis makes it smooth there), but use `ease: 'power2.out'`
per card instead of `'none'` and shorten travel to `y: 48`.

### A2. Desktop rise cards finish too late
`data-rise` ends at `top 66%`, so cards are still fading while being read.
Change to `start: 'top 92%', end: 'top 75%'`.

### A3. REVENUE letter wipe reads as broken mid-scroll
It ends at `top 55%`, so "REVENU" with half letters sits on screen while the
heading is being read. Change to `start: 'top 95%', end: 'top 72%'`, or make it a
one-shot `duration: 0.9, stagger: 0.05` with `once: true`.

### A4. Manifesto ink: animate opacity, not colour
Tweening `color` on every word repaints text each frame. Render each word white
and tween `opacity` from 0.22 → 1 instead (same look, compositor-only).

### A5. Ribbons stutter on mobile
`scrub: true` with no smoothing steps on touch. Use `scrub: 0.4`, and add
`will-change: transform` to `[data-ribbon]`.

### A6. Photo clip reveals
`clip-path: inset(... round 22px)` repaints each frame. Put the rounding on the
parent (`overflow-hidden rounded-[22px]`) and tween `inset(100% 0 0 0)` → `inset(0)`
without `round`; or tween `scaleY` on a cover div. Add `will-change: clip-path`
only while the trigger is active (`onToggle`).

### A7. Locations split-flap rows look dim, not flipped
`rotateX` has no perspective, so it reads as a fade. Add
`style={{ perspective: '900px' }}` to the board wrapper, start at `rotateX: 75,
opacity: 0`, end at `top 80%`. Mobile: one-shot (see A1).

### A8. Hero cut-out
Add `will-change: transform` to `[data-hero-cutout]` and a 0.3 scrub instead of
`true` so the zoom doesn't jitter on trackpads.

### A9. Industry ticker blank frame (Who we are card)
On desktop the thumbnail box was caught empty (grey square) between words.
Crossfade: keep the previous image visible until the next has `decode()`d,
and preload all ticker images on mount.

---

## B. Desktop layout fixes

### B1. Hero: CTA and cut-out fall below the fold at 1280×800
"Start a project" sits at y≈816 and the cut-out bottom at y≈934.
Reduce hero top padding / H1 size at `max-height: 860px`
(e.g. `clamp(96px, 13vh, 168px)` for the H1) so the CTA and the full figure sit
above 800px. Do not shrink below 1024px width rules.

### B2. Selected work: caption overlapped by the middle column
"Placeholder projects…" (keep the element; it will hold real text later) starts
at y≈7084 while the columns end at ≈7112 and parallax adds up to 80px more.
Give the grid `mb-[120px]` on desktop (or put the caption above the grid).

### B3. Lime highlight boxes indent the line
`Highlight` is `inline-block px-[10px]`, so when it starts a new line the text
sits 10px right of the line above (CONVERTS., REMEMBER., DOESN'T FAIL.,
IN YOUR POCKET., EVERY WEEK.). Fix in `components/v4/ui/Highlight.tsx`:

```tsx
<span className={`inline px-[0.14em] -mx-[0.14em] leading-[0.92] [box-decoration-break:clone] ${cls}`}>
```
(If the rolling word in WhoWeAre needs inline-block, keep inline-block there only
and add `-ml-[10px]`.)

### B4. Dark-on-dark gap after the stack strip
Stack strip (`ToolsStrip`) and Manifesto are both dark and the strip has
`py-[84px]` + border, leaving a large empty band. Drop the strip's bottom border
and reduce Manifesto top padding to ~64px so they read as one dark block.

### B5. Safeguard columns end at different heights
Column 1 has 2 cards, others 3 → empty dark panel at the bottom of column 1.
Use `grid-rows-[subgrid]` or let the column card list `justify-start` and size
the column to content (`h-fit`), so no empty panel shows.

### B6. FAQ answer width
Answer text runs ~60ch inside a wide card; cap answer `max-w-[62ch]` (already
close) and keep the card at its current width — just make sure the +/× toggle
stays vertically centred on 2-line questions.

---

## C. Mobile layout fixes

### C1. Hero: CTA is ~1,100px down
First screen shows headline + 3 promises, then ~250px of empty blue before the
cut-out; paragraph and CTA come after the figure. On ≤700px, order:
H1 → subhead → paragraph → CTA → promises → cut-out, and remove the empty gap
(`min-h-[320px]` on the cut-out wrapper is the cause; use `min-h-0`).

### C2. Stack strip cards start flush to the screen edge
Cards begin at x=0 instead of the 20px gutter and are ~300px wide.
On the `.v4-hs` scroller: `px-5 scroll-px-5 snap-x snap-mandatory`, cards
`w-[156px] shrink-0 snap-start` (≈2.3 visible, signals swipe).

### C3. Selected work: two staggered columns squeezed sideways
Columns overflow to the right and the blue "Our work speaks…" card is cut in
half; it reads as broken, not as a swipe. On mobile render ONE column, order:
blue intro card, then project cards, `gap-4`, no `md:mt-10` stagger, no parallax.

### C4. Process staircase cards
Horizontal row is fine but has no swipe cue. Add `snap-x`, `scroll-px-5`, card
width `82vw`, and 4 small dots under it bound to scroll position.

### C5. Chat mock header
"• LIVE GROUP" wraps to two lines at 375px. `whitespace-nowrap text-[11px]`,
and let the subtitle truncate (`truncate`).

### C6. Floating WhatsApp button
- Overlaps FAQ toggles, card arrows and the footer wordmark. Add
  `pb-24` to the last section on mobile, and hide the button
  (`opacity-0 pointer-events-none`) when the footer or the Let's-talk banner is
  in view (IntersectionObserver).
- Icon is a phone handset but the label says "Chat on WhatsApp": use a chat
  bubble glyph (own SVG, same stroke style as the other v4 icons).

### C7. Start form: multi-select looks single-select
Q1 says "Pick one or more" but shows round radio circles. Use rounded-square
check boxes with a tick for multi-select questions; keep circles for single.

### C8. Small text and tap targets
54 text nodes under 12px (chips, meta, labels) and 16 links/buttons under 32px.
Minimum 12px for chips/meta, 44px tap height for footer links, breadcrumb and
chip-links (padding, not bigger type).

---

## D. Images and load

### D1. Photos are too small for retina
Source files in `public/v4` are 650–900px wide; the big service panels (≈600px)
and the hero need ~1200px+ on 2× screens and look soft. Re-export from the
originals at 1600px long edge, JPEG q≈80 (next/image will make WebP/AVIF).

### D2. Heavy PNG cut-outs
`hero-cutout.png` 338 KB, `about-cutout.png` 458 KB, `strategist-cutout.png`
269 KB. Convert to WebP with alpha (target < 90 KB each) and set
`sizes="(max-width: 768px) 280px, 420px"` on the hero.

### D3. Check LCP on PageSpeed after D1–D2
Mobile LCP (H1) was fast. Desktop LCP measured ~4 s in my test browser — verify
in PageSpeed Insights; if confirmed, it's the hero cut-out: keep `priority`, add
`fetchPriority="high"` and make sure no GSAP `from` state hides it on load.

### D4. Add `<meta name="theme-color" content="#2540FF">` so the mobile browser
bar matches the hero.

---

## E. Copy consistency (not new content — just aligning with the brief)
- Who we are paragraph says "A team of developers, designers, media buyers and
  analysts" — the brief says don't lean on the team. Suggested swap using
  existing wording: "We plan from your numbers, build what moves them, and
  report back in plain language every week."
- Chat mock header says "Project lead, dev, media buyer" — fine to keep (it
  describes roles in a group, not team size).

---

## Done when
- Both widths: no element overlaps another, no horizontal page scroll, every
  swipe row starts on the 20px gutter.
- Mobile: no card is ever left half-transparent after scrolling stops.
- `npm run build` passes; Lighthouse mobile Performance ≥ 90, CLS 0.
- Commit: `polish(v4): motion smoothness + layout pass from live audit`.
