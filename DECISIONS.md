# DECISIONS — adspeek.in (`adspeek-antigravity-kit`)

1. **Coexistence with Live `/quote/` & `/api/quote/*`:** Built on branch `feat/v3-rebuild` while preserving `/quote/`, `/quote/team/`, `/api/quote/*`, and `/api/inquiry` so the live quote builder continues working uninterrupted.
2. **Package Manager:** Kept `npm` (`package-lock.json`) since the repo is already configured with npm lockfile and scripts.
3. **Font Mapping:** Loaded `Space_Grotesk`, `Inter`, and `Caveat` in `app/layout.tsx` (`--font-space-grotesk`, `--font-inter`, `--font-caveat`) and mapped `--font-sans` to `Inter` for body text.
4. **Tokens & Legacy Compatibility:** Imported `tokens/tokens.css` in `app/globals.css` and mapped kit colors under `brand.*` in `tailwind.config.ts` while retaining existing `ink`/`paper`/`line` CSS variables so `/quote` and existing routes remain styled until replaced.
5. **Lenis Smooth Scroll:** Enabled strictly on `(min-width: 1024px) and (pointer: fine)` when `prefers-reduced-motion` is not set; disabled on `/quote*` routes.
