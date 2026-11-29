# UPDATE-4 — homepage scroll overlap + process images (29 Nov 2026)

Live site after commit `d133f9f`. Branch: `fix/home-scroll`. Never push to `main`.

## H1 — Homepage sections overlap while scrolling (bug, desktop ≥1024px)
**What happens (measured at 1440×900):** when you reach the (01) Shopify section, it gets pinned (`position: fixed`), but the page keeps no space for the pin. The next section, (02) Apps, scrolls up over the pinned Shopify section. The overlap grows from 108px to 1,522px over the pin. The pinned section is also 1,406px tall in a 900px window, so its bottom half, including the store gallery, sits off-screen while pinned.

**Causes (in `components/home/v2/HomeShopify.tsx`, lines ~107–125):**
1. `pin: true` pins the whole `<section>`, which is a direct child of `<main className="flex flex-col">`. GSAP turns `pinSpacing` off by default when the pinned element's parent is `display:flex`. The pin-spacer has `padding: 0`, so no scroll space is added.
2. The pinned element (the full section, 1,406px) is taller than the viewport.
3. The gallery track keeps `overflow-x-auto snap-x` on desktop while GSAP also moves it with `x`.

**Fix:**
- Pin only the gallery block, not the whole section. Wrap the gallery header + track in `<div ref={pinRef}>` whose height is ≤ `100vh − header` (about 620–700px on desktop). Keep the SectionHead, service rows and facts strip outside the pin, so they scroll normally.
- ScrollTrigger: `trigger: pinRef.current, pin: pinRef.current, pinSpacing: true` (set it explicitly), `start: "top top+=96"` (below the sticky header), `end: () => "+=" + (track.scrollWidth - track.clientWidth)`, `scrub: 0.8`, `anticipatePin: 1`, `invalidateOnRefresh: true`.
- Desktop only (`gsap.matchMedia('(min-width:1024px)')`): set the track to `overflow: visible`, no scroll-snap. Mobile and tablet keep `overflow-x-auto snap-x` and no pin.
- After images load, call `ScrollTrigger.refresh()` (already handled by MotionProvider; check it covers this section's images). With Lenis on, make sure `lenis.on('scroll', ScrollTrigger.update)` is wired.
- Apply the same rule to any other pin on the site: an explicit `pinSpacing: true`, a pinned element shorter than the viewport, and never pinning a direct child of a flex container without an explicit `pinSpacing`.
- Check: scroll slowly from the hero to the footer at 1440×900, 1280×800 and 1024×768. No section may cover another. After the gallery finishes, (02) Apps starts directly below with normal spacing.

## H2 — Process: images on hover for every step
Currently only Discovery and Design have images (`components/home/v2/HomeProcess.tsx`); Build, Launch and Grow show nothing. Give all 5 steps an image (files are in `public/images/lifestyle/`, from `v2-update/assets/lifestyle/`):

| Step | Image | Alt text |
|---|---|---|
| Discovery | 09-whiteboard-planning.jpg | Two people mapping ideas on a whiteboard |
| Design | 03-design-desk.jpg | Design work open on a laptop beside a moodboard screen |
| Build | 06-dev-night.jpg | Developer working across two monitors |
| Launch | 07-client-meeting.jpg | Two people reviewing a project at a meeting table |
| Grow | 04-strategy-presentation.jpg | Team presentation on social commerce results |

- The same hover behaviour for all steps: the image clips in from the left, rotates −3° → 0, follows the cursor ±20px. Keep `sizes="240px"`.
- Mobile/tablet (no hover): show the step's image as a small 72px rounded thumbnail at the left of each step row, or reveal it when the row scrolls into the centre. Pick one and apply it to all steps.
- Remove the `hasImage` checks once every step has an image. Make sure each image isn't requested at 3840px (the live site requests `w=3840` for these; the `sizes` prop must match the rendered size).

## QA
Typecheck, lint, build. Report H1 and H2 as Fixed / Not fixed with what you checked. Add a CHANGELOG entry.

---

## PROMPT FOR ANTIGRAVITY (paste below this line)

Fix two homepage issues on the live adspeek.in site (this repo). Work on branch fix/home-scroll; never push to main. Read adspeek-v2-build/v2-update/UPDATE-4.md fully and implement H1 (scroll overlap caused by the pinned Shopify gallery) and H2 (hover images for all 5 process steps) exactly as written. Rules: no live inspection, no arrows on buttons/links, push only changed code, keep everything else as it is, CHANGELOG entry at the end. First reply: the files you will change and how. STOP for approval, then implement both, run typecheck, lint and build, and report H1 and H2 as Fixed / Not fixed.
