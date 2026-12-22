# Motion (GSAP)

- Register plugins once in `lib/gsap.ts` (client-only). Every animated component uses `useGSAP(() => …, { scope })`, so everything is cleaned up on unmount and route change.
- All responsive and motion variants go through `gsap.matchMedia()` with `isMobile`, `isTablet`, `isDesktop`, `reduce` and `canHover` conditions.
- Animate only `transform`, `opacity` and `clipPath`. Use `will-change` only while a tween runs.
- Set starting states with `gsap.set()` / `autoAlpha` inside `useGSAP`, never with CSS `opacity: 0`, so no-JS users and crawlers see everything.
- Call `ScrollTrigger.refresh()` after `document.fonts.ready`, after LCP images load, and after any accordion, tab or filter changes height.
- Pause infinite loops (work ring, marquees, rotating badges) when they are off-screen or the tab is hidden. Every loop longer than 5 s has a pause button.
- Reduced motion: no loops, no parallax, no pinning, no SplitText; 0.2 s fades only.
- No pinned sections on phones. Each mobile section gets one short entrance (≤ 0.8 s).
- Hero work ring: desktop R≈900, perspective 1100, cards 270×360; mobile 10 cards 124×178, R 225, perspective 315, stage 250px. Keep perspective > R. Fall back to a flat marquee when `preserve-3d` is unsupported or on Save-Data.
