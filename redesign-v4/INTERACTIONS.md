# adspeek.in — What happens when you click

Every clickable or interactive element on the v4 site, page by page: what triggers it, what happens, where it goes, and which analytics event fires.
Designs: `design/desktop/*.png` and `design/mobile/*.png`. Routes: see `ROUTES.md`.

Conventions used below
- **→ /path** navigates (Next.js `<Link>`, prefetch on). External links open in a new tab with `rel="noopener"`.
- **WA** = WhatsApp deep link: `https://wa.me/918796279223?text=<url-encoded message>` (number from `NEXT_PUBLIC_WHATSAPP_NUMBER`). On desktop it opens WhatsApp Web in a new tab; on phones it opens the app.
- **Event** = `window.dataLayer.push({ event, ...params })` via `lib/analytics.ts`. Meta Pixel events only where stated.
- Hover effects are desktop-only (`@media (hover: hover)`); on touch the same element just navigates.
- Every interactive element has a visible focus ring (2px blue `#2540FF`, 3px offset) and works with Enter / Space.

---

## 1. Global (every page)

### 1.1 Header
| Element | Trigger | What happens | Event |
|---|---|---|---|
| Logo (spark + "adspeek") | click | → `/` | `nav_click {item:'logo'}` |
| Services ▾ (desktop) | hover / focus | Opens a mega-menu panel below the header: 4 service rows (icon, name, one-liner) + "All services" link. Closes on mouse-leave (150 ms delay), Esc, or click outside. Arrow keys move between items. | — |
| Services ▾ (desktop) | click | → `/services` | `nav_click {item:'services'}` |
| Mega-menu service row | click | → service page (`/shopify-development`, `/applications`, `/performance-marketing`, `/automation`) | `nav_click {item:<service>}` |
| Our work, About, Locations, Blog, Contact | click | → `/work`, `/about`, `/locations`, `/guides`, `/contact`. Active page link is lime. | `nav_click` |
| Phone pill "Talk to a strategist" (home hero header) | click | Opens WA with text "Hi adspeek, I'd like to talk about my brand." | `contact_click {channel:'whatsapp', location:'header'}` + Meta `Contact` |
| **Start a project** (lime) | click | → `/start` | `cta_click {cta:'start_project', location:'header'}` |
| Burger (mobile ≤ 900px) | tap | Opens full-screen menu sheet (blue, slides down 350 ms): all nav links large, 4 services, "Start a project" button, WhatsApp + email row. Locks body scroll, traps focus, Esc / close button / link tap closes it. Burger morphs to ✕. | `nav_open` |
| Header on scroll | scroll | After 120 px the header becomes sticky with a solid background (blue on blue heroes, off-white elsewhere) and a 1 px bottom line; hides on scroll-down, shows on scroll-up (mobile + desktop). | — |

### 1.2 Footer
| Element | Trigger | What happens | Event |
|---|---|---|---|
| Logo | click | → `/` | — |
| Service / company / contact links | click | → the page. Email → `mailto:hello@adspeek.in`; phone → WA | `footer_click` |
| Newsletter email + **Subscribe** | submit | Client check (valid email) → POST `/api/subscribe {email, page, source:'footer'}` → Google Sheet tab **Newsletter**. Button shows spinner; on success the field is replaced by "You're in. One useful idea every two weeks." with a lime tick; on error inline red text "Something went wrong. Try again or WhatsApp us." Duplicate email = same success message. | `newsletter_signup` |
| Instagram / LinkedIn | click | External profile, new tab | `social_click` |
| Privacy · Terms | click | → `/privacy-policy`, `/terms` | — |
| Giant "ADSPEEK" outline | scroll | Letters rise into place one by one as the footer enters; reverses on scroll up. Not clickable. | — |

