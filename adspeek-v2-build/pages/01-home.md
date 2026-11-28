# 01 — Homepage (`/`)

Reference: `design-reference/index.html`. Copy all text exactly from the matching `data-section` in that file. Keep `[placeholders]`.

Focus: adspeek's expertise, Shopify first, then applications, automation and performance marketing. No pricing. Header and footer come from the shared layout (Phase 1).

## 1. Hero card  `[data-section="hero"]`

**Layout & responsive**
- Night card inside a 12px gutter, radius 28, min-height 780 (desktop) / 760 (tablet) / auto (mobile). Subtle noise overlay + faint accent radial glow top-right.
- Top row: H1 "Shopify stores / built to *sell.*" (second line indented 1.1em on desktop; "sell." is Instrument Serif italic in accent). Right: numbered service list linking to the four service pages.
- Middle: 4 "+" markers spread across (hidden on mobile).
- Bottom row (3 cols → 2 tablet → 1 mobile): statement (first two sentences white, rest grey), "© 2026 adspeek · Gurugram, India" (hidden tablet/mobile), "Latest launch" card (image + name + "See the store" button).
- Padding: 56 48 44 / 44 32 32 / 36 20 20.

**Motion**
- Load timeline (0.15s delay): noise fades in → H1 `split-lines` → "sell." clip-path wipes left→right with a 6px accent underline that draws then fades → service list items ScrambleText in (stagger 0.08) → "+" markers rotate 90° → 0 and fade in → statement `fade-up` → launch card rises `y:40` with the image doing a slow Ken Burns (scale 1.08 → 1, 6s).
- Scroll (desktop): as the hero leaves, the card scales 1 → 0.94 and radius 28 → 40 (scrub), H1 moves `yPercent:-20`. The launch card image pans when a full-page screenshot exists.
- Mobile: load timeline only, shorter (0.8s per step), no scroll scale.

## 2. Stores we've worked on  `[data-section="clients"]`

**Layout & responsive**
- Label row, then 12 white tiles with brand names set in different type styles (text only, no logos). 6 cols → 3 tablet → 2 mobile. Tile height 120 / 120 / 92. Padding: 64 top.

**Motion**
- Tiles `stagger` with `grid:"auto", from:"center"`, `scale:.92 → 1`.
- Desktop hover: tile flips on X (rotationX 0 → 180, 0.6s) to show the category on the back ("Rugs & home", "Fashion"…); flips back on leave.

## 3. About statement + What we do  `[data-section="about"]`

**Layout & responsive**
- Two columns split by a 1px vertical line: large statement (some words dim) + "(How we work)" text and "About us" button. Below: "(What we do)" label and a 2×2 grid of the four services with vertical/horizontal divider lines. Stacks on tablet; on mobile the 2×2 becomes a list. Padding: standard section (120/88/64) unless stated.

**Motion**
- Statement uses `words` (reading highlight scrub).
- Divider lines draw: vertical line `scaleY 0→1` (origin top), bottom rule `scaleX`, grid lines draw in sequence, then the four service items `stagger`.

## 4. Service marquee band  `[data-section="marquee"]`

**Layout & responsive**
- Night band, 30px text (22 mobile), accent ✱ separators. Full width, padding 20 vertical.

**Motion**
- `horizontalLoop` marquee with scroll-velocity speed + skew (global behaviour).

## 5. (01) Shopify  `[data-section="shopify"]`

**Layout & responsive**
- Giant SectionHead "Shopify." + serif "our main craft" + description.
- Grid 1fr / 2.1fr: left intro H3, service rows, "Shopify development" button; right 2×2 store window cards (4 stores from `data/portfolio.json`: Arhan Rugs, Mi Amour, Pawnourish, Reliquary House — use their full-page `desktop` screenshots as auto-scrolling windows). Below: 4 facts strip. Tablet/mobile: single column; cards 1 column on mobile. Padding: standard section (120/88/64) unless stated.

