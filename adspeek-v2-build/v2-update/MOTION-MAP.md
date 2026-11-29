# MOTION-MAP — section and element animation for adspeek.in (GSAP)

Every section has (1) an entrance timeline and (2) element-level motion. Build all of it on the primitives in `02-MOTION-SYSTEM.md` (`useAnimPrimitives`, `data-anim`). Use `gsap.matchMedia()`:
- **desktop** `(min-width:1024px) and (pointer:fine)`: full motion, pins, cursor effects.
- **tablet** `(640–1023px)`: same entrances, no pins, no cursor effects.
- **mobile** `(<640px)`: entrances at 70% duration, no pins, no Lenis, no cursor/magnetic/tilt.
- **reduced motion**: nothing moves; everything visible; marquees static.

Global rules: animate `transform`, `opacity`, `clip-path`, `color`, SVG stroke only. Headings render visible in server HTML (masked transform reveal only, never `opacity:0` on an H1). Reveals trigger at `top 82%`, `once: true`. Default ease `expo.out`, 1.1s.

## Global (every page)

| Element | Animation |
|---|---|
| Header | Solid readable background (see UPDATE-PROMPT item C1). Hides on scroll down after 120px (`yPercent:-100`, 0.45s `power3.out`), returns on scroll up. Bottom hairline fades in after 40px. Active nav item: underline draws `scaleX 0→1` from left on load. Nav links desktop hover: text rolls up (duplicate line slides in from below, 0.35s). |
| "Get a quote" button | `magnetic` (desktop). Accent dot scales 1→1.6 on hover; on press scales 0.9. |
| Mobile menu | Night panel wipes down (`clipPath inset(0 0 100% 0) → inset(0)`, 0.6s `expo.inOut`); links rise as masked lines, stagger 0.06; two burger lines rotate into ×. Close reverses at 0.8× speed. |
| Section labels `(…)` | ScrambleText in on enter, 0.8s. |
| Section H2 | `split` (words masked, stagger 0.05); serif part arrives 0.15s later. |
| Buttons (all pills) | Fade/rise with their block; hover: background darkens 6%, dot nudges `x:3`. |
| Images in cards | `img-reveal` (clip from bottom + inner scale 1.2→1), then subtle scroll parallax `yPercent -6→6` (desktop). |
| CTA band | Heading `split`; accent glow (240px, blur 80px, 25% opacity) follows cursor inside the band (desktop); buttons stagger 0.08. |
| Footer | Columns `stagger` (0.06). Giant **adspeek** wordmark: chars rise `yPercent 100→0`, stagger 0.06, scrubbed from `top 90%` to `bottom bottom`; desktop: letters near cursor lift `y:-14` with falloff over 3 letters. |
| Page transition | Night panel wipes up on internal link click (0.5s), off the top after the route loads. Skip on reduced motion. |
| Cursor label | Desktop only: 84px accent circle "View" follows cursor over work/app cards (quickTo 0.35s), scales in/out. |

## Homepage

| Section | Entrance | Element motion |
|---|---|---|
| Hero card | Load timeline, total ≤1.4s: card fades in at full size → H1 lines slide up (masked, stagger 0.08) → "sell." clip-wipes left→right with a 6px accent underline that draws then fades → service list items ScrambleText (stagger 0.08) → "+" markers rotate 90→0 → statement `fade-up` → Latest launch card rises `y:40`. | Latest launch image: slow Ken Burns (scale 1.08→1, 6s). Service list hover: number turns accent, row shifts `x:6`. Scroll (desktop): card scales 1→0.94 and radius 28→40px (scrub); H1 `yPercent:-20`. |
| **Brand marquee (new)** | Strip fades in; first row of logos stagger in from `y:20`. | Infinite horizontal loop (`horizontalLoop` helper), desktop AND mobile. Speed ~40px/s; scroll velocity adds up to 3× speed and ±6° skew, scrolling up reverses direction. Desktop hover over strip: slows to 0.25×; hovered logo goes from 55% to 100% opacity. Reduced motion: static, horizontally scrollable. |
| About statement | Label scramble → statement `words` (each word colour scrubs dim→ink as it moves through the viewport). | Vertical divider `scaleY 0→1`; "About us" button rises. |
| What we do (2×2) | Grid lines draw in sequence (vertical then horizontal, 0.6s each). | Items `stagger`; hover: number scrambles, title shifts `x:8`. |
| Service band marquee | — | `horizontalLoop` + velocity skew (max 8°). |
| (01) Shopify | Giant "Shopify." `split-chars` scrubbed `top 85%→top 40%`, letter-spacing −0.02em→−0.065em. | Service rows: key slides `x:-20→0`, value fades, stagger 0.05. Store cards: `img-reveal` in Z order (stagger 0.12); auto-scrolling full-page screenshot inside each window (objectPosition 0%→100%, 14–18s yoyo, paused on hover/out of view); hover tilt ±4° and dots turn red/yellow/green. Facts strip: `timeline`. |
| (02) Apps | Giant "Apps." chars. | Three real app screenshots in phone frames (from `data/apps.json`): phones rise in sequence (`y:80→0`, stagger 0.15) with slight rotation (−4°, 0, 4° → 0); desktop: phones fan out on scroll (scrub, rotation ±6° and x ±40px) and tilt with mouse ±3°. App name + category captions fade under each. Rows list stagger. |
| (03) Automate | Forest card clip-reveals from the bottom. | Desktop pinned sequence (`end:+=160%`, scrub 0.8): per flow → When pill pops (`scale .8→1`), wire draws (`scaleX`), white dot travels the wire, Then pill pops, wire, Result pill pops with an accent glow pulse; earlier flows dim to 50% while the next plays. Mobile: each flow plays on enter with vertical wires. Tool chips drop in (`back.out(2)`). |
| (04) Ads | Giant "Ads." chars. | Creative concepts: 4 phone mockups (The Ordinary, IVL, Morning Recovery, Chewsy) as a fanned stack; on enter they deal out like cards (from a single pile to spread, stagger 0.12); desktop: drag/scroll moves the stack horizontally (Draggable or scrub), hovered mockup lifts `y:-12`. Results card (Pawnourish): accent line draws (fix: no `vector-effect` on the path), then numbers count up — 7.6× (1 decimal), 1.5×, 500+ (snap 1). Rows list stagger. |
| Process | Intro paragraph `words`. | Each step row: rule draws, heading activates as it crosses the centre (opacity .25→1, `x:40→0`, scrub), label scrambles. Mobile: `row` on enter. |
| "Start a project" marquee | — | `horizontalLoop`, velocity skew up to 12°; hover slows to 0.3× and text turns muted. |
| CTA | Heading `split`. | Image `img-reveal` + scroll scale 1.1→1; button `magnetic`. |

