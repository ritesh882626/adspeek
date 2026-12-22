# Prompt 01 — Foundation: tokens, fonts, icons, shell

Read first: `redesign-v4/DESIGN-SYSTEM.md`, `redesign-v4/INTERACTIONS.md §1`, `redesign-v4/design/source/SiteHome.dc.html` (header + footer markup), screenshots `design/desktop/01-home.png` and `design/mobile/01-home.png`.

Do:
1. Create branch `feat/v4-redesign` from `feat/v3-rebuild`.
2. Tokens: add the v4 colours, radii and spacing from DESIGN-SYSTEM.md to `app/tokens.css` as `--v4-*` CSS variables and to `tailwind.config.ts` under `colors.v4.*`. Keep v3 tokens so `/quote` keeps working.
3. Fonts: load Anton, Inter Tight and Inter with `next/font/google` in `app/layout.tsx` (`--font-display`, `--font-ui`, `--font-body`). Remove Space Grotesk and Caveat from the v4 layout.
4. Icons: port every SVG icon from the `.dc.html` sources into `components/icons/` as typed React components with `size` and `color` props: `Spark`, `ArrowDiag`, `ServiceIcon {store|app|ads|auto}`, `ToolIcon {bag|loop|search|chart|server|chat|react|mail}`, `SafeIcon {scope|plan|eye|gate|chat|check|watch|key}`, `Star`. Copy the path data exactly.
5. Shared UI in `components/v4/ui/`: `Button` (variants lime, ink, blue, outlineLight, outlineDark; renders `Link` or `<button>`), `Label` (eyebrow with spark), `SectionHead` (label + H2 + optional right slot), `Container` (gutter 64/20), `Section` (padding 120/64, bg prop), `Highlight` (lime block word), `Chip`, `Breadcrumb` (with BreadcrumbList JSON-LD), `Faq` (accordion + FAQPage JSON-LD from the same array), `ChatMock`, `ToolsStrip`, `Safeguards` (data in `content/v4/safeguards.ts`), `CtaBand`, `PhotoCollage`, `FloatingWhatsApp`.
6. `Header` (`components/v4/layout/Header.tsx`): desktop nav + Services mega-menu + Start a project button; mobile burger + full-screen sheet (focus trap, Esc, scroll lock). Sticky behaviour per INTERACTIONS §1.1. Light and dark variants (`variant="onBlue" | "onLight"`).
7. `Footer`: 4 columns, newsletter form (posts to `/api/subscribe`, see prompt 02), giant outlined ADSPEEK with letter-rise motion.
8. `SiteShellV4` wraps header + main + footer + floating WhatsApp. Use it for every v4 route.
9. Build `/dev/v4` style guide showing every component at 1440 and 390. Check no horizontal overflow at 365, 390, 768, 1024, 1440.

Done when: style guide matches the designs (fonts, colours, buttons, icons), `npm run build` and `npm run typecheck` pass.