### 1.3 Shared components
| Component | Behaviour |
|---|---|
| **btn (pill + arrow circle)** | Hover: lifts 2 px, shadow; arrow circle rotates 45°. Click: navigates. |
| **CTA band** ("Let's build something that sells") | "Start your project" → `/start`; "WhatsApp us" → WA ("Hi adspeek, I'd like to start a project."). Spinning blue badge is decorative. Events `cta_click {location:'cta_band'}`. |
| **FAQ accordion** | Click/Enter on the question row toggles the answer (height animation 300 ms); "+" rotates to "×" and turns lime. Several can be open. First item open by default. Uses `<details>/<summary>`-equivalent semantics (`aria-expanded`). Each page outputs `FAQPage` schema from the same data. Event `faq_open {question}`. |
| **Breadcrumb** | Each crumb → its page; current crumb is plain text. Outputs `BreadcrumbList` schema. |
| **Safeguards section** ("Built so your project doesn't fail") | Not clickable. Cards rise in one by one with scroll (reverses on scroll up). |
| **Tools strip** (Shopify, Meta Ads…) | Not clickable. On mobile it swipes sideways. |
| **Chat mock** | Decorative. Bubbles rise in with scroll. Not clickable. |
| **Floating WhatsApp button** (all pages except `/start`) | Bottom-right lime circle after 600 px scroll. Tap → WA. `contact_click {location:'float'}`. |

---

## 2. Home `/`

| Section / element | Trigger | What happens | Event |
|---|---|---|---|
| Hero "GROWTH STUDIO" + cut-out | scroll | Headline lifts up (−140 px) and the cut-out zooms slightly (1.07) over the first 800 px; reverses on scroll up. | — |
| Hero promises (Fixed scope / One project lead / You own it all) | — | Not clickable. | — |
| Spinning badge "Start with a free audit" | click | → `/start?service=audit` (form pre-selects "Not sure yet" and adds note "Free audit request"). | `cta_click {cta:'audit_badge'}` |
| **Start a project** | click | → `/start` | `cta_click {location:'hero'}` |
| Two service ribbons | scroll | Slide left / right with scroll; not clickable. | — |
| Services: 4 photo panels (desktop) | hover / focus | Hovered panel expands (flex 1 → 3.6, 700 ms), shows icon, title, text, tags, timeline; others shrink to vertical titles. First panel open by default. | — |
| Services panel | click | → that service page | `service_click {service}` |
| Services (mobile) | — | Panels stack as 300 px cards, all open; tap → service page. | `service_click` |
| "Strategy first. Creative that ___" | auto | Last word rolls Sells → Converts → Scales → Retains every 2 s (CSS). Pauses when off-screen and for reduced motion. | — |
| Photo stack (5 photos) | scroll | Fans out from a pile as the section enters; folds back on scroll up. | — |
| "Brands we grow in" card | auto | Category word ticks through Fashion, Beauty, Food & drink, Home, Tech, Streetwear with the photo cross-fading in sync. | — |
| About us button | click | → `/about` | `cta_click` |
| Tools strip | — | Not clickable. | — |
| Manifesto paragraph | scroll | Words turn from grey to white one by one; reverses on scroll up. | — |
| Safeguards | scroll | Cards rise in. | — |
| Selected work: 3 parallax columns | scroll | Columns drift at different speeds (A up, B down). | — |
| Work card | hover | Image zooms 1.06; arrow pill "View project →" highlights. | — |
| Work card | click | → `/work/<slug>` (until case studies exist: → `/work`) | `work_click {slug}` |
| "See all work" | click | → `/work` | — |
| Process "From vision to REVENUE" | scroll | "REVENUE" wipes in letter by letter; lime staircase line draws; 4 step cards climb into place one after another. All reverse on scroll up. | — |
| "Book the discovery call" | click | → `/start` | `cta_click {location:'process'}` |
| Working with us (chat + 3 points) | — | Not clickable. | — |
| Let's talk banner | click | "Start your project" → `/start`; "WhatsApp us" → WA | `cta_click` |
| Reviews | click | Review cards not clickable (until real reviews: each links to its Google/Trustpilot review). "Leave us a review" → Google review URL (`content/site.ts → reviews.googleWriteUrl`). | `review_click` |
| FAQ | click | Accordion (see 1.3). | `faq_open` |
| Insights cards | click | → `/guides/<slug>` | `blog_click` |
| All articles | click | → `/guides` | — |

---

## 3. Services `/services`

| Element | Trigger | What happens |
|---|---|---|
| Hero CTAs | click | "Start a project" → `/start`; "See our work" → `/work` |
| Hero collage | scroll | Photos un-mask from the bottom; badge spins. |
| Service row (number, title, text, chips, photo) | hover | Row lifts; photo zooms; arrow rotates. |
| Service row | click | → that service page. Event `service_click`. |
| "Better together" 4 tiles | — | Not clickable. |
| Safeguards, tools, CTA band, footer | — | As global. |

## 4. Service pages `/shopify-development`, `/applications`, `/performance-marketing`, `/automation`

