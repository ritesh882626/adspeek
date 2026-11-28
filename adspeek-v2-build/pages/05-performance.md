# 05 — Performance marketing (`/performance-marketing`)

Reference: `design-reference/ads.html`. Copy all text exactly from the matching `data-section` in that file. Keep `[placeholders]`.

Meta and Google ads tied to orders. Header and footer come from the shared layout (Phase 1).

## 1. Page hero  `[data-section="hero"]`

**Layout & responsive**
- Night hero; right side results chart with 3 stat placeholders.

**Motion**
- Load: H1 lines → chart path DrawSVG → baseline → stats ScrambleText from "[X]" (keep the placeholder text as the final value until real numbers exist).

## 2. Two platforms  `[data-section="channels"]`

**Layout & responsive**
- Two big cards: Meta (white) and Google (night), each with a huge word and rows. Stack on mobile. Padding: standard section (120/88/64) unless stated.

**Motion**
- Huge words `split-chars`; rows `stagger`; desktop hover: card lifts `y:-6` and its word shifts `x:8`.

## 3. Creative testing  `[data-section="creative"]`

**Layout & responsive**
- 3 ad test cards (image, hook line, label, result bar). Winner card has an accent bar. Tablet shows 2, mobile 1 column. Padding 0 top.

**Motion**
- Cards `stagger`; result bars fill `scaleX:0 → value` (origin left, 1.2s) one after another; when the winner finishes, its card lifts `y:-8`, gets a soft accent glow and its label scrambles to "Winner · scaling".

## 4. Tracking first  `[data-section="tracking"]`

**Layout & responsive**
- White section, H2 + 2-col checklist (1 col mobile).

**Motion**
- Each check circle draws (SVG stroke DrawSVG) then fills accent; text rises; stagger 0.1.

## 5. Audit, launch, test, scale  `[data-section="process"]`

**Layout & responsive**
- Strip4.

**Motion**
- `timeline`.

## 6. FAQ  `[data-section="faq"]`

**Layout & responsive**
- 4 items.

**Motion**
- As Shopify FAQ.

## 7. CTA band  `[data-section="cta"]`

**Layout & responsive**
- "Ready for ads that sell?"

**Motion**
- As Shopify CTA.

## Done when
- Matches the reference at 1440 and 390 (by code review against the reference CSS).
- All motion blocks above are implemented with mobile + reduced-motion variants.
- CHANGELOG updated.
