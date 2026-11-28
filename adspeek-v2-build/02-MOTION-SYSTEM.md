# 02 — Motion system (GSAP)

Goal: motion that feels designed for each section — masked type reveals, scroll-scrubbed colour, pinned sequences, velocity-driven marquees, Flip layouts — never generic "fade up everything".

## 1. Setup
```ts
// lib/motion/gsap.ts
"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";
gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, DrawSVGPlugin, Flip, useGSAP);
gsap.defaults({ ease: "expo.out", duration: 1.1 });
export { gsap, ScrollTrigger, SplitText, Flip };
```
- `components/motion/MotionProvider.tsx` (client) wraps the app in `app/layout.tsx`:
  - Adds `js-motion` to `<html>` on mount (so content is visible if JS fails).
  - Starts **Lenis** only on `(min-width:1024px) and (pointer:fine)`: `lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t*1000)); gsap.ticker.lagSmoothing(0)`.
  - Calls `ScrollTrigger.refresh()` after fonts load (`document.fonts.ready`) and after images in view load.
  - On route change: kill all triggers in the old page context, scroll to top, refresh.
- Each page section uses `useGSAP(() => {...}, { scope: ref })` so everything is cleaned up automatically.
- Use `gsap.matchMedia()` with three contexts: `desktop: (min-width:1024px)`, `tablet: (min-width:640px) and (max-width:1023px)`, `mobile: (max-width:639px)`, plus `reduce: (prefers-reduced-motion: reduce)`. When `reduce` matches: no animations, everything visible, marquees static.

### Hidden start states (CSS)
```css
html.js-motion [data-anim="fade-up"],
html.js-motion [data-anim="stagger"] > *,
html.js-motion [data-anim="card"] { opacity: 0; }
@media (prefers-reduced-motion: reduce) { html.js-motion [data-anim] , html.js-motion [data-anim] > * { opacity: 1 !important; transform: none !important; clip-path: none !important; } }
```
Text reveals hide via SplitText masks, so headings never flash.

## 2. Timing language
| Name | Duration | Ease | Use |
|---|---|---|---|
| reveal | 1.1–1.3s | `expo.out` | type, images |
| snap | 0.5s | `power3.out` | chips, buttons, hovers |
| scrub | scrub: 0.6–1 | `none` | scroll-linked |
| stagger-text | 0.06–0.08 per line/word | — | |
| stagger-items | 0.05–0.08 | — | grids |
Default ScrollTrigger start: `top 82%` for reveals, `once: true`.

## 3. Primitives (driven by `data-anim`)
Build one hook `useAnimPrimitives(scopeRef)` that finds and animates these inside a section.

