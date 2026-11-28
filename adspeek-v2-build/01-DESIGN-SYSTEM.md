# 01 — Design system (adspeek v2)

Source of truth for visuals: `design-reference/*.html` (the `<style>` block in each file is the full CSS). This file explains it.

## Brand
- Logo: the word **adspeek**, lowercase, Inter Tight 600, 21px, letter-spacing −0.045em. No icon.
- Tone: confident, plain language, short sentences. Shopify first.

## Colour tokens
| Token | Value | Use |
|---|---|---|
| `--ink` | `#111410` | Text, dark buttons |
| `--night` | `#0E100D` | Hero cards, dark sections, footer |
| `--paper` | `#F4F4F0` | Page background |
| `--card` | `#FFFFFF` | Cards, tiles |
| `--line` | `#DADBD4` | Dividers |
| `--muted` | `#6B7068` | Labels, secondary text |
| `--dim` | `#A4A89F` | Greyed words in statements |
| `--forest` | `#0F3D2E` | Automation cards/hero |
| `--accent` | `#C8F03C` | Small highlights only: button dot, "sell.", result pills, chart line, winner bars |

Accent is never used for large backgrounds except result pills and the automation flow results.

## Type
- Sans: **Inter Tight**. Serif accent: **Instrument Serif** italic (used for one or two words per heading, e.g. "sell.", "our main craft", CTA headings).
- Scale (desktop / tablet / mobile):

| Role | Size | Weight | Tracking | Line height |
|---|---|---|---|---|
| Home H1 | 136 / 92 / 58 | 600 | −0.055em | 0.9 |
| Inner page H1 | 112 / 84 / 52 | 600 | −0.055em | 0.9 |
| Giant section head ("Shopify.") | 168 / 120 / 64 | 600 | −0.065em | 0.86 |
| Section H2 | 64 / 48 / 36 | 500 | −0.05em | 0.95 |
| Big row H3 | 76–92 / 56–64 / 40–44 | 500 | −0.055em | 0.92 |
| Statement | 50 / 40 / 31 | 500 | −0.045em | 1.04 |
| Body | 15–17 | 400 | 0 | 1.5 |
| Label "(About)" | 14 | 500 | −0.01em | — |

Labels are always written in parentheses: `(Process)`, `(01)`, `(What we build)`.

## Layout
- Max content width 1440px; side padding 32 / 28 / 20.
- Hero cards sit inside a 12px (mobile 8px) gutter with radius 28px (mobile 22px).
- Radius: cards 16–24px, pills 999px, inputs 12px.

### Breakpoints
mobile `< 640`, tablet `640–1023`, desktop `≥ 1024`.

### Section padding table (apply to every section)
| Section type | Desktop | Tablet | Mobile |
|---|---|---|---|
| Standard section (`.sec`) | 120px top / 120px bottom | 88 / 88 | 64 / 64 |
| Section following a section of the same background | 0 top / 120 bottom | 0 / 88 | 0 / 64 |
| Hero card inner | 56 48 44 (home) · 48 48 44 (inner) | 44 32 32 / 40 32 32 | 36 20 20 / 32 20 20 |
| CTA band inner | 72 48 | 56 32 | 40 20 |
| Footer | 44 top, wordmark bottom pad 7vw | same | same |
| Clients strip | 64 top | 64 | 64 |

## Components
- **Button (pill):** ink background, white text 15px/600, height 46px, padding-left 20px, ends with a 30px accent circle containing an 8px ink dot. Variants: `light` (white bg), `ghost` (transparent, 1px white/40% border, no dot), `plain` (no dot). **No arrows.**
- **Header:** 3-column grid (logo / centered nav / CTA). Sticky, translucent paper with 12px backdrop blur. Active nav item underlined. Below 1024px the nav collapses to a round 46px menu button (two lines) opening a full-screen menu on `--night`.
- **SectionHead (giant):** 3 columns: label `(01)` top-left, giant word with serif small line under it, short description right. Stacks below 1024px.
- **Card (store window):** white card, 8px padding, title bar with name + "/category" + 3 grey dots (they turn red/yellow/green on hover), 16:11 image frame radius 10px.
- **BigCard:** white, 8px padding, image 16:10 (first card in work grid spans full width at 21:9), white tag pill bottom-left, meta row below.
- **Rows:** list with top border; key 20px/500 left, value 13px muted right. Stacks on mobile.
- **Big rows (INNOVE style):** grid `200px | 1fr | 320px` — small label, huge heading, small description.
- **Strip4:** 4 columns with a 1px ink top border; optional `step n` line, bold title, muted text. 2 columns tablet, 1 mobile.
- **FAQ:** native `details/summary`, plus icon rotates to ×.
- **CTA band:** night card, serif heading 96/72/52, text + light button + ghost WhatsApp button.
- **Option chips:** pill with a small ring; checked = ink bg, white text, accent ring fill. Large variant for single-choice cards.
- **Footer:** tagline + ghost button, two-column nav, socials, address/email/phone row, then the giant **adspeek** wordmark spanning the full width (`font-size: calc((100vw - 64px) / 3.62)`, mobile `calc((100vw - 40px) / 3.62)`).

## Contact details (use exactly)
- Email: support@adspeek.in · Phone/WhatsApp: +91 87962 79223 (wa.me/918796279223)
- Instagram: instagram.com/adspeeek · Address: Sector 22, Gurugram, Haryana, India

## Responsive checklist (Phase 6)
- No horizontal scroll at 360, 390, 768, 1024, 1280, 1440.
- Giant headings never overflow: check the longest word at each breakpoint.
- All grids collapse as described; tap targets ≥ 44px; form inputs 16px+ font (no iOS zoom).
- Header CTA hides under 640px (menu button only).
