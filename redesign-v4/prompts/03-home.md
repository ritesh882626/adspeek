# Prompt 03 — Home `/`

Design: `design/desktop/01-home.png`, `design/mobile/01-home.png`. Markup: `design/source/SiteHome.dc.html` (desktop) and `design/source/MobileHomeV4.dc.html` (mobile layout — on mobile each section is about one screen, rows swipe sideways). Clicks: `INTERACTIONS.md §2`. Motion: `DESIGN-SYSTEM.md › Motion`.

Build `app/page.tsx` from these sections, each its own component in `components/v4/home/`:
1. **Hero** (blue, 980 px): header on blue; giant lime "GROWTH / STUDIO" behind the cut-out photo `public/v4/hero-cutout.png`; left column: tagline + 3 promises with SafeIcons (Fixed scope / One project lead / You own it all); right column: spinning "Start with a free audit" badge (→ `/start?service=audit`), paragraph, Start a project button; two tilted ribbons at the bottom (ink and lime) listing services, sliding with scroll.
2. **Services panels** (dark): "Four services. One goal: more profitable sales."; 4 expanding photo panels (sofa, app-hand, billboard, studio photos) linking to the 4 service pages; on mobile stacked open cards. No prices.
3. **Who we are** (off-white): "Strategy first. Creative that [rolling word]"; three principles (Plan first / Ship carefully / Explain plainly); photo fan (5 photos) + "Brands we grow in" ticker card with synced photos + blue "Made in India" badge; tools strip.
4. **Manifesto** (ink): quote mark + words that ink in on scroll.
5. **Safeguards** (dark): shared `Safeguards` component, title "Built so your project doesn't fail."
6. **Selected work** (off-white): heading + "See all work"; 3 parallax columns of project cards (placeholders from `content/case-studies.json`) + blue "Our work speaks for itself" card; note line.
7. **Process** (blue): "From vision to REVENUE." with letter wipe, staircase of 4 step cards (photo, time label, outlined number, 3 checklist points), stair line, "Growth, one level at a time" pill, "Book the discovery call" button.
8. **Working with us** (off-white): "Your project, in your pocket." + 3 points + ChatMock.
9. **Let's talk** banner (no person photo): sofa photo right, lime "Free audit" sticker, spinning badge.
10. **Reviews** (dark): 3 placeholder review cards + "Leave us a review" button. No rating numbers.
11. **FAQ** (off-white) with the 6 questions from the source.
12. **Insights** (white): latest 3 posts from `content/guides` (featured first).
13. Footer.

Copy: take it word for word from `SiteHome.dc.html`. Placeholders in `[brackets]` read from `content/site.ts` so they can be filled later without code changes.
SEO: title "adspeek — Shopify stores, apps, ads & tracking for growing brands", description from the hero paragraph, Organization + WebSite JSON-LD.
