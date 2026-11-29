# MOBILE-MOTION — GSAP motion plan for phones (all pages)

Applies to `max-width: 639px`, and to tablets (640–1023px) unless a row says otherwise. Desktop motion stays as in `MOTION-MAP.md` and `UPDATE-3.md`. Branch: `feat/mobile-motion`. Never push to `main`.

## 1. Mobile rules (apply everywhere)
| Rule | Value |
|---|---|
| Where it lives | `gsap.matchMedia()` key `mobile: "(max-width: 639px) and (prefers-reduced-motion: no-preference)"`; tablet key `(640–1023px)` uses the same timelines at 0.85× duration. Reduced motion = everything visible, nothing moves, loops static. |
| Scrolling | Native scroll only: no Lenis, no `scrub` smoothing above 0.5, **no pins**, no `position: fixed` scroll scenes. |
| Trigger point | `start: "top 88%"`, `once: true` for reveals. |
| Timing | Duration 0.6–0.8s (desktop × 0.7); stagger 0.04–0.06; move distance 16–24px (never more than 32px); ease `power3.out` (cheaper and calmer than `expo.out` on phones). |
| Text splitting | `SplitText.create(el, { type: "lines", mask: "lines", autoSplit: true })` for paragraphs and H2s; `chars` only for giant single words (≤ 12 characters). Headings are visible in server HTML; the transform-only reveal starts within 100ms of load. |
| Touch feedback | Every button, card, chip and tab: on `pointerdown` scale to 0.97 (0.12s), back to 1 on release (0.2s, `back.out(2)`). No hover effects, no magnetic buttons, no cursor label, no tilt. |
| Loops | Marquees, the workflow canvas and the chat replay run only while in view (`toggleActions: "play pause resume pause"`) and pause when the tab is hidden. |
| Performance budget | Fewer than 60 animated elements per screen at once; animate `transform` and `opacity` only (plus SVG stroke for line draws); no `filter`/`box-shadow` animation; images `loading="lazy"` except the hero; call `ScrollTrigger.refresh()` after fonts and images load and on orientation change. |
| Viewport | Use `100svh` for full-height blocks; respect `env(safe-area-inset-bottom)` for sticky bars. |