## /shopify-development

| Section | Animation |
|---|---|
| Hero | H1 lines → serif line wipe → lead → buttons → collage images `img-reveal` (offset 0.2s) → fact tiles stagger. Desktop: collage parallax (c1 slow, c2 fast) + mouse parallax ±12px in opposite directions. |
| Four ways we work | H2 `split`; rows `row` with hover shift. |
| Recent Shopify work | Desktop `h-scroll` pin (rail translates by its overflow, scrub 1); cards tilt with scroll velocity (rotationY max 6°). Mobile: native swipe + scroll-snap; cards fade in as they enter. Each card uses the store's full-page screenshot auto-scroll. |
| Brief builder | Steps stagger; chip select: `scale .94→1` + accent ring fill (0.3s); summary counters tween to the new value and flash accent 0.6s; mobile sticky "N selected · Send my brief" bar slides up while the builder is in view. |
| Included / Process | `timeline`. |
| FAQ | Items stagger; answer height `0↔auto` 0.5s `power3.inOut`; + rotates 45°. |
| CTA | Shared CTA motion. |

## /applications

| Section | Animation |
|---|---|
| Hero | H1 lines → right side: the 3 featured app screenshots in phone frames rise and fan (same as homepage Apps) → lead/buttons. |
| What we build | Cards stagger; each card's mini visual animates once on enter (bars grow, skeleton lines wipe, accent pulse); desktop hover replays it. |
| Apps we've shipped | All 5 apps from `data/apps.json`: phone screenshots `img-reveal`, captions fade; desktop cursor "View" label; card opens the Play Store link. |
| How we build | `timeline`. |
| Stack chips | Drop in from random `y:-40…-80`, `back.out(2)`, stagger 0.03; hover lift `y:-4`. |
| FAQ / CTA | Shared. |

## /automation

| Section | Animation |
|---|---|
| Hero (forest) | H1 lines → pills drop in with wires drawing between → result pill flashes accent; then loops every 6s (dot travels down, result pulses). |
| The problem | `words`. |
| Flow library | Desktop pin across 6 flows (`end:+=220%`); group labels scramble as their group starts. Mobile: per-flow on enter. |
| WhatsApp phone | Chat plays like a conversation: typing dots (0.9s) → message pops (`scale .9, y:10`) → next; "Confirm order" gets a tap ripple before the reply; matching check rows tick in sync. |
| Tools / Process / FAQ / CTA | Chips drop; `timeline`; shared. |

## /performance-marketing

| Section | Animation |
|---|---|
| Hero | H1 lines → Pawnourish results chart: path draws (1.6s) → baseline dashes draw → 7.6×, 1.5×, 500+ count up. |
| Channels (Meta / Google) | Huge words `split-chars`; rows stagger; hover: card lifts `y:-6`, word shifts `x:8`. |
| Creative lab | The 4 creative mockups deal out as cards; result bars fill one by one; best performer lifts with accent glow and its label scrambles to "Winner · scaling". |
| Tracking checklist | Circles draw (DrawSVG) then fill accent; text rises; stagger 0.1. |
| Process / FAQ / CTA | `timeline`; shared. |

## /work

| Section | Animation |
|---|---|
| Header + filters | "Work." `split-chars`; count label counts to 14 (9 stores + 5 apps); filter pills stagger. |
| Grid | Stores from `data/portfolio.json` (published), apps from `data/apps.json`. Cards `img-reveal` on enter; store cards auto-scroll their full-page screenshot; filter change uses `Flip` (0.7s `expo.inOut`, stagger 0.04, leaving cards scale to 0.9 and fade). Desktop cursor "View" label. |
| Brand marquee | Same component as homepage. |
| CTA | Shared. |

## /about

| Section | Animation |
|---|---|
| Hero | H1 `split-lines` then dim words settle; brand image `img-reveal` then scroll scale 1→1.08. |
| Story | Paragraph lines reveal (stagger 0.06). |
| Numbers | `count` (2+, 9, 5, 4 or whatever the page shows); tiles stagger. |
| Beliefs | `row`. |
| Studio map | Grid fades, roads draw, pin drops `y:-60→0` `bounce.out`, accent ring pulses every 2s. |

## /contact

| Section | Animation |
|---|---|
| Hero + form | "Let's talk." `split-chars`; contact rows stagger with top lines drawing; form card rises; fields stagger 0.05; focused field outline draws in. Submit: button shrinks to a circle → spinner → check; card content swaps to the success message (masked line reveal). |
| Next steps / FAQ | `timeline`; shared FAQ. |

## Old-design pages (/services, /locations, /questions, /guides, legal)
After restyling with v2 components: H1 `split-lines`, sections `fade-up`, card grids `stagger`. No pins.
