# 03 — Applications (`/applications`)

Reference: `design-reference/apps.html`. Copy all text exactly from the matching `data-section` in that file. Keep `[placeholders]`.

Custom web apps, dashboards, internal tools, mobile apps. Header and footer come from the shared layout (Phase 1).

## 1. Page hero  `[data-section="hero"]`

**Layout & responsive**
- Night hero; right side = dashboard window mock. Padding as Shopify hero.

**Motion**
- Load: H1 lines → dashboard assembly timeline (same as homepage Apps section, faster: 1.6s total) → lead/buttons.

## 2. What we build (6 cards)  `[data-section="types"]`

**Layout & responsive**
- 3-col grid (2 tablet, 1 mobile) of type cards; cards 2 and 4 are dark. Each has a small skeleton visual on top. Padding: standard section (120/88/64) unless stated.

**Motion**
- Cards `stagger`; each card's visual animates when the card enters: bars grow, skeleton lines wipe in, accent element pulses once. Desktop hover: visual loops its mini animation once.

## 3. Apps we've shipped  `[data-section="featured"]`

**Layout & responsive**
- Night section, 2 BigCards from `data/apps.json` (featured: true). Padding: standard section (120/88/64) unless stated.

**Motion**
- `img-reveal` + parallax; cursor "View" label on desktop.

## 4. How we build  `[data-section="process"]`

**Layout & responsive**
- Strip4. Padding: standard section (120/88/64) unless stated.

**Motion**
- `timeline`.

## 5. Our stack  `[data-section="stack"]`

**Layout & responsive**
- Chip list. Padding 0 top.

**Motion**
- Chips drop in from random `y:-40…-80` with `back.out(2)`, stagger 0.03; desktop hover lifts a chip `y:-4`.

## 6. FAQ  `[data-section="faq"]`

**Layout & responsive**
- 4 items.

**Motion**
- As Shopify FAQ.

## 7. CTA band  `[data-section="cta"]`

**Layout & responsive**
- "Have an app in mind?"

**Motion**
- As Shopify CTA.

## Done when
- Matches the reference at 1440 and 390 (by code review against the reference CSS).
- All motion blocks above are implemented with mobile + reduced-motion variants.
- CHANGELOG updated.