## 2. Shared components (every page)
| Element | Mobile motion |
|---|---|
| Header | Hides on scroll down after 80px (`yPercent:-100`, 0.3s), returns on scroll up; hairline fades in after 24px. Logo and menu button fade in on load (0.4s). |
| Mobile menu | Panel wipes down (`clipPath inset(0 0 100% 0) → inset(0)`, 0.5s `power4.inOut`). Links rise as masked lines (stagger 0.05). "Get a quote" pill scales 0.9 → 1 last. Contact lines fade in. Burger lines rotate into ×. Close reverses at 1.3× speed. Body scroll is locked while open. |
| Section labels "(…)" | ScrambleText 0.6s on enter (lowercase chars). |
| Section H2 | Masked lines rise 20px, stagger 0.06; the serif italic part fades in 0.1s later. |
| Giant words (Shopify., Apps., Automate., Ads., Work., Let's talk.) | Chars rise `yPercent 100 → 0` with `rotate 6 → 0`, stagger 0.025, 0.7s, on enter (no scrub on phones). |
| Body paragraphs | Lines reveal (stagger 0.04). Long statements use a light word highlight: dim → ink in 3 steps as the paragraph crosses the middle of the screen (`scrub: 0.3`, max 40 words animated). |
| Buttons | Rise with their block; touch feedback (rule above). |
| Images | Clip reveal from the bottom (`inset(100% 0 0 0) → inset(0)`, 0.7s) + inner scale 1.12 → 1. No parallax on phones. |
| Brand marquee | Infinite loop at ~28px/s. A swipe on the strip nudges it faster in that direction (Observer `onChangeX`, velocity capped at 3×, settles back over 0.8s). No skew on phones. |
| Service and "Start a project" marquees | Loop at base speed; scroll velocity adds up to 2× speed, no skew. |
| FAQ | Tap opens: answer height 0 → auto (0.35s), lines fade in, + rotates to ×. Only one item open at a time. |
| CTA band | Heading lines reveal; the italic word's SVG underline draws (0.5s); buttons stack and rise (stagger 0.06). Image clip reveal. |
| Footer | Columns fade up (stagger 0.05). The giant wordmark letters rise once on enter (stagger 0.04, 0.8s) — no scrub, no cursor effect. |
| Page transition | Simple: night panel wipe up 0.35s, or crossfade 0.25s. Skip on reduced motion. |

## 3. Homepage
| Section | Mobile motion |
|---|---|
| Hero card | Load timeline ≤ 1.1s: card fades in → H1 lines rise (stagger 0.07) → "sell." clip-wipes left → right with a short accent underline → service list rows fade up (stagger 0.05) → statement lines → Latest launch card rises 20px and its image does a slow scale 1.06 → 1 (4s). No scroll scale of the card. |
| Brand marquee | As in shared components. |
| About statement | Light word highlight; "About us" button rises. The 2×2 "What we do" becomes a list: each item's top rule draws left → right (0.4s), then its text rises (stagger 0.08). |
| (01) Shopify gallery | Swipe gallery with `scroll-snap` (no pin, no `x` tween). GSAP reads the track's `scrollLeft` on scroll (rAF-throttled): the centred card is at scale 1 and opacity 1, its neighbours at scale 0.94 and opacity 0.6. A progress line under the gallery fills with position, plus a counter "3 / 9". The first card's image clip-reveals on enter; others reveal as they snap in. Service rows: keys slide 16px, values fade (stagger 0.04). Facts strip: rule draws, items rise. |
| (02) Apps | All 5 phones in a swipe row with snap. On enter, phones rise in sequence (`y:40 → 0`, stagger 0.1) with rotation −3° / 0 / 3° → 0. The centred phone gets a soft accent glow ring (opacity only). Captions fade under each. |
| (03) Automate canvas | Tabs become a horizontal chip row (active chip: background slides with Flip). The canvas becomes a vertical stepper: node → connector line (`scaleY` draw) → next node. A packet dot travels down the connector, each node lights accent and its icon pops (`scale .8 → 1`, `back.out(1.7)`), the status line types the step, and the progress bar fills. At the end the "Completed" chip springs in. Autoplay once on enter; the next flow starts when the user taps a chip (no auto-advance loop, to save battery). Tap the canvas to replay. |
| (04) Ads | Creative concepts: the 4 phone mockups as a swipe stack; on enter they deal from a pile to a horizontal row (stagger 0.1). The active mockup sits at scale 1, the others at 0.92. Results card: the line draws (0.9s), then 7.6× (1 decimal), 1.5× and 500+ count up (snap). |
| Process | Every step row shows its 72px image thumbnail (from UPDATE-4 H2). When a row reaches the centre of the screen: the thumbnail expands to a 16:10 image under the heading (height 0 → auto, 0.4s) and collapses when the next row becomes active. Its rule draws and its heading goes from 40% to 100% opacity. Only one row is expanded at a time. |
| Start a project marquee | Loop + velocity speed. Tapping it opens /contact with the touch feedback scale. |
| CTA | Shared CTA band motion; camera-shoot image clip reveal. |

## 4. /shopify-development
| Section | Mobile motion |
|---|---|
| Hero | H1 lines → serif line wipe → lead → buttons → collage: the two images clip-reveal one after another (offset 0.15s). No mouse or scroll parallax. Fact tiles rise (stagger 0.06). |
| Four ways we work | Rows: rule draws, heading lines rise, description fades. The side image (03-design-desk) clip-reveals above the list. |
| Recent Shopify work | Swipe gallery with centred-card scaling, progress line and "n / 9" counter (as on the homepage). |
| Brief builder | Steps rise in turn. Chip tap: `scale .94 → 1` + accent ring fills. A sticky bottom bar "N selected · Send my brief" slides up (`yPercent 100 → 0`) when the builder enters the view and down when it leaves; its count rolls (old number slides up, new number slides in). |
| Included / Process | Rule draws, steps rise with a ScrambleText "step n". |
| FAQ / CTA | Shared. |

## 5. /applications
| Section | Mobile motion |
|---|---|
| Hero | H1 lines → 3 featured phones rise and fan (−4° / 0 / 4° → 0) → lead and buttons. |
| What we build | Cards rise one by one (stagger 0.06); each card's mini visual plays once on enter (bars grow, lines wipe, accent pulse). |
| Apps we've shipped | Swipe row of 5 phones with centred scaling and snap; tapping a card opens the Play Store link. |
| How we build | 06-dev-night image clip reveal; steps rise with the rule drawing. |
| Stack chips | Chips pop in from `y:-24` with `back.out(2)`, stagger 0.03. |
| FAQ / CTA | Shared. |

## 6. /automation
| Section | Mobile motion |
|---|---|
| Hero (forest) | H1 lines → 3 pills drop in with vertical wires drawing between → the result pill flashes accent once. Plays once (no loop on phones). |
| The problem | Light word highlight. |
| Flow library | Vertical stepper canvas (as on the homepage), chip-row tabs; each flow plays once when tapped or when its group scrolls into view. No pin. |
| WhatsApp phone | Chat plays like a conversation: typing dots (0.7s) → message pops (`scale .92, y:8`) → next. "Confirm order" gets a tap ripple before the reply. The phone is 300px wide and centred. The check rows tick in sync. |
| Tools / How it's set up | Chips pop; the 09-whiteboard image clip-reveals; steps rise. |
| FAQ / CTA | Shared. |

## 7. /performance-marketing
| Section | Mobile motion |
|---|---|
| Hero | H1 lines → results chart: the line draws (1s) → baseline dashes → numbers count up. |
| Channels (Meta / Google) | Cards stack; each card's big word chars rise; rows fade up. The 04-strategy image clip-reveals. |
| Creative lab | Swipe stack of the 4 mockups (deal-in on enter). Result bars fill one by one (0.6s each); the winner card gets the accent label scramble "Winner · scaling". The 02-studio-moodboard and 08-audio-session images reveal as a two-up row. |
| Tracking checklist | Circles draw then fill accent; text rises (stagger 0.08). |
| Process / FAQ / CTA | Shared. |

## 8. /work
| Section | Mobile motion |
|---|---|
| Header | "Work." chars rise; the count rolls up to 14; filter chips rise (stagger 0.05). |
| Filters | Tapping a chip: the active background slides to it (Flip). The grid re-flows with Flip (0.5s `power3.inOut`, stagger 0.03); leaving cards fade and scale to 0.95. |
| Grid | One column; each card's image clip-reveals on enter and its meta line fades in after. Touch feedback on tap; opens the live URL. |
| Brand marquee / CTA | Shared. |

## 9. /about
| Section | Mobile motion |
|---|---|
| Hero | H1 lines; dim words settle; the 05-team-laptops image clip-reveals and then slowly scales 1.06 → 1 (3s). |
| Story | Lines reveal per paragraph. |
| Numbers | Tiles rise (stagger 0.06); numbers count up. |
| Beliefs | Rows: rule draws, heading lines rise. |
| Inside the work strip | Horizontal photo strip drifting slowly (~20px/s); a swipe nudges it (Observer); pauses out of view. |
| Studio | Map: grid fades, roads draw, pin drops (`bounce.out`), ring pulses 3 times then stops. The 07-client-meeting image clip-reveals. |
| CTA | Shared. |

## 10. /contact
| Section | Mobile motion |
|---|---|
| Hero | "Let's talk." chars rise; contact rows: top lines draw, text rises (stagger 0.05). |
| Form | The card rises; fields fade up (stagger 0.04). The focused field's outline draws in (0.2s). "What do you need?" chips use touch feedback. On submit: the button shrinks to a circle → spinner → check, and the card swaps to the success message (masked lines). |
| What happens next | 07-client-meeting image clip-reveals; steps rise. |
| FAQ | Shared. |

## 11. /guides, /services, /locations, /questions, legal pages
H1 lines rise; sections fade up 16px; card grids rise (stagger 0.05); article images clip-reveal; table of contents and FAQ use the shared patterns. Nothing else.

## 12. Mobile QA
- Test at 360×740, 390×844 and 412×915 (portrait), plus 844×390 (landscape), in Chrome DevTools device mode.
- Scroll every page top to bottom: no overlap, no jump, no horizontal page scroll, nothing stuck invisible.
- Swipe galleries: snap works, centred-card scaling follows the finger without lag, progress line and counter update.
- Reduced motion on: everything visible and static.
- Lighthouse mobile: no layout shift from split text (CLS < 0.1); LCP element is the hero H1 or image and is visible without waiting for animation.
- Report every section as Done / Not done.

---

## PROMPT FOR ANTIGRAVITY (paste below this line)

Implement the mobile motion plan on the live adspeek.in site (this repo). Work on branch feat/mobile-motion; never push to main.
Read adspeek-v2-build/v2-update/MOBILE-MOTION.md fully (sections 1–12), plus MOTION-MAP.md, UPDATE-3.md and UPDATE-4.md for context. Desktop motion must stay exactly as it is.
Rules: no live inspection; build everything inside gsap.matchMedia with the mobile and tablet keys from section 1 and a reduced-motion fallback; native scroll on phones (no Lenis, no pins); transform/opacity/SVG stroke only; headings visible in server HTML; push only changed code; no arrows on buttons/links; CHANGELOG entry after each phase.
First reply: a plan mapping every row in sections 2–11 to the component file you will change. No code. STOP.
Phase 1: section 1 rules + section 2 shared components + section 3 homepage. STOP.
Phase 2: sections 4–7 (Shopify, Applications, Automation, Performance). STOP.
Phase 3: sections 8–11 (Work, About, Contact, other pages). STOP.
Phase 4: section 12 QA (typecheck, lint, build, the device sizes listed), then report every section as Done / Not done. STOP.