| Element | Trigger | What happens |
|---|---|---|
| Breadcrumb | click | Home / Services |
| "Start a project" | click | → `/start?service=<shopify|apps|marketing|automation>` — the form pre-ticks that service. Event `cta_click {location:'service_hero', service}` |
| "See our work" | click | → `/work?service=<key>` (filtered) |
| Who it's for (3 columns) | scroll | Rise in. Not clickable. |
| What you get (8 cards) | hover | Card lifts 6 px. Not clickable. |
| How it works (4 steps) | scroll | Cards rise in a staircase. |
| Safeguards | scroll | As global. |
| FAQ | click | Accordion. |
| Other services (3 cards) | click | → that service page. |
| CTA band | click | As global (Start → `/start?service=<key>`). |

## 5. Our work `/work`

| Element | Trigger | What happens |
|---|---|---|
| Filter chips (All, Shopify stores, App development, Performance marketing, Automation & tracking) | click | Filters the grid client-side with a FLIP re-layout (cards fade/scale 250 ms). Updates the URL `?service=<key>` with `history.replaceState` (shareable). Active chip is ink-filled. Empty result shows "No projects here yet — ask us about it" + WA link. Event `work_filter {service}`. |
| Project card | hover | Image zoom, arrow rotate. |
| Project card | click | → `/work/<slug>` (case study page, built from `content/case-studies.json`; template = article layout: hero image, the brief, what we built, how it ran, what's next, gallery, CTA). Until real projects exist, cards link to `/work`. |
| "What every case study shows" | — | Not clickable. |
| CTA band | click | As global. |

## 6. About `/about`

| Element | Trigger | What happens |
|---|---|---|
| Hero CTAs | click | As services hero. |
| "Five rules we work by" rows | scroll | Rows rise in. Not clickable. |
| Service tiles (blue section) | click | → each service page. |
| Explore services | click | → `/services` |
| Safeguards, tools, CTA | — | As global. |

## 7. Locations `/locations`

| Element | Trigger | What happens |
|---|---|---|
| "Now serving" departures card (hero) | click on a city | → that city page. |
| Departures board row (code, city, region, service tags, arrow) | hover | Row background lightens; arrow rotates. |
| Board row | click | → city page `/shopify-development/<city-slug>` (for international cities too). Event `city_click {city}`. |
| Board rows | scroll | Each row flips down into place (rotateX) as it enters, like a split-flap board; reverses on scroll up. |
| "Ask us →" | click | → `/contact?topic=Something%20else` |
| City search (mobile + desktop, above the India board) | type | Filters both boards live by city or state; "No match — we probably still work there. Ask us." + WA. |

## 8. City page `/shopify-development/[city]`

| Element | Trigger | What happens |
|---|---|---|
| Breadcrumb | click | Home / Locations / City |
| Hero CTAs | click | Start → `/start?city=<slug>` (stored in the lead row's Page + note "City: X"); See our work → `/work` |
| 4 service cards | click | → service page. |
| FAQ | click | Accordion, city-specific (data in `content/cities`). |
| Nearby city chips | click | → those city pages (only cities that exist; others hidden). |
| CTA band | click | Start → `/start?city=<slug>` |

## 9. Blog `/guides`

| Element | Trigger | What happens |
|---|---|---|
| Hero newsletter card | submit | Same as footer newsletter, `source:'blog_hero'`. |
| Featured article | click | → `/guides/<slug>` |
| Category chips | click | Filters the grid client-side; URL `?category=<slug>`. Event `blog_filter`. |
| Article card | click | → `/guides/<slug>` |
| Load more articles | click | Appends the next 6 posts (client-side, from the static list). Hides when none remain. |

## 10. Blog article `/guides/[slug]`

| Element | Trigger | What happens |
|---|---|---|
| Table of contents (desktop left, sticky) | click | Smooth-scrolls to the heading (offset for the sticky header) and updates the URL hash. The heading in view is highlighted (blue bar) via IntersectionObserver. On mobile the TOC is a collapsible "In this article" box under the cover image. |
| Share: WhatsApp | click | `https://wa.me/?text=<title> <url>` |
| Share: LinkedIn | click | `https://www.linkedin.com/sharing/share-offsite/?url=<url>` |
| Share: X | click | `https://twitter.com/intent/tweet?text=<title>&url=<url>` |
| Share: Copy link | click | Copies the URL; toast "Link copied" for 2 s. Event `share {network}`. |
| Inline CTA box ("Want us to check your tracking?") | click | → `/start?service=<post's related service>` |
| Related articles | click | → those posts. |
| Reading progress | scroll | 3 px lime bar under the header shows reading progress. |

## 11. Start a project `/start` (the lead form)

| Element | Trigger | What happens |
|---|---|---|
| Query params | load | `?service=shopify|apps|marketing|automation|audit` pre-ticks the service; `?city=<slug>` adds "City: X" to the note. Values are read once on mount. |
| Q1 service tiles (checkbox) | click / Space | Toggles; selected tile turns lime with ink border and a tick. "Not sure yet" can be combined. At least one required. |
| Q2 goal pills (radio) | click | Selects one; selected pill is lime. Required. |
| When to start pills (radio) | click | Selects one (default "This month"). |
| Message textarea | type | Optional, max 1000 chars, live counter after 800. |
| Name, WhatsApp | type | Required. WhatsApp normalised to `+91XXXXXXXXXX` for Indian numbers; international numbers allowed if they start with `+`. Inline errors on blur. |
| Email, Brand or website | type | Optional; email validated if filled. |
| "Send me updates on WhatsApp" | toggle | Saved as `whatsappOptIn`. |
| **Send my request** | submit | Validates (scrolls to first error, focuses it). Button shows spinner + "Sending…". POST `/api/lead` with `{type:'lead', services[], goal, when, note, name, phone, email, website, whatsappOptIn, page, landingPage, utm_*, gclid, fbclid, referrer, device, hp, elapsedMs}`. Honeypot field `hp` hidden; submissions faster than 3 s are dropped server-side. |
| Success | response ok | Form is replaced (fade 300 ms) by a success panel: lime tick, "Got it, <first name>. We'll message you on WhatsApp within one working day.", the 4-step "What happens next", and a "Chat now on WhatsApp" button (WA with "Hi, I just sent a request on your site. My name is <name>."). Fires `generate_lead {services}` + Meta `Lead` (pixel, same event_id as server CAPI). |
| Error | response not ok / timeout 10 s | Inline red banner above the button: "That didn't go through. Please try again, or WhatsApp us at +91 87962 79223." Form data kept. Event `lead_error`. |
| Resume | reload | Answers kept in `sessionStorage` until success. |
| "Rather just chat?" card | click | → WA |
| Data path | server | `/api/lead` → validates (zod) → forwards to Apps Script web app (`LEAD_WEBHOOK_URL`, token `LEAD_WEBHOOK_TOKEN`) → appends a row to Google Sheet **adspeek — Website inputs › Leads** → optional email alert to `NOTIFY_EMAIL`. Also sends Meta CAPI `Lead` if `META_CAPI_TOKEN` is set. |

## 12. Contact `/contact`

| Element | Trigger | What happens |
|---|---|---|
| WhatsApp card | click | → WA ("Hi adspeek, I have a question.") |
| Email card | click | `mailto:hello@adspeek.in` |
| Call card | click | `tel:+918796279223` (desktop: shows the number with a copy button instead) |
| Office card | click | Google Maps link for the office address (`content/site.ts → office.mapsUrl`) |
| Topic chips (radio) | click | Selects topic (default "A new project"). If "A new project" is chosen, a hint appears: "Quicker: use the Start a project form →". `?topic=` pre-selects. |
| Form submit | submit | Same validation/spinner/success/error pattern as `/start`. POST `/api/contact {type:'contact', topic, name, phone, email, message, page, utm_*}` → Sheet tab **Contact**. Success text: "Thanks, <first name>. We'll reply within one working day." Event `contact_submit`. |
| FAQ | click | Accordion. |

## 13. Not found `/404`
"This page took a wrong turn." + buttons → `/` and `/contact`. Big outlined "404" in the footer style.

---

## 14. Motion rules (apply everywhere)
- All scroll effects are **scrubbed** (`ScrollTrigger` with `scrub: true` or `scrub: 0.6`): they play forward on scroll down and **reverse** on scroll up. Never one-shot reveals.
- `prefers-reduced-motion: reduce` → no scroll animations, no marquees, no rolling words; everything shows in its final state.
- Touch devices: keep scrubbed reveals but drop parallax and hover-only effects.
- Lenis smooth scroll on desktop only (`(pointer: fine) and (min-width: 1024px)`), off on `/start` and `/contact` so form focus never jumps.
