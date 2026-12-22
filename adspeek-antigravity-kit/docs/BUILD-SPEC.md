# Build prompt — adspeek.in website (production build with GSAP)

> Copy everything below the line into your AI coding tool (Claude Code, Cursor, v0, etc.) or hand it to a developer.
> Keep this file next to the `assets/`, `tokens/` and `design-source/` folders from the same pack.

---

## 0. Role and goal

You are a senior front-end engineer and motion designer. Build the complete marketing website for **adspeek** (adspeek.in), a growth agency in India with four core services:

1. **Shopify Store** (store design, build, migration)
2. **App Development** (Android, iOS, web apps)
3. **Marketing** (performance ads, ad creatives, SEO, social)
4. **Automation & Tracking** (Meta Pixel + CAPI, GA4/GTM, server-side tracking, CRM, WhatsApp/email automation, dashboards)

The site must be **fun, bold and trustworthy**: playful hand-drawn touches on a clean, high-contrast base. It must **show** the work (creatives, stores, app screens, automation case) rather than just describe it. It must not look templated or "AI-generated". Every animation uses **GSAP** and must be smooth, purposeful, accessible and robust on every screen from **365px wide phones to 1920px+ desktops**.

The visual design is final and lives in `design-source/*.dc.html`: one HTML file per desktop page (`Main`, `Services`, `Quote`, `About`, `Contact`, `Blog`), one per mobile page (`MobileHome`, `MobileServices`, `MobileQuote`, `MobileAbout`, `MobileContact`, `MobileBlog`), and shared components (`Nav`, `Footer`, `LeadForm`). Treat those files as the **source of truth for layout, copy, colours, spacing and section order**. Ignore their `<x-dc>`, `<sc-for>`, `<sc-if>`, `<dc-import>` tags and `{{…}}` bindings. Those are design-tool templating; rebuild them as normal components. Each file's bottom `<script>` holds the section data (services, steps, FAQs, etc.); reuse that content.

---

## 1. Tech stack (use this unless I say otherwise)

- **Framework:** Next.js 14+ (App Router) with TypeScript. Static export where possible. Astro is an acceptable alternative if you need near-zero JS.
- **Styling:** Tailwind CSS v3/v4, with the design tokens from `tokens/tokens.json` mapped into `tailwind.config` (colours, fonts, radii, shadows, breakpoints). Also import `tokens/tokens.css` for CSS variables.
- **Animation:** `gsap` (latest 3.x) with `ScrollTrigger`, `Observer`, `SplitText`, `Flip` and `Draggable` + `InertiaPlugin` (all free since GSAP 3.13). Use `@gsap/react`'s `useGSAP()` hook in every animated component so tweens and ScrollTriggers are scoped and cleaned up automatically.
- **Smooth scroll:** **Lenis**, synced to GSAP's ticker and ScrollTrigger. Disable it on touch devices and when `prefers-reduced-motion: reduce`.
- **Fonts:** `next/font/google`: Space Grotesk (500/600/700), Inter (400/500/600), Caveat (600/700). `display: swap`, size-adjusted fallbacks to avoid layout shift.
- **Images:** `next/image`, AVIF/WebP, explicit `width`/`height` or `aspect-ratio`, `sizes` set per breakpoint, `priority` only for hero/LCP images, lazy loading for the rest, blur placeholders.
- **Forms:** React Hook Form + Zod. Submit to a Next.js Route Handler (`/api/lead`) that forwards to a webhook (env var `LEAD_WEBHOOK_URL`, e.g. Google Sheets / CRM / Make / Zapier) and optionally sends a WhatsApp/email notification.
- **Analytics (we are a tracking agency, so this must be perfect):** GTM container via env var; push clean `dataLayer` events (see §9). Consent-aware.
- **Quality gates:** ESLint, Prettier, TypeScript strict, Lighthouse CI, Playwright smoke tests at 365 / 390 / 768 / 1024 / 1440 / 1920 widths.

---

## 2. Design system (from `tokens/`)

