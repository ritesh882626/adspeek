# Design system

- Colours only from `tokens/tokens.css`: blue `#2B59FF`, lime `#D7F75B`, navy `#0B1533`, pink `#FF5C8A`, ground `#F4F6FB`. Never put white text on lime or lime text on white.
- Type: Space Grotesk 600–700 for headings (tracking −0.035 to −0.04em), Inter for body, Caveat only for small handwritten side notes.
- Signature look: 2px navy outlines, hard offset shadows (`4px 4px 0 #0B1533` up to `10px 10px 0`), pill buttons, 20–36px radii, cards rotated −3° to +3°.
- Fun layer from `assets/doodles/`: star-burst stickers, squiggle arrows, marker underlines, rotating text badges, sticky-note pins. Decorative SVGs get `aria-hidden="true"`.
- Icons: inline the SVGs from `assets/icons/` as React components so `currentColor` works. No emoji as icons.
- Phone mockups always use `assets/mockups/iphone-frame.png`, with the screen at left 8.5%, top 4.31%, width 83%, height 91.37% and corner radius ≈11.7% of the frame width.
- Contrast: WCAG AA everywhere. Focus ring: 3px lime outline, 2px navy offset.
