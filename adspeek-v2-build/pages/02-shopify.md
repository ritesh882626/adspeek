# 02 — Shopify development (`/shopify-development`)

Reference: `design-reference/shopify.html`. Copy all text exactly from the matching `data-section` in that file. Keep `[placeholders]`.

Explains the service and lets visitors build their own brief (no prices shown; the brief goes to /contact). Header and footer come from the shared layout (Phase 1).

## 1. Page hero  `[data-section="hero"]`

**Layout & responsive**
- Night hero card (grid 1.25fr/1fr): label, H1 "Shopify stores / *that sell.*", lead, two buttons; right side image collage (two overlapping store screenshots) + 2 fact tiles. Stacks on tablet/mobile. Padding 48 48 44 / 40 32 32 / 32 20 20.

**Motion**
- Load: H1 `split-lines`, serif line wipes in → lead `fade-up` → buttons → collage images `img-reveal` (c1 then c2 with 0.2s offset) → fact tiles stagger.
- Desktop: collage `parallax` / `parallax-fast` on scroll + mouse parallax ±12px (c2 moves opposite to c1).

## 2. Four ways we work  `[data-section="types"]`

**Layout & responsive**
- Label, H2 with serif part, 4 big rows (New store, Move to Shopify, Redesign, Headless). Padding: standard section (120/88/64) unless stated.

**Motion**
- H2 `split`; rows `row` primitive with hover shift (desktop).

## 3. Recent Shopify work (rail)  `[data-section="stores"]`

**Layout & responsive**
- Header row (label + H2 left, "All work" button right). Rail of BigCards for every published store in `data/portfolio.json` (auto-scrolling full-page screenshots): 46% width desktop, 72% tablet, 86% mobile. Padding 0 top.

**Motion**
- Desktop `h-scroll`: pin and scrub the rail sideways; cards tilt slightly in the scroll direction (rotationY from velocity, max 6°). Tablet/mobile: native swipe + scroll-snap.

## 4. Build your store (brief builder)  `[data-section="builder"]`

**Layout & responsive**
- White section. 5 steps in white-on-paper cards (left) + sticky dark summary (right, `top: 96px`):
  1. What are we building? (single choice, large option cards)
  2. Catalogue size (single choice)
  3. Pages (multi)  4. Integrations (multi)  5. Automations (multi)
- Summary shows counts for pages / integrations / automations and a "Send my brief" button that routes to `/contact?brief=<encoded selections>` (Contact pre-fills the message).
- Implement as a client component with React state (the reference uses CSS counters only for the static mock). Summary becomes a normal block under the steps on tablet/mobile, plus a sticky bottom bar on mobile showing "N selected · Send my brief".

**Motion**
- Steps `stagger` on enter.
- Selecting a chip: `scale .94 → 1` snap and the accent ring fills (0.3s); deselect reverses.
- Summary counters tween to new values (GSAP number tween with snap) and the changed row flashes accent text for 0.6s.
- Mobile sticky bar slides up from the bottom once the builder is in view, down when it leaves.

## 5. Every store includes  `[data-section="included"]`

**Layout & responsive**
- Strip4 of four facts. Padding: standard section (120/88/64) unless stated.

**Motion**
- `timeline`.

## 6. From brief to first order  `[data-section="process"]`

**Layout & responsive**
- Strip4 with step labels. Padding 0 top.

**Motion**
- `timeline`.

## 7. FAQ  `[data-section="faq"]`

**Layout & responsive**
- 1fr / 1.6fr: label + H2, then 6 details items (first open). Padding 0 top.

**Motion**
- Items `stagger`; open/close animates the answer height with GSAP (`height: 0 ↔ auto`, 0.5s `power3.inOut`), icon rotates 45°.

## 8. CTA band  `[data-section="cta"]`

**Layout & responsive**
- Shared CTABand.

**Motion**
- Heading `split`; a soft accent circle (240px, blur 80px, opacity .25) follows the cursor inside the band on desktop.

## Done when
- Matches the reference at 1440 and 390 (by code review against the reference CSS).
- All motion blocks above are implemented with mobile + reduced-motion variants.
- CHANGELOG updated.
