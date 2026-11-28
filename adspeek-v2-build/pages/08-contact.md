# 08 — Contact (`/contact`)

Reference: `design-reference/contact.html`. Copy all text exactly from the matching `data-section` in that file. Keep `[placeholders]`.

Header and footer come from the shared layout (Phase 1).

## 1. Contact hero + form  `[data-section="hero"]`

**Layout & responsive**
- 1fr / 1.15fr: label, giant "Let's *talk.*", lead, contact list (WhatsApp, email, studio, Instagram); right: white form card (name, WhatsApp, email, brand/website, "What do you need?" chips, message, submit). Stacks below 1024; form fields 1 column on mobile. Padding 56 top.
- If the URL has `?brief=…` (from the Shopify builder), pre-select "Shopify store" and pre-fill the message with the brief summary.
- POST to the **existing** `/api/inquiry` endpoint with the same payload shape the current `components/contact/BriefForm.tsx` uses (keep the Meta Pixel Lead event it fires). Show inline validation and a success state.

**Motion**
- "Let's talk." `split-chars`; contact rows `stagger` with their top lines drawing.
- Form card rises; fields stagger 0.05; focused field gets an ink outline that draws in (clip).
- Submit: button shrinks to a circle, shows a spinner, then morphs into a check and the card content swaps to the success message with a masked line reveal.

## 2. What happens next  `[data-section="next"]`

**Layout & responsive**
- Strip4. Padding: standard section (120/88/64) unless stated.

**Motion**
- `timeline`.

## 3. FAQ  `[data-section="faq"]`

**Layout & responsive**
- 3 items. Padding 0 top.

**Motion**
- As Shopify FAQ.

## Done when
- Matches the reference at 1440 and 390 (by code review against the reference CSS).
- All motion blocks above are implemented with mobile + reduced-motion variants.
- CHANGELOG updated.
