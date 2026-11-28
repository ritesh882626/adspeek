# 04 — Automation (`/automation`)

Reference: `design-reference/automation.html`. Copy all text exactly from the matching `data-section` in that file. Keep `[placeholders]`.

WhatsApp, order, marketing and operations flows. Header and footer come from the shared layout (Phase 1).

## 1. Page hero (forest)  `[data-section="hero"]`

**Layout & responsive**
- Forest hero; right side is a vertical 3-pill flow (When / Then / Result).

**Motion**
- Load: H1 lines → pills drop in one after another with wires drawing between (`scaleY`) → result pill flashes accent. Then loops every 6s: a white dot travels down the wires and the result pill pulses.

## 2. The problem  `[data-section="problem"]`

**Layout & responsive**
- Label + serif paragraph (indented first line, grey phrases). Padding: standard section (120/88/64) unless stated.

**Motion**
- `words` reading highlight.

## 3. Flow library  `[data-section="flows"]`

**Layout & responsive**
- Forest card with H2 and 6 flows grouped under (Orders), (Marketing), (Operations). Padding 0 top.

**Motion**
- Desktop: pinned sequence (as homepage automation) across 6 flows, `end:+=220%`. Group labels scramble as their group starts. Mobile: per-flow timelines on enter.

## 4. What your customer sees  `[data-section="whatsapp"]`

**Layout & responsive**
- 1fr / 360px: H2 + 3 check rows; phone mock with a WhatsApp COD confirmation chat. Stacks on tablet/mobile (phone centred). Padding 0 top.

**Motion**
- On enter, the chat plays like a real conversation: typing dots (3 bouncing dots, 0.9s) → message pops (`scale:.9, y:10` from bottom-left / bottom-right) → next. The "Confirm order" quick reply button gets a tap ripple before the customer reply appears. Check rows tick in sync with the matching message.

## 5. Works with  `[data-section="tools"]`

**Layout & responsive**
- Chip list. Padding 0 top.

**Motion**
- As Apps stack chips.

## 6. How it's set up  `[data-section="process"]`

**Layout & responsive**
- Strip4. Padding 0 top.

**Motion**
- `timeline`.

## 7. FAQ  `[data-section="faq"]`

**Layout & responsive**
- 3 items.

**Motion**
- As Shopify FAQ.

## 8. CTA band  `[data-section="cta"]`

**Layout & responsive**
- "Ready to stop doing it by hand?"

**Motion**
- As Shopify CTA.

## Done when
- Matches the reference at 1440 and 390 (by code review against the reference CSS).
- All motion blocks above are implemented with mobile + reduced-motion variants.
- CHANGELOG updated.