| Token | Value |
|---|---|
| Primary blue | `#2B59FF` (hover/darker `#1A3FD6`, tint `#E8EEFF`) |
| Lime accent | `#D7F75B` |
| Navy (text, dark panels, outlines) | `#0B1533` |
| Pink accent | `#FF5C8A` (tint `#FFD6E8`) |
| Peach / butter / cork tints | `#FFE3B8` / `#FFF7B1` / `#F4E9D8` |
| Page ground | `#F4F6FB`; surfaces `#FFFFFF`; borders `#E3E7F0` |
| Muted text | `#556079` (on dark: `#C9D2E8`) |
| Display font | Space Grotesk 600–700, tight tracking (−0.035 to −0.04em) |
| Body font | Inter 400–600 |
| Handwritten annotations | Caveat 600–700, **only** for side notes ("← tap one!", "ugh.", "takes ~30 seconds") |
| Signature style | 2px navy outlines, hard offset shadows (`4px 4px 0 #0B1533` up to `10px 10px 0`), pill buttons, 24–36px radii, slight card rotations (−3° to +3°) |
| Fun elements | Star-burst stickers, squiggle arrows, marker underlines, rotating circular text badges, sticky notes with pins, tilted marquee bands; all SVGs in `assets/doodles/` |

**Logo:** the small lowercase wordmark **"adspeek"** with a blue dot (`assets/logo-wordmark.svg`). Use it everywhere (nav, footer, favicon as "a•").

**Icons:** the two-colour service icons (navy + blue stroke) are in `assets/icons/services/`, process and automation-flow icons in `assets/icons/process/`, UI icons in `assets/icons/ui/`. Inline them as React components so `currentColor` works. Never use emoji as icons.

**Contrast:** all text must meet WCAG AA (4.5:1 for body, 3:1 for 24px+). Never put white text on lime, or lime text on white.

---

## 3. Breakpoints and responsive rules

| Name | Min width | Notes |
|---|---|---|
| xs | **365px** | Minimum supported. Nothing may overflow horizontally at 365px. Test it. |
| sm | 390px | Main phone design width (see the "Mobile ·" artboards) |
| md | 768px | Tablet portrait: 2-column grids, nav still collapsed |
| lg | 1024px | Laptop / tablet landscape: full nav, 3-column grids |
| xl | 1280px | |
| 2xl | 1440px | Desktop design width |
| 3xl | 1920px+ | Cap content at 1240px (panels at 1416px); scale hero type with `clamp()` only up to its max |

