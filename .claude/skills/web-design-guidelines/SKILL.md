# Web Design Guidelines

Quality gate — check every page and section against these criteria before considering it done.

## Visual Hierarchy

- The page has exactly ONE primary visual focal point per viewport (usually the hero heading).
- Heading sizes decrease monotonically: H1 > H2 > H3. Never use a larger heading inside a smaller one.
- CTAs have clear visual weight: primary buttons are filled with the brand accent color, secondary buttons are outlined or ghost.
- White space is generous. When in doubt, add more spacing — cramped layouts feel cheap.

## Typography Checklist

- [ ] Max 2 font families (1 sans, 1 display/serif). Never more than 3.
- [ ] Heading sizes follow the fluid type scale from `globals.css`.
- [ ] Body text is 16–18px at desktop, never below 14px on mobile.
- [ ] Line length is 50–75 characters for body text (use `max-width` on text containers).
- [ ] No orphaned single words on a line (use `text-wrap: balance` on headings).
- [ ] Font weights are intentional: 400 body, 500/600 emphasis, 700/800 headings.

## Color Checklist

- [ ] Primary brand color is used sparingly — CTAs, links, key accents only.
- [ ] Background colors alternate between sections to create visual rhythm.
- [ ] Text/background contrast meets WCAG AA (4.5:1 minimum).
- [ ] No more than 5 colors in the palette (excluding grays).
- [ ] Gray text uses the brand's gray (not pure gray) for warmth.

## Spacing Checklist

- [ ] Section padding is consistent (use the same `clamp()` value for all sections).
- [ ] Card grids use consistent gap values.
- [ ] Heading-to-body spacing is tighter than section spacing (proximity principle).
- [ ] Mobile padding is at least 20px on each side.
- [ ] No elements touching the viewport edge without padding.

## Component Quality

- [ ] Buttons have hover/focus/active states with visible transitions.
- [ ] Links are visually distinguishable from body text (color + underline or weight).
- [ ] Cards in a grid are equal height (use CSS Grid, not Flexbox, for card grids).
- [ ] Images are sharp at 2x (export at 2x from Figma or use `srcset`).
- [ ] Icons are consistent in style, weight, and size.

## Motion & Animation

- [ ] Scroll reveal animations are subtle: 20–30px translateY, 0.5–0.8s duration.
- [ ] No animation on page load above the fold (hero content should be instantly visible).
- [ ] `prefers-reduced-motion: reduce` disables all motion.
- [ ] Transitions use ease-out or custom cubic-bezier, never linear.
- [ ] No more than 2–3 elements animating simultaneously.

## Cross-Browser

- [ ] Test in Chrome, Safari, Firefox.
- [ ] Check that `clamp()`, CSS Grid, and custom properties work (they do in all modern browsers).
- [ ] No `-webkit-` prefixes needed for standard properties (Tailwind handles this).

## Final Polish

- [ ] Favicon is set (or uses the WP site's favicon).
- [ ] Page title and meta description are set in `layout.tsx`.
- [ ] All placeholder text has been replaced with real content.
- [ ] No `console.log` statements in production code.
- [ ] No TODO comments left in committed code.
