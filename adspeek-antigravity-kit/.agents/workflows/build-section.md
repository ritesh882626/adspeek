---
description: Build one page section from the design files, desktop and mobile, with GSAP
---

1. Ask which page and section to build if it is not given (for example: Home › Shopify showcase).
2. Read the matching block in `design-source/<Page>.dc.html` (desktop) and `design-source/Mobile<Page>.dc.html` (mobile), plus the section's spec in `docs/BUILD-SPEC.md`.
3. Write a short plan: component name, props, content source (`content/*.ts`), the GSAP timeline per breakpoint, and the reduced-motion fallback. Wait for approval.
4. Build the component with semantic HTML first (it must read well with JS off), then styles, then GSAP inside `useGSAP` and `gsap.matchMedia()`.
5. Open it in the browser at 365, 390, 768, 1024 and 1440 px. Fix any horizontal overflow, clipped text or overlap.
6. Check with reduced motion on, keyboard only, and a screen reader pass on the headings.
7. Attach screenshots for each width to the walkthrough and list anything that differs from the design, with the reason.