**Motion**
- Giant word: `split-chars` scrubbed (`top 85%` → `top 40%`) with letter-spacing −0.02em → −0.065em as it lands.
- Rows: each row's key slides `x:-20 → 0` with stagger; values fade.
- Cards: `img-reveal` staggered 0.12 in a Z order; hover tilt + cursor "View" label (desktop).
- Facts strip: `timeline`.

## 6. (02) Apps  `[data-section="apps"]`

**Layout & responsive**
- Night section. SectionHead "Apps." Grid 2fr/1fr: dashboard window mock (sidebar, 3 KPI tiles, bar chart, table) + H3, rows and "Discuss an app" light button. Mobile hides the sidebar. Padding: standard section (120/88/64) unless stated.

**Motion**
- Dashboard assembles on enter (one timeline): window frame clip reveal → sidebar bars slide in from left (stagger) → KPI tiles drop in and their numbers ScrambleText → chart bars `scaleY:0 → 1` (origin bottom, stagger 0.04, `back.out(1.4)`) → highlighted bars flash accent → table rows wipe in (clip-path left→right).
- Desktop: the whole window tilts slightly with mouse (rotationY ±3°).

## 7. (03) Automation  `[data-section="automation"]`

**Layout & responsive**
- Forest card radius 28 with SectionHead "Automate.", 4 flow rows (When → Then → Result pills joined by wires), tool chips and a light button. Tablet/mobile: each flow stacks vertically with vertical wires. Padding: standard section (120/88/64) unless stated.

**Motion**
- **Desktop pinned sequence** (pin the card, `end: +=160%`, scrub 0.8): for each flow in turn → "When" pill pops (`scale:.8→1`, opacity) → wire draws (`scaleX:0→1`) and a small white dot travels along it → "Then" pill pops → second wire → "Result" pill pops with a brief accent glow (box-shadow pulse). Earlier flows dim to 50% when the next starts, then all return to 100% at the end.
- Tablet/mobile: no pin; each flow plays its own short timeline on enter (vertical wires use `scaleY`).

## 8. (04) Ads  `[data-section="performance"]`

**Layout & responsive**
- SectionHead "Ads." Grid 0.9 / 1.3 / 1: sample ad card, dark results chart with 3 stat placeholders, rows list + "Plan my ads" button. 2 cols tablet (rows card full width), 1 col mobile. Padding: 0 top (follows automation), standard bottom.

**Motion**
- Chart: accent path DrawSVG 0% → 100% (1.6s `power2.inOut`), dashed baseline draws after; stats ScrambleText.
- Ad card: floats `y:±6` on a slow sine loop; its image does `img-reveal`.
- Rows `stagger` from the left.

## 9. Process (5 steps)  `[data-section="process"]`

**Layout & responsive**
- White section. Serif intro paragraph (first line indented, grey phrases) with "(Process)" label; 5 big step rows (label, 92px heading indented 21%, description). Tablet/mobile collapse per design. Padding: standard section (120/88/64) unless stated.

**Motion**
- Intro paragraph: `words` highlight.
- Desktop: as each step row crosses the viewport centre it becomes "active": heading opacity .25 → 1 and `x: 40 → 0` (scrub), label scrambles. Rows above the active one stay at full opacity.
- Mobile: each row `row` primitive on enter.

## 10. "Start a project" marquee  `[data-section="marquee-big"]`

**Layout & responsive**
- 148 / 104 / 64px text between two hairlines, ✱ separators.

**Motion**
- `horizontalLoop` with velocity skew (stronger: max skew 12°). Whole band is a link to /contact; on hover (desktop) the loop slows to 0.3× and the text turns `--muted`.

## 11. CTA (Have a store in mind?)  `[data-section="cta"]`

**Layout & responsive**
- Two columns: left label, centred serif heading + button, contact line; right brand-card image. Single column below 1024. Padding: standard section (120/88/64) unless stated.

**Motion**
- Heading `split`; image `img-reveal` + scroll scale 1.1 → 1 (scrub); button `magnetic`.

## Done when
- Matches the reference at 1440 and 390 (by code review against the reference CSS).
- All motion blocks above are implemented with mobile + reduced-motion variants.
- CHANGELOG updated.
