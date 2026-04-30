# Frontend Design

Apply these principles to every component and page you build.

## Layout

- Use CSS Grid for 2D layouts (cards, feature grids). Use Flexbox for 1D alignment (navbars, inline groups).
- Never use fixed pixel widths for containers. Use `max-width` + `margin-inline: auto` or `min()` / `clamp()`.
- All spacing, font sizes, and container widths should be fluid using `clamp(min, preferred, max)`. The preferred value is typically `(figma-px / canvas-width) * 100vw`.
- Avoid magic numbers. Derive spacing from a consistent scale or directly from the Figma design.

## Responsive

- Design mobile-first: start with the smallest layout, add complexity with `min-width` media queries.
- Breakpoints: 640px (sm), 768px (md), 1024px (lg), 1280px (xl). Don't add custom breakpoints unless the design demands it.
- Test at: 375px, 768px, 1024px, 1440px. These are the four widths that matter.
- Use `clamp()` to avoid most breakpoints entirely — fluid sizing handles 90% of responsive needs.
- Stack elements vertically on mobile. Don't force horizontal layouts below 640px.

## Typography

- Define a type scale as CSS custom properties. Every text size should reference the scale — no inline pixel values.
- Use `font-display: swap` for all web fonts to prevent invisible text.
- Line height: 1.1–1.2 for headings, 1.5–1.6 for body text.
- Never go below 14px for body text or 12px for any text on mobile.

## Colors

- Define all colors as CSS custom properties. Never hardcode hex values in components.
- Ensure WCAG AA contrast ratio (4.5:1 for normal text, 3:1 for large text).
- Use `rgba()` or `oklch()` with opacity for text-on-background variants rather than defining separate muted colors.

## Images

- Always include `alt` text for content images. Use `alt=""` and `aria-hidden="true"` for decorative images.
- Use `loading="lazy"` for below-the-fold images.
- Specify `width` and `height` attributes to prevent layout shift (CLS).
- Prefer `<img>` with explicit dimensions over CSS background images.

## Accessibility

- All interactive elements must be keyboard-accessible (focusable, operable with Enter/Space).
- Use semantic HTML: `<main>`, `<nav>`, `<section>`, `<article>`, `<button>`, `<a>`. Don't use `<div>` for clickable elements.
- Ensure focus styles are visible — never `outline: none` without a replacement.
- `prefers-reduced-motion: reduce` must disable all animations and transitions.

## Performance

- No layout shift (CLS): reserve space for images, fonts, and dynamic content.
- Inline critical CSS for above-the-fold content. Load the rest asynchronously.
- Avoid JavaScript for things CSS can do (hover effects, transitions, simple animations).
- Keep the DOM shallow — deeply nested divs hurt rendering performance.