| data-anim | Behaviour |
|---|---|
| `split-lines` | SplitText `type:"lines", mask:"lines"`. Lines `yPercent:110 → 0`, stagger 0.08, 1.2s. On hero: plays on load (delay 0.15). |
| `split-chars` | SplitText chars masked; `yPercent:100, rotate: 6 → 0`, stagger 0.025 from "start". Used on giant words ("Work.", "Let's talk."). |
| `split` | Section H2: words masked, `yPercent:100 → 0`, stagger 0.05, on enter. The serif part arrives 0.15s later. |
| `words` | Reading highlight: split words, each word's colour scrubs from `--dim` to `--ink` as the paragraph moves from `top 75%` to `bottom 45%` (scrub 0.6). Words already dim in the design end at `--dim` → `#6B7068` (slightly darker), not ink. |
| `fade-up` | `y:24, opacity:0 → 0`, 0.9s. |
| `stagger` | Direct children `y:30, opacity:0`, stagger 0.06. Grids stagger from `"start"`; tiles grid uses `grid:"auto", from:"center"`. |
| `card` | Same as stagger item, plus on desktop hover: tilt with `quickTo` rotationX/rotationY ±4°, `transformPerspective:900`. |
| `img-reveal` | Wrapper `clipPath: inset(100% 0 0 0) → inset(0% 0 0 0)` 1.3s `expo.out`, inner `img` `scale:1.25 → 1`. Then a scroll parallax on the image `yPercent:-6 → 6` (scrub) on desktop only. |
| `row` | Big rows: the row's top border is a pseudo element → animate a real `<span class="rule">` `scaleX:0 → 1` (origin left, 1s), heading masked lines rise, description fades 0.2s later. Desktop hover: heading `x: 24`, label scrambles to `(view)` and back. |
| `timeline` | Strip4: top border draws left→right (scaleX, 1.2s), then each column's `step n` scrambles (ScrambleText, chars "0123456789") and title/text rise, stagger 0.12. |
| `count` | Numbers inside `b` tween from 0 with `snap: 1` on enter, 1.6s `power2.out`. Keep "+" suffix. |
| `magnetic` | Desktop pointer only: element follows cursor within its box using `gsap.quickTo(el,"x",{duration:.4,ease:"power3"})` at 0.3 strength; inner dot scales to 1.6 on hover; resets on leave. |
| `parallax` / `parallax-fast` | Scroll `yPercent` −8→8 / −16→16 (scrub). Hero collage also follows mouse ±12px (desktop). |
| `h-scroll` | Desktop: pin the section and translate the rail by `-(rail.scrollWidth - rail.clientWidth)` with scrub 1; `end: () => "+=" + distance`; `invalidateOnRefresh`. Tablet/mobile: native swipe with `scroll-snap-type:x mandatory`. |
| `flip-grid` | Work filters: on change, `Flip.getState(cards)`, toggle visibility, `Flip.from(state,{duration:.7, ease:"expo.inOut", stagger:.04, absolute:true, onEnter: el => gsap.fromTo(el,{opacity:0,scale:.9},{opacity:1,scale:1}), onLeave: el => gsap.to(el,{opacity:0,scale:.9})})`. |
| labels `(…)` | Every `.lbl` inside a section heading scrambles in on enter (ScrambleText, 0.8s, chars "lowerCase"). |

### Global behaviours
- **Header:** `ScrollTrigger.create({ start: 0, end: "max", onUpdate: self => gsap.to(header, { yPercent: self.direction === 1 && self.scroll() > 120 ? -100 : 0, duration: .45, ease: "power3.out" }) })`. Adds a 1px bottom border after 40px scroll. Mobile menu: full-screen night panel; links rise with masked lines stagger 0.06; the two menu lines morph into ×.
- **Marquee (service band + "Start a project"):** use GSAP's `horizontalLoop` helper (from the GSAP docs). Base speed 1. On scroll, `ScrollTrigger.getVelocity()` → `timeScale` up to 4× and `skewX` up to ±8° (quickTo, settle back over 0.8s). Scrolling up reverses direction.
- **Footer wordmark:** split chars; as the footer enters (`top 90%` → `bottom bottom`, scrub 0.8) each letter rises `yPercent:100 → 0` with stagger 0.06. Desktop: letters near the cursor lift `y:-14` with falloff over 3 letters (quickTo).
- **Cursor label (Work + store cards, desktop):** a 84px accent circle with the text "View" follows the cursor (quickTo x/y, 0.35s) and scales in on card hover, out on leave. Hidden on touch.
- **Page transition:** on internal link click, a night panel wipes up (`yPercent: 100 → 0`, 0.5s `expo.inOut`), route changes, panel wipes off the top. Skip on reduced motion.

## 4. Performance rules
- Animate only `transform`, `opacity`, `clip-path`, `color` (word highlight), and SVG stroke.
- Never animate width/height/top/left. FAQ height uses GSAP `height:"auto"` on the answer wrapper only.
- `will-change` only while animating (GSAP handles it via `force3D`).
- At most 2 pinned sections per page on desktop. **No pinning on mobile.**
- Split text again on resize (`SplitText` with `autoSplit: true` + `onSplit`).
- Lazy-create section timelines with ScrollTrigger; nothing heavy on load except the hero.

## 5. Section-specific motion
Each page file lists its sections with a **Motion** block. Those blocks use the primitives above plus custom timelines described there.

## 6. Motion QA checklist
- Reduced motion: all content visible, no movement, marquees static.
- JS disabled: all content visible (no `js-motion` class).
- No layout shift from split text (check headings keep the same height before/after split).
- Pins: correct end distance after resize; no jump when Lenis is on.
- Mobile: no pins, no Lenis, no cursor effects, no magnetic buttons.
- Every ScrollTrigger is created inside `useGSAP` scope and is killed on unmount.
- 60fps target: no more than ~150 split elements animating at once.
