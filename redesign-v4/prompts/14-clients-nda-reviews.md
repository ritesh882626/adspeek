# 14 — Clients (NDA popup) + review badges

Data: `content/clients.json` (13 clients). Logos: `public/v4/logos/`.
Rules: no links to client sites (NDA), no invented numbers, no invented reviews.

## 1. Client names on the site
- **Home "Selected work"**: replace `[Client brand N]` on the 6 cards with the first 6
  clients in `clients.json` order. Keep the existing photos for now; `image` stays
  `null` until real project shots arrive. Remove the "Placeholder projects…" caption.
- **Home — new slim "Brands we've built for" marquee** directly under the services
  section's bottom edge: client names in Anton, uppercase, 28px desktop / 20px
  mobile, white/40 with a lime spark between names, CSS marquee 40s linear
  (pause on hover, pause off-screen via the existing IntersectionObserver).
  Each name is a `<button>` that opens the NDA popup.
- **/work**: grid of all 13 clients (card: name, category chip, service chip,
  "Ask about this project" + arrow). Category or service values in `[brackets]`
  are hidden, not printed.
- Every card/name is a `<button type="button">` — never `<a href>` to the client.
  `/work/[slug]` pages stay unpublished.

## 2. NDA popup ("Ask about this project")
Component `components/v4/modals/ProjectEnquiryModal.tsx`, opened with the client slug.

Copy (keep exactly):
- Eyebrow: `UNDER NDA`
- Title: `We can't link to {Client name}.`
- Body: `Our client agreements keep live store links private. Leave your details and
  we'll walk you through the design and how we built it on a short call.`
- Fields: Name*, WhatsApp number* (+91 default, accepts international), Email,
  Your brand / website, "What would you like to see?" (chips, multi: Store design,
  Product page, Checkout & COD, Ads & creatives, Tracking setup).
- Button: `Request a walkthrough` → success state: `Thanks — we'll message you on
  WhatsApp shortly.` + secondary `Start a project` link to /start.
- Honeypot field `hp`, same validation as the start form.

Behaviour:
- Opens with scale .96→1 + fade 220ms `power3.out`; backdrop `bg-black/60`
  `backdrop-blur-sm`; mobile = bottom sheet (slides up, drag-handle, max-h 88vh).
- Focus trap, Esc and backdrop close, body scroll lock (pause Lenis: `lenis.stop()`
  / `start()`), return focus to the clicked name.
- Hide the floating WhatsApp button while open.
- dataLayer: `nda_popup_open {client}`, `nda_popup_submit {client}`.

Submit → `POST /api/lead` with
`{ type: 'lead', source: 'work-nda-popup', client: slug, ...fields }`.
In `forms/apps-script/Leads.gs` the Leads tab already takes `source`; add a
`Client viewed` column (append by header — add the header to the Leads tab).

## 3. Reviews section with platform badges — SKIP FOR NOW (owner decision, 23 Dec). Leave the reviews section exactly as it is.
- Source: `content/reviews.json` — **ships empty**. Shape:
  `{ client, person, role, text, platform: "google"|"trustpilot"|"direct", url?, rating? }`.
  Only add entries that a client actually wrote and approved.
- Badge per card: Google → `logos/google-g-128.png` (20px) + "Google";
  Trustpilot → `logos/trustpilot-star-128.png` on light cards, or
  `trustpilot-wordmark-light.png` (height 18px) on dark/blue cards;
  `direct` → small lime spark + "Client message". Never show a platform badge
  unless `url` links to the review on that platform.
- Stars render only when `rating` exists; remove the hard-coded ★★★★★.
- If `reviews.json` is empty, hide the whole reviews section on home (no placeholders
  on the live site). "Leave us a review" button: hide until real Google/Trustpilot
  profile URLs are set in env `NEXT_PUBLIC_GOOGLE_REVIEW_URL` /
  `NEXT_PUBLIC_TRUSTPILOT_URL`.

## Done when
No client link exists anywhere (`grep -r "reliquary\|arhaan\|hihomes" app components`
shows no external URLs), popup works on mobile + desktop and lands a row in Leads,
build passes. Commit: `feat(v4): clients under NDA + enquiry popup + review badges`.
