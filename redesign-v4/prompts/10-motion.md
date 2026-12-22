# Prompt 10 — Motion pass

Read: `DESIGN-SYSTEM.md › Motion`, `INTERACTIONS.md §14`. Use the existing `lib/gsap.ts` (ScrollTrigger, SplitText, Flip) and Lenis setup.

Implement every effect in the motion table with `ScrollTrigger` and `scrub` so it reverses on scroll up. Use `gsap.matchMedia()`:
- `(prefers-reduced-motion: no-preference) and (min-width: 701px)`: everything.
- `(prefers-reduced-motion: no-preference) and (max-width: 700px)`: reveals, ribbons, staircase, word ink, footer letters; no parallax columns, no hero zoom.
- reduced motion: nothing; final states.
Rolling word, ticker and badge spin are CSS animations; pause them with `animation-play-state` when off-screen (IntersectionObserver) and under reduced motion.
Kill and rebuild triggers on route change; call `ScrollTrigger.refresh()` after fonts and images load. No layout shift: set final layout in CSS, animate only transform, opacity and clip-path.
Check at 60 fps on a mid-range Android (Chrome DevTools 4× CPU throttle). Long tasks under 50 ms.