Rules:
- Fluid type with `clamp()` exactly as in the design files (e.g. hero `clamp(42px, 6.6vw, 92px)`).
- Use `100svh`/`100dvh`, never bare `100vh`, for anything viewport-tall (iOS Safari toolbar).
- Respect `env(safe-area-inset-*)` on the nav, the mobile menu and fixed elements.
- `html, body { overflow-x: clip; }` as a safety net, and also fix any real overflow cause (rotated cards, marquees, 3D ring).
- Hover-only effects must have a tap or focus equivalent. Gate hover tweens behind `(hover: hover) and (pointer: fine)`.
- Touch targets ≥ 44×44px. Form inputs ≥ 16px font so iOS doesn't zoom.
- **Mobile = swipe, not stack.** Below 700px, rows of cards scroll **horizontally** (native `overflow-x: auto` + `scroll-snap-type: x mandatory`, hidden scrollbar, first card aligned to the left, the next card peeking ~15–20% to show there's more). They do not stack vertically. This applies to: client logos, service jump pills, Shopify store tabs and result chips, app phone mockups and feature chips, automation sticky notes and flow steps, How-we-work step cards, review rating cards, footer link columns, Services "Perfect if you are" chips, "What's included" items, the flywheel nodes and "Ways to work" cards, About bento stats, values, timeline, comparison lists, team and tools, Contact channel cards, the Get started side cards, and Blog category pills and article cards. The design files mark these with the `hs` class (`hs-62`/`hs-78`/`hs-86` = card width as % of the viewport, `hs-auto` = natural width). Add soft edge-fade masks and an optional "swipe →" Caveat hint on the first row per page. Keep vertical stacking only for the form, FAQ and long text.
- On mobile, also hide decorative-only blocks (marked `hide-sm`): stickers, the big app photo, the How-we-work checklist and the Services delivery strips. Section padding shrinks to ~40px top and bottom.
- Landscape phones (e.g. 740×360): hero and ring must still fit; lower the ring's height via `gsap.matchMedia()`.


### 3.1 Mobile: one section = one screen (most important mobile rule)

The mobile design lives in `design-source/Mobile*.dc.html` (content) and `PH-*.dc.html` (the same content shown inside a real iPhone frame, one screen per artboard). Build mobile from **those** files, not by squeezing the desktop layout.

- **Every section fits one screen.** At 390×844 each section is designed at **700px**: about 90% of the visible viewport under the 52px sticky header and the safe-area inset. In code: `min-height: min(90svh, 760px)` with the content designed to fit `calc(100svh - header)`. Never let one section need two thumb-scrolls to understand.
- **Leave a ~40px peek** of the next section at the bottom of each screen, so people can see there is more.
- **One idea, one visual, one action per screen.** A headline (≤3 lines), one supporting line, the main visual or interaction, and at most one CTA. If content doesn't fit, it either moves into a horizontal swipe row or gets cut. Don't make sections taller.
- **Breadth goes sideways, depth goes down.** Lists of similar things (creatives, phones, steps, reviews, logos, included items, team, articles) are horizontal swipe rows with snap and a visible peek. Vertical scrolling is for moving to the next idea.
- **Optional scroll-snap** between sections (`scroll-snap-type: y proximity` on the page, `scroll-snap-align: start` + `scroll-margin-top: header height` on each section). Use `proximity`, not `mandatory`, on the real site so long forms and the FAQ never trap the user.
- **Thumb zone:** primary CTAs sit in the bottom 40% of the section or in the sticky header ("Start a project" is always visible). Tap targets ≥44px. No hover-only reveals.
- **Device mockups:** use the real iPhone frame `assets/mockups/iphone-frame.png` (transparent screen; the screen sits at left 8.5%, top 4.31%, width 83%, height 91.37% of the frame, corner radius ≈11.7% of the frame width) for every app screen, mobile store screenshot and phone showcase. Never draw phones with CSS boxes.
- **GSAP on mobile:** each section gets one entrance timeline, triggered at `top 75%`, ≤0.8s total. No pinning on phones. The hero ring keeps the desktop "bent" look on phones by bringing the camera close to a tighter cylinder: **10 cards of 124×178, R = 225px, `perspective: 315px` (≈14px gaps), stage 250px tall, ~40s per turn**. The centre card is the smallest, and the side cards turn toward the viewer and stretch. Keep the camera outside the cylinder (perspective > R), or cards near the camera blow up. Swipe rows use native scrolling (no Draggable) for smooth inertia.
- **Test at 365×640 (small Android), 390×844, 430×932 and landscape 844×390.** At 365×640 a section may exceed one screen only if it degrades gracefully (the swipe rows stay the same height; text never overlaps).

---

## 4. Global components

### 4.1 Navigation (`design-source/Nav.dc.html`)
- Wordmark on the left. Pill-shaped link group in the centre (Home, Services, About us, Blog, Contact) with the active page highlighted in blue tint. Navy "Start a project" pill with a lime dot on the right.
- **Below 900px:** the links and CTA collapse into a round navy burger button. It opens a full-width navy sheet with big Space Grotesk links and a lime "Start a project →" button.
- Behaviour: hide the nav on scroll down and show it on scroll up (ScrollTrigger `onUpdate` direction). Add a soft background blur once scrolled past 40px.
- Mobile menu GSAP: the sheet scales from the burger (`clipPath` circle or `scaleY` from top) and links stagger in (y: 24 → 0, opacity, 0.05s stagger). The burger morphs to an X. Lock body scroll while open. Close on Esc, on link click, on route change and on resize above 900px. Trap focus inside the menu. Return focus to the burger on close.

### 4.2 Footer (`design-source/Footer.dc.html`)
- Navy rounded panel: wordmark, one-liner, newsletter field + lime Subscribe button, three link columns (Services, Company, Reach us), bottom bar ("Made with way too much chai in India", Privacy, Terms, Instagram, LinkedIn).
- Columns stack on mobile. Subtle reveal: panel rises 40px and fades as it enters.

### 4.3 Requirement form, 3 questions (`design-source/LeadForm.dc.html`)
**This is the only lead form. It is not a quote calculator.** It is used on Home, Get started and Contact.

1. **"What can we help you with?"** Multi-select tiles: Shopify Store, App Development, Marketing, Automation & Tracking, Not sure yet. Each tile has its service icon. A selected tile turns navy, rotates −1.5° and shows a lime tick.
2. **"What's the main goal?"** Single select: Launch something new / Grow sales or leads / Fix what is not working / Just exploring, each with a sub-line. Optional textarea "Anything else?"
3. **"How should we reach you?"** Name (required), WhatsApp number (required, Indian format `+91` plus 10 digits; accept spaces and dashes and normalise), email (optional, validated if filled).

- Header: "Question X of 3", a 3-segment progress bar, and the Caveat note "takes ~30 seconds".
- Buttons: "← Back" (hidden on step 1) and "Next →" / "Send it our way →". Next stays disabled until the step is valid; show inline errors only after the user has interacted.
- **GSAP:** steps slide horizontally (outgoing x: 0 → −40, opacity → 0; incoming from +40). The progress bar segment fills with a scaleX tween. Tiles pop slightly on select (scale 0.96 → 1, `back.out(3)`). On success, a star-burst scales and rotates in with an animated tick (`DrawSVG`-style `strokeDashoffset` tween), then "Got it, {firstName}!".
- Edge cases: preserve answers when going back. Prevent double submit (disable the button and show a spinner). Show a friendly retry message on network error and **keep the data**. Add a honeypot field and a time-to-submit check for spam. Save progress to `sessionStorage` so a refresh doesn't lose answers. Move keyboard focus to the step heading on step change. Announce errors and success via `aria-live`. It must work without JS as a plain single-page `<form>` POST fallback.
- On submit, push a `dataLayer` event (see §9) and send the payload to `/api/lead`: `{ services[], goal, note, name, phone, email, page, utm_* , referrer, timestamp }`.

---

## 5. Pages and sections

The copy for each section is in the matching design file. Section order is mandatory.

### 5.1 Home (`Main.dc.html`; mobile: `Mobile-Main*.dc.html`)

1. **Hero:** a blue `#2B59FF` rounded panel with a faint 56px grid pattern.
   - A navy pill reading "Shopify · Apps · Marketing · Automation".
   - H1: "We build brands people **can't scroll past.**" The second phrase is lime with a pink marker underline.
   - Sub-copy, then a lime "Start a project" CTA (hard shadow, arrow circle) and an outlined "See our work" button.
   - Caveat note "our work, on non-stop loop" with a squiggle arrow.
   - Floating stickers: "100% no boring" lime star-burst (left) and a pink "psst… we measure everything" note (right). Hide both below 700px.
   - **The bent work carousel (key feature).** A concave 3D ring of ~18 cards (270×360) sitting on the inside of a cylinder. The centre cards are far away and smaller; the edge cards are closer and angled toward the viewer (like the first reference image the client gave). Cards mix work images with bold text cards ("Stores that actually sell", "Ads people stop for", "Tracking that tells the truth", "Apps people keep"). Each image card has a small white label (e.g. "Ad creative", "Billboard").
   - Below the ring: "[4.9] on Google" and "[4.8] on Trustpilot" pills.
2. **Tilted marquee band:** lime, 2px navy borders, rotated −1.6°, infinite scroll of "Shopify stores ✶ Mobile apps ✶ Ad creatives ✶ Performance marketing ✶ Automation ✶ Tracking that works".
3. **Client logos:** 6 slots, grayscale → colour on hover.
4. **"Here's what we make"** heading with a lime marker underline, plus 4 jump-pills that smooth-scroll to each service showcase.
5. **01 · Marketing: "Ads that stop the thumb."** Navy panel with a rotating lime badge ("thumb-stopping • scroll-stopping") and a **horizontal draggable strip of ad creatives** (tilted polaroid-style cards with Caveat captions like "Static · Instagram", "Poster · OOH"), a "← swipe / drag for more →" hint, two stat chips ([X]M+ reached, [X]x ROAS) and a "More on marketing" button.
6. **02 · Shopify: "Stores built to sell."** 3 store tabs. Each shows a desktop browser mock (traffic-light dots, URL pill, screenshot) with a tilted phone mock overlapping it, plus category chip, store name, 3 ticked "what we did" bullets and 2 result chips ([X]% conversion, [X] days to launch).
7. **03 · Apps: "Apps people actually keep."** Lime panel: the hand-holding-phone photo (rotated −3°) with a pink "tap tap!" burst, three phone mockups (rotated −7°/0°/+7°, staggered heights) holding app screens, and feature chips.
8. **04 · Automation & Tracking: "From chaos to autopilot."** A **Before/After switch**. *Before* is a cork-coloured board of 5 pinned sticky notes, each a pain point, with a "ugh." scribble. *After* is a 6-step flow: New order on Shopify → Webhook → CRM + Sheet → WhatsApp confirms COD & cart reminders → Server-side events to Meta & GA4 → Live dashboard, each with an icon tile and arrows between, plus 3 result chips.
9. **How we work:** 5 clickable step cards (Discover, Plan, Build, Launch, Grow). The active card is blue and rotated, with a detail panel showing a long description, time, "you get" and a 3-item checklist.
10. **Reviews:** two rating cards (Google [4.9]★, Trustpilot [4.8] "Excellent", "Based on [X] reviews"), tilted opposite ways, followed by **two rows of review cards marquee-scrolling in opposite directions**. Each card shows stars in the right brand style, the source label, text, an avatar initial, name and company. Pause on hover/focus. See §8 for real-review integration.
11. **Lead form section:** blue panel, "Got a project? **Tell us in 3 taps.**", a rotating "no spam • no pressure • just help" badge, and the 3-question form.
12. **FAQ:** accordion of 5 questions (content in the design file). Only one open at a time.
13. **Footer.**

### 5.2 Services (`Services.dc.html`)
Hero ("Everything you need to grow online, under one roof.") → 4 jump pills → **"Not sure where to start?" goal finder** (4 goals; the right-hand navy card shows the recommended service, why, and "pairs well with") → **flywheel diagram** (Attract → Convert → Retain → Measure around a lime "YOUR GROWTH" hub, on the blue grid panel) → **4 detailed service sections**, alternating image left/right: image, 5-step delivery strip, icon, title + tagline, description, "Perfect if you are" chips, 6 "What's included" items with icons, "You get", CTA → "Ways to work with us" (Project / Monthly retainer "Most popular" / Growth partner) → lime CTA band → Footer.

### 5.3 Get started (`Quote.dc.html`)
Hero ("Tell us what you need in **3 quick taps.**", "30 sec!" burst, "no long forms, promise" note), the form (left), and an aside with "what happens next…" 3 steps, a Google/Trustpilot rating card, and a lime "Rather just chat? WhatsApp us" card.

### 5.4 About us (`About.dc.html`)
- Hero headline with **inline pill-shaped photos inside the sentence**.
- Bento stats: team photo card with [X]+ specialists, projects delivered, "4 core services", "Growing brands since [YEAR]".
- Our story (photo + "since [year]" burst), What we stand for (4 value cards), Our journey timeline (4 milestones), "Typical agency vs adspeek" comparison (✗ list vs ✓ list on navy), team grid (4 photo slots), tools & platforms chips, blue CTA, Footer.

### 5.5 Contact (`Contact.dc.html`)
"Say hi. We **don't bite.**" → 4 tilted contact cards (WhatsApp, Email, Book a call, Visit us) → the same 3-question form with a "quick form" burst → map/office image with an address card → Footer. WhatsApp links use `https://wa.me/91XXXXXXXXXX?text=` with a prefilled message. Phone and email use `tel:` / `mailto:`.

### 5.6 Blog (`Blog.dc.html`)
Hero + search field → featured article (image + navy text panel) → category filter pills (All, Shopify Store, App Development, Marketing, Automation & Tracking) → article grid (cover, category chip, read time, title, "Read article →") → lime newsletter band → Footer.
- Build the blog on MDX or a headless CMS (Sanity / Contentful / WordPress REST). Category filter uses **GSAP Flip** so cards reflow smoothly. Search is client-side fuzzy (Fuse.js) over title, excerpt and tags, with an empty state.
- Article page template: title, author, date, read time, cover, prose styles, table of contents, share buttons, related posts, CTA to the form.

---

## 6. GSAP animation spec

### 6.1 Architecture (non-negotiable)
- Register plugins once in a client-only module (`'use client'`, `gsap.registerPlugin(...)`).
- Every animated component uses `useGSAP(() => {...}, { scope: ref })`. No stray global selectors, and everything is reverted on unmount and route change.
- **All responsive and motion variants go through `gsap.matchMedia()`** with these conditions:
  ```ts
  mm.add({
    isMobile: "(max-width: 767px)",
    isTablet: "(min-width: 768px) and (max-width: 1023px)",
    isDesktop: "(min-width: 1024px)",
    reduce: "(prefers-reduced-motion: reduce)",
    canHover: "(hover: hover) and (pointer: fine)",
  }, (ctx) => { const { isMobile, reduce, canHover } = ctx.conditions!; ... });
  ```
- Animate only `transform` and `opacity` (plus `clipPath` where noted). Never animate `width`, `height`, `top`, `left` or `box-shadow` on scroll. Use `will-change` only during an active tween (`onStart` / `onComplete`).
- Use `gsap.quickTo()` for pointer-follow effects. Use `gsap.ticker` (not your own rAF) together with Lenis.
- Call `ScrollTrigger.refresh()` after fonts load (`document.fonts.ready`), after hero/LCP images decode, and after any accordion, tab or filter changes layout. Debounce resize refreshes (`ScrollTrigger.config({ ignoreMobileResize: true })`). Use `ScrollTrigger.normalizeScroll(true)` only if iOS address-bar jumps show up in testing.
- Pause infinite loops (ring, marquees, rotating badges) when off-screen (ScrollTrigger `onToggle` or IntersectionObserver) **and** when the tab is hidden (`visibilitychange`). Resume where they left off.

### 6.2 Page load / intro
- On first visit per session only, a ~0.9s preloader: the "adspeek•" wordmark draws in, the dot bounces, then the panel wipes up (`clipPath: inset(0 0 100% 0)`). Skip it on subsequent navigations, and for reduced motion.
- Hero: SplitText the H1 into words (lines on mobile). Words rise from `yPercent: 110` with a 0.04 stagger, `power4.out`, 0.9s. The marker underline draws via `scaleX` 0 → 1 from the left. The sub-copy and buttons fade up. Stickers drop in with `back.out(2)` and keep a gentle idle float (`yoyo`, `sine.inOut`). Revert SplitText on resize (`autoSplit`).

### 6.3 The bent 3D work ring (Home hero)
- **Structure:** stage (`perspective: 1100px`, `overflow: hidden`) → scaler (`transform-style: preserve-3d`) → ring (`preserve-3d`) → N cards, each `rotateY(i·360/N) translateZ(R) rotateY(180deg)` with `backface-visibility: hidden`. Desktop: R ≈ 900px, cards 270×360, stage height ≈ 470px.
- **Motion:** continuous rotation via a GSAP tween on the ring's `rotationY` (`repeat: -1`, `ease: "none"`, ~80s per turn). Its `timeScale` responds to scroll velocity (ScrollTrigger `getVelocity()`): rotation speeds up briefly while scrolling, then eases back with `gsap.to(tween, { timeScale: 1 })`.
- **Interaction:** `Draggable` (type `rotation`-style proxy) or `Observer` lets users drag or swipe the ring with inertia. On release, resume auto-rotation from the current angle. On hover (desktop only), slow `timeScale` to 0.2. On card hover, lift the card (`z: +30`, `scale: 1.04`). Cards are focusable links. Keyboard ←/→ rotates by one card. Provide a visible pause button (WCAG 2.2.2).
- **Responsive:** via `matchMedia` set R/card size/stage height: tablet R≈700 & cards 220×300, mobile (≤767px) R≈225 & cards 124×178 with perspective 315px, 10 cards, stage ≈250px (see §3.1). Never exceed the viewport width; recompute on resize/orientation change (kill and rebuild inside `matchMedia`).
- **Edge cases:**
  - If `CSS.supports('transform-style','preserve-3d')` fails, or the device is very low-power (`navigator.hardwareConcurrency <= 2` or Save-Data), fall back to a flat infinite horizontal marquee of the same cards.
  - Under reduced motion: a static fanned arc, no auto-rotation, drag still allowed.
  - Lazy-load the card images: load the 6 visible ones eagerly and the rest after idle.
  - Prevent text selection and ghost-image dragging (`draggable="false"` on imgs).
  - Avoid the iOS flicker when cards cross behind the camera: keep R − perspective margins as above, and add `translateZ(0)` on the stage.

### 6.4 Scroll animations per section
- **Section headers (all pages):** the number pill pops in, the eyebrow types or fades in, H2 lines reveal with SplitText (`mask: "lines"`), sub-copy fades up. Trigger at `top 80%`, once.
- **Marquee band:** an endless `xPercent: -50` loop on a duplicated track. Scroll direction flips the loop's direction (`timeScale` ±1 via ScrollTrigger `onUpdate`). Speed scales slightly with velocity.
- **Ads strip:** `Draggable` + Inertia horizontal scroller with snap-to-card on desktop; native momentum scroll with `scroll-snap` on touch. On enter, cards deal in from the right with alternating rotation. On desktop, a pinned horizontal-scroll variant is optional (pin the panel and translate the strip with vertical scroll, `scrub: 1`). Only enable pinning at ≥1024px and when the content is wider than the viewport.
- **Shopify tabs:** a GSAP Flip transition between stores. The browser mock cross-fades, and the phone mock slides and re-rotates. Result chips count up (`[X]` numbers animate with `snap: 1` once real values exist). The tabs are a proper ARIA tablist.
- **Apps:** phones rise in sequence with parallax (outer phones move slower than the centre phone, `scrub`). The "tap tap!" burst wiggles on a loop every 4s. On desktop, phones tilt toward the cursor (`quickTo` rotationY/rotationX ±6°).
- **Automation Before/After:** the switch knob slides with `back.out`. *Before*: sticky notes drop and settle with random rotation (`stagger: { each: 0.06, from: "random" }`). *After*: the notes fly off-screen, then the flow builds step by step (icon tiles scale in, the connecting arrows draw via `strokeDashoffset`, and a small "data packet" dot travels along the path using `MotionPathPlugin`). Results count up. Also auto-play the Before→After transition once when the section is 60% in view, unless the user has already interacted.
- **How we work:** cards stagger in. When the active card changes, the detail panel content swaps (outgoing y −10/opacity 0, incoming y 10 → 0) and the active card rotates −1.5°. Optional desktop variant: pin the section and advance the steps with scroll (`scrub`, 5 snap points), but keep the cards clickable.
- **Reviews:** rating cards flip in (`rotationX: -60 → 0`). Rating numbers count up to the real value. The two review rows are independent marquee loops that pause on hover/focus/touch-hold.
- **Lead form section:** the panel scales from 0.94 → 1 with a clip-path reveal. The badge spins (~16s/turn, paused off-screen).
- **FAQ:** height animation with `height: "auto"`, plus `+` rotating 45° into `−`. Call `ScrollTrigger.refresh()` after each toggle completes.
- **Services flywheel:** nodes appear in loop order. Arrows draw in. On mobile the hub hides and nodes stack in order 1→2→3→4.
- **About bento & timeline:** stats count up. The timeline line draws left→right (`scaleX`, scrub), and milestone dots pop as the line reaches them.
- **Magnetic buttons (desktop only):** primary CTAs follow the cursor up to 8px (`quickTo`), snapping back on leave.
- **Cursor:** optional custom cursor (lime dot) on desktop with a hover-grow state on links and cards. Never on touch devices, and the native cursor stays visible for accessibility.
- **Page transitions:** a short navy panel wipe between routes (0.45s). Kill all ScrollTriggers before leaving and refresh after the new page mounts.

### 6.5 Reduced motion and accessibility
- `prefers-reduced-motion: reduce` → no auto-moving loops (the ring, marquees and badges are static), no parallax, no pinning, no SplitText. Use simple 0.2s opacity fades only. Everything must still be reachable and readable.
- Any content that moves for more than 5s gets a pause control (ring, review marquee, logo band).
- Do not hide content waiting for JS: set initial states in JS via `gsap.set()` inside `useGSAP`, not in CSS. Otherwise no-JS users would see blank sections. Use `autoAlpha` instead of `opacity` so hidden elements are also `visibility: hidden` for screen readers until revealed.
- Focus-visible styles on every interactive element (3px lime outline with 2px navy offset). Logical tab order. Skip-to-content link.

---

## 7. Edge cases checklist (must all pass)

- [ ] 365px width: no horizontal scroll on any page, in portrait **and** landscape.
- [ ] Very tall (≥1200px) and very short (≤600px tall) viewports: hero and ring still look right; pinned sections fall back to unpinned below 650px height.
- [ ] Resize from desktop → mobile and back without reload: no broken pins, duplicated SplitText or stuck transforms (matchMedia rebuild).
- [ ] Orientation change on phones and tablets.
- [ ] iOS Safari (address bar collapse), Android Chrome, Samsung Internet, Firefox, Safari macOS, Edge.
- [ ] Slow 3G / Save-Data: images lazy-load, the ring falls back, fonts swap without layout shift.
- [ ] JavaScript disabled: all content visible, the form posts normally, nav links work (the burger becomes a `<details>` fallback).
- [ ] Tab hidden for a long time, then returning: loops resume smoothly without jumping.
- [ ] Back/forward navigation (bfcache): animations reinitialise correctly (`pageshow` event).
- [ ] Zoom to 200% and text-only zoom: nothing overlaps or clips.
- [ ] Missing or failed images: fall back to tinted placeholders with labels, and keep the layout stable.
- [ ] Long names, long review text, long article titles: clamp lines gracefully (`line-clamp`).
- [ ] Form: double-click submit, offline submit, invalid phone, emoji in the name, paste into the phone field, autofill styling.
- [ ] Keyboard-only use of the ring, tabs, Before/After switch, FAQ, form and mobile menu.
- [ ] Screen reader pass (VoiceOver + NVDA): decorative doodles `aria-hidden`, images have alt text, live regions announce form steps.

---

## 8. Content, placeholders and real data

- Every `[X]`, `[4.9]`, `[Client name]`, `[Store One]`, `[+91 XXXXX XXXXX]`, `[hello@adspeek.in]`, `[Office address]`, `[YEAR]` is a placeholder. Put all of them in a single `content/site.ts` (or the CMS) so they can be replaced in one place. **Do not invent numbers.**
- **Reviews:** build the cards from a `reviews.json` array `{ source: "google"|"trustpilot", rating, text, name, company, date, url }`. The client will supply real reviews. The aggregate ratings must come from real data. Optionally wire the Trustpilot TrustBox widget and the Google Places API (server-side, cached 24h) behind a feature flag. Only output `AggregateRating` schema when the numbers are real.
- **Images:** see `README.md` → image list. Some of the photos are **mood or reference images showing other brands' work** (Ice Pop, Organic Blank, the "mirror" poster, Brasileiragem sticker, Midway). They are placeholders and **must be replaced with adspeek's own client work before launch**.
- Store screenshots, app screens, client logos and team photos are empty slots in the design. Give each an obvious placeholder state.

---

## 9. Tracking and SEO

- GTM via `NEXT_PUBLIC_GTM_ID`. A consent banner (privacy-first defaults; Consent Mode v2) loads tags only after consent.
- `dataLayer` events: `cta_click` {label, location}, `form_start`, `form_step` {step, services, goal}, `generate_lead` {services, goal, page} on success, `whatsapp_click`, `email_click`, `phone_click`, `ring_interact`, `service_tab_view` {store}, `automation_toggle` {state}, `blog_filter` {category}, `scroll_depth` (25/50/75/100).
- Pass UTM parameters and `gclid`/`fbclid` from the landing URL into the lead payload (persist in `sessionStorage`).
- SEO: per-page `<title>`/meta description, Open Graph and Twitter images, canonical URLs, `sitemap.xml`, `robots.txt`, JSON-LD `Organization` + `ProfessionalService` (+ `BlogPosting` on articles, `FAQPage` on Home). Semantic headings (one H1 per page).
- Performance budget (mobile, 4G): **LCP < 2.5s, CLS < 0.05, INP < 200ms**, JS < 180KB gzipped on first load. Code-split GSAP plugins per section with dynamic `import()`. Lighthouse ≥ 90 on all four categories.

---

## 10. Project structure and deliverables

```
/app/(site)/page.tsx            Home
/app/(site)/services/page.tsx
/app/(site)/start/page.tsx      Get started (form)
/app/(site)/about/page.tsx
/app/(site)/contact/page.tsx
/app/(site)/blog/page.tsx  +  /blog/[slug]/page.tsx
/app/api/lead/route.ts
/components/layout/{Nav,Footer,PageTransition,SmoothScroll}.tsx
/components/sections/home/{Hero,WorkRing,MarqueeBand,Logos,AdsShowcase,ShopifyShowcase,AppsShowcase,AutomationShowcase,HowWeWork,Reviews,LeadSection,FAQ}.tsx
/components/forms/LeadForm.tsx
/components/ui/{Button,Sticker,Burst,Badge,Marquee,Pill,Card,Icon}.tsx
/lib/gsap.ts  (plugin registration, shared eases, matchMedia helpers)
/content/{site.ts,reviews.json,services.ts,faqs.ts}
/public/images, /public/icons, /public/doodles  (from assets/)
```

Deliver:
1. The working site with all 6 pages plus the article template.
2. A README with setup steps, env vars, and how to replace placeholders and images.
3. A short "motion map" doc listing every animation, its trigger and its reduced-motion fallback.
4. Playwright screenshots at 365, 390, 768, 1024, 1440 and 1920 for every page.

Build section by section, checking each at 365px and 1440px before moving on. Match the design files closely. Where something is ambiguous, choose the more accessible and more performant option and note it in the README.
