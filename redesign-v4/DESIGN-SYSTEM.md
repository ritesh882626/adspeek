# adspeek v4 — Design system

Source of truth for every page. The exact markup for each page is in `design/source/*.dc.html` (inline styles, read them as reference for sizes, spacing and copy). Full-page renders are in `design/desktop/` (1440 px) and `design/mobile/` (390 px).

## Colours
| Token | Hex | Use |
|---|---|---|
| `--blue` | `#2540FF` | Page heroes, process section, highlights, links |
| `--lime` | `#D7FF3A` | Primary buttons, accents, highlighted words, checked states |
| `--ink` | `#0E0F13` | Text on light, dark sections, footer |
| `--dark` | `#121318` | Dark sections (services, safeguards, results) |
| `--card` | `#1B1C22` | Cards on dark sections |
| `--off` | `#F1F1EC` | Light page background |
| `--line-dark` | `#2A2C34` | Hairlines on dark |
| `--line-light` | `#D4D4CC` | Hairlines on light |
| `--muted` | `#4A4D57` | Body text on light |
| `--muted-dark` | `rgba(255,255,255,.75)` | Body text on dark |

Dot texture on blue sections: `radial-gradient(rgba(255,255,255,.18) 1px, transparent 1.4px)` at `26px 26px`, opacity .5.

## Type
| Role | Font | Desktop | Mobile (≤700 px) |
|---|---|---|---|
| H1 (page hero) | Anton, uppercase | 128 px / 0.9 | 60 px / 0.92 |
| Home hero word | Anton, uppercase, lime | 232 px / 0.88 | 116 px |
| H2 (section) | Anton, uppercase | 88–92 px / 0.95 | 42 px / 0.96 |
| H3 / card title | Anton, uppercase | 24–34 px / 1.02 | 22–26 px |
| Eyebrow label | Inter Tight 700, 13 px, letter-spacing .16em, uppercase, with the spark icon | same | 11 px |
| Body / lead | Inter 400, 17–19 px / 1.6–1.7 | | 15–16 px |
| UI (buttons, chips, nav) | Inter Tight 700–800, 14–16 px | | |

Load with `next/font/google`: `Anton` (400), `Inter Tight` (400–800), `Inter` (400, 500, 600). Replace the v3 Space Grotesk / Caveat fonts.

Highlighted word pattern: a lime block behind one word: `background: var(--lime); padding: 4px 10px 0; display: inline-block; line-height: .92`.

## Spacing & layout
- Page gutter 64 px desktop, 20 px mobile (`.px`). Section padding 120 px top/bottom desktop, 64 px mobile (`.sec`).
- Max content width: full bleed with gutters (the designs are fluid at 1440). Cap text blocks at ~720 px.
- Radius: cards 22–26 px, big panels 28–32 px, pills 999 px, small icon tiles 14–16 px.
- Grids collapse to one column at ≤700 px; card rows that would stack more than 3 high become horizontal swipe rows (`scroll-snap-type: x mandatory`, cards 82% wide, 20 px bleed).

## Components
- **Spark mark** — the brand icon: 4-point star with one clipped corner (`spark()` in the source). Used in the logo, eyebrows, badges. Not a generic icon.
- **Logo** — spark + "adspeek" in Inter Tight 800, 27 px, letter-spacing −0.04em, always lowercase.
- **Button `btn`** — pill, 48–60 px tall, text left + 36–46 px circle with a custom diagonal arrow on the right. Variants: lime (ink text, ink circle with lime arrow), ink, blue, outline-white, outline-ink. Hover: translateY(−2px), shadow, arrow circle rotates 45°.
- **Label / eyebrow** — spark (lime on dark, blue on light) + uppercase text.
- **Custom icons** — all drawn as inline SVG in the source (`sglyph` services: store awning, app phone, megaphone, automation A→B; `cap` tools: bag, loop, search, chart, server, chat, react, mail; `safe_glyph` safeguards: scope doc, target, eye, gate, chat, checklist, stopwatch, key). Port them as React components in `components/icons/`. Do not swap in Lucide.
- **Service panels** (home) — 4 photo panels in a row, 560 px tall; open panel flex 3.6, closed flex 1 with vertical title. See INTERACTIONS §2.
- **Safeguards** — 3 columns (Before we build / While we build / At launch & after), 8 numbered cards with icon tile + outlined number.
- **Staircase process** — 4 cards climbing left→right (each 92 px higher), lime stair line behind, huge lime "REVENUE" headline.
- **Departures board** (locations) — dark rows: 3-letter code (lime), city, region, service tags, arrow.
- **Chat mock** — WhatsApp-style group, ink header with spark, bubbles white (lead) / lime (client).
- **Photo collage** (inner heroes) — 3 rotated photos with white 6 px borders + spinning ink badge.
- **Price** — there are no prices anywhere on the site. No stats, ratings or team counts either (new agency). Placeholders in `[brackets]` come from `content/site.ts`.

## Motion (GSAP + ScrollTrigger, all scrubbed, all reversible)
| Effect | Where | Spec |
|---|---|---|
| Hero lift + zoom | Home hero | headline y 0 → −140, cut-out scale 1 → 1.07, y → −20, over 0–800 px scroll |
| Ribbons | Home hero, services top | x 0 → −30% / −30% → 0 across the element's viewport travel |
| Rise | cards everywhere | from y 90, opacity 0; stagger by index (range start + 6% each) |
| Clip reveal | photos | clip-path inset(100% 0 0 0) → inset(0) |
| Word ink | manifesto | each word from `#3A3C46` → white, staggered |
| Rolling word | "Creative that ___" | CSS keyframes 10 s loop, 5 stops |
| Photo fan | about stack | from stacked (translate 0, rotate 0, scale .9) to fanned positions |
| Ticker | "Brands we grow in" | CSS keyframes 12 s, synced photo cross-fade |
| Staircase | process | cards from y 160 opacity 0, each later; stair path stroke-dashoffset 1 → 0 |
| Letter wipe | "REVENUE" | per letter clip-path inset(0 100% 0 0) → 0 |
| Parallax columns | work grid | col A y 60 → −60, col B y −40 → 80 |
| Split-flap | locations rows | rotateX 90° → 0 from top |
| Footer letters | giant ADSPEEK | each letter y 100% → 0, staggered |
| Bars / lines | various | scaleX 0 → 1 |
Desktop-only: hover states, parallax columns, Lenis. Reduced motion: none of the above.
