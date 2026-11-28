# 06 — Work (`/work`)

Reference: `design-reference/work.html`. Copy all text exactly from the matching `data-section` in that file. Keep `[placeholders]`.

All Shopify stores from `data/portfolio.json` (published only) plus apps from `data/apps.json`, filterable. Header and footer come from the shared layout (Phase 1).

## 1. Header, filters and grid  `[data-section="hero"]`

**Layout & responsive**
- Giant SectionHead "Work." with count label and description. Filter pills: All / Shopify stores / Applications (with counts). Grid of BigCards, 2 columns; every 3rd card (1st, 4th, 7th…) spans full width at 21:9. When filtered, all cards are 2-up 16:10. 1 column on mobile. Padding 56 top.
- Implement filters with React state (the reference uses CSS `:has()` only for the mock). Cards link to the project `url` in a new tab.

**Motion**
- "Work." `split-chars`; count label counts up; filter pills stagger in.
- Filtering: `flip-grid`.
- Cards: `img-reveal` on enter; desktop cursor "View" label; image parallax inside frame.

## 2. Stores we've worked on  `[data-section="clients"]`

**Layout & responsive**
- Same tile grid as home. Padding: standard section (120/88/64) unless stated.

**Motion**
- Same as home clients.

## 3. CTA band  `[data-section="cta"]`

**Layout & responsive**
- "Want your store on this page?"

**Motion**
- As Shopify CTA.

## Done when
- Matches the reference at 1440 and 390 (by code review against the reference CSS).
- All motion blocks above are implemented with mobile + reduced-motion variants.
- CHANGELOG updated.
