# Mobile (365–767px)

- **One section = one screen.** Design each section to fit `calc(100svh - header)` at 390×844 (≈700px of content, ≈90% of the visible viewport) with a ~40px peek of the next section. Use `min-height: min(90svh, 760px)`.
- One idea, one visual, one action per screen. If it doesn't fit, move it into a horizontal swipe row or cut it. Never make the section taller.
- Breadth goes sideways: logos, creatives, phones, steps, reviews, included items, team, articles and city cards are horizontal rows with `scroll-snap-type: x mandatory`, a hidden scrollbar and the next card peeking 15–20%.
- Primary CTAs sit in the bottom 40% of the screen or in the sticky header. Tap targets ≥ 44px; inputs ≥ 16px font.
- Use `svh`/`dvh`, never bare `vh`. Respect `env(safe-area-inset-*)`.
- Page-level `scroll-snap-type: y proximity` is allowed; never `mandatory` (forms and FAQs must not trap the user).
- Test at 365×640, 390×844, 430×932 and 844×390 landscape.
