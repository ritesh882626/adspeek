# 07 — About (`/about`)

Reference: `design-reference/about.html`. Copy all text exactly from the matching `data-section` in that file. Keep `[placeholders]`.

Header and footer come from the shared layout (Phase 1).

## 1. About hero  `[data-section="hero"]`

**Layout & responsive**
- 1.3fr / .8fr: label, H1 statement with dim middle words, short lead; right: tall brand-card image (radius 24). Stacks below 1024. Padding 56 top.

**Motion**
- H1 `split-lines` then `words` colour settle; image `img-reveal` then slow scroll scale 1 → 1.08 (scrub).

## 2. Our story  `[data-section="story"]`

**Layout & responsive**
- 200px label column + two text columns. Single column on tablet/mobile. Padding: standard section (120/88/64) unless stated.

**Motion**
- Paragraphs `split-lines` (lines, 0.06 stagger) on enter.

## 3. Numbers  `[data-section="numbers"]`

**Layout & responsive**
- 4 white tiles (2+, 13, 4, 1). 2 cols tablet, 1 mobile. Padding 0 top.

**Motion**
- `count`; tiles `stagger`.

## 4. Four rules we work by  `[data-section="beliefs"]`

**Layout & responsive**
- White section, 4 big rows.

**Motion**
- `row` primitive.

## 5. Studio  `[data-section="studio"]`

**Layout & responsive**
- Night info card + map placeholder with a pin. Stack below 1024.

**Motion**
- Map: grid lines fade in, roads draw (scaleX), pin drops `y:-60 → 0` with `bounce.out`, then a pulsing accent ring loops every 2s.

## 6. CTA band  `[data-section="cta"]`

**Layout & responsive**
- Shared.

**Motion**
- As Shopify CTA.

## Done when
- Matches the reference at 1440 and 390 (by code review against the reference CSS).
- All motion blocks above are implemented with mobile + reduced-motion variants.
- CHANGELOG updated.
