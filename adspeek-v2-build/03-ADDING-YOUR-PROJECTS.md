# 03 — Adding your stores and apps

## Shopify stores — already real
Store cards read from the existing `data/portfolio.json` (14 stores, with full-page desktop and mobile screenshots in `public/portfolio/`). To add a store:
1. Add an entry to `data/portfolio.json` (`id`, `name`, `url`, `group`, `platform`, `description`, `role`, `published`).
2. Run `npm run capture:portfolio` to create its `desktop` / `mobile` screenshots.
3. Fill the `role` for the big brands (Roots, Simons, Mark's, Stance, Sporting Life, Yellow) with what adspeek actually did.

## Applications — placeholders for now
App cards read from `data/apps.json`. Each entry: `name`, `client`, `url`, `category`, `tags`, `role`, `image` (16:10 screenshot in `public/images/v2/`), `featured`, `published`.
The current images (Homelo, yoga app, architect site) are stand-ins from your adspeek folder — replace them with your real apps before going live.

## Prompt to give Antigravity after you update the data
> Read `data/portfolio.json` and `data/apps.json`. Update the store and app cards on /, /shopify-development, /applications and /work to match. Stores use the auto-scrolling window from `adspeek-v2-build/02-MOTION-SYSTEM.md`. Push only changed files and add a CHANGELOG entry.

## Auto-scrolling window (spec)
- Frame keeps its aspect ratio; the full-page image uses `object-fit: cover; object-position: 50% 0%`.
- GSAP tween `objectPosition: "50% 100%"` over 14–18s (vary per card), `ease: "sine.inOut"`, `repeat: -1, yoyo: true, repeatDelay: 1`. Pause on hover/focus. Run only in view (ScrollTrigger `toggleActions: "play pause resume pause"`). Static on reduced motion.
