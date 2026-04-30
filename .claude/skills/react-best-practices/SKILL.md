# React & Next.js Best Practices

Apply these when writing components for this Next.js landing page project.

## Component Architecture

- **Server Components by default.** Only add `"use client"` when the component needs browser APIs, event handlers, or React hooks. Landing page sections are almost always server components.
- **One file per section.** Each visual section gets its own file in `components/sections/`. Named exports, not default exports.
- **Props over context.** Pass data via props. Don't use React context for landing pages — there's no shared state.
- **No abstractions for one-time use.** If a layout pattern appears once, inline it. Don't create a `<Container>` wrapper for a single `max-width` div.

## File & Naming Conventions

- Components: `PascalCase.tsx` (e.g., `Hero.tsx`, `FeatureGrid.tsx`)
- Component exports: named export matching filename (`export function Hero()`)
- Files that aren't components: `camelCase.ts` or `kebab-case.ts`
- CSS classes: use Tailwind utilities. Custom CSS goes in `globals.css` only when Tailwind can't express it.

## JSX Patterns

```tsx
// Good: semantic HTML with Tailwind
<section className="bg-[color:var(--color-cream)] py-20">
  <div className="site-container">
    <h2 className="text-h1 font-extrabold">Title</h2>
    <p className="text-lead mt-4">Subtitle</p>
  </div>
</section>

// Bad: div soup with inline styles
<div style={{ background: '#f5f5f0', padding: '80px 0' }}>
  <div style={{ maxWidth: 1480, margin: '0 auto' }}>
```

- Use CSS custom properties via Tailwind's arbitrary value syntax: `text-[color:var(--color-ink)]`, `bg-[color:var(--color-cream)]`.
- Use the `site-container` utility class for consistent content width.
- Use `clamp()` in custom properties, not in inline styles.

## Images

- Use plain `<img>` tags, not `next/image`. The page gets statically exported — `next/image` optimization doesn't work in static export mode.
- Store images in `public/images/` and reference as `src="/images/filename.jpg"`.
- Always include `width`, `height`, and `alt` attributes.

## Data & Content

- Hardcode content directly in components. This is a landing page, not a CMS-driven app.
- For repeated data (team members, features, testimonials), define arrays at the top of the component file:

```tsx
const features = [
  { title: "Fast", description: "Lightning quick", icon: "/images/icon-fast.svg" },
  // ...
];

export function FeatureGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {features.map((f) => (
        <div key={f.title}>...</div>
      ))}
    </div>
  );
}
```

## EXPORT_MODE Pattern

The page supports two render modes controlled by `process.env.EXPORT_MODE`:

- **Normal** (`EXPORT_MODE` unset): Full page with header, footer, contact form. Used for local development preview.
- **Export** (`EXPORT_MODE=1`): No header/footer, contact form replaced with placeholder. Used by `wp-export.mjs`.

```tsx
const isExport = process.env.EXPORT_MODE === "1";

// In page.tsx:
{!isExport && <SiteHeader />}
{isExport ? <ContactFormPlaceholder /> : <ContactForm />}
{!isExport && <SiteFooter />}
```

SiteHeader, SiteFooter, and ContactForm are optional preview-only components. Don't spend time polishing them — they're stripped during export.

## Scroll Reveal

Add `data-reveal` to any element that should animate in on scroll:

```tsx
<div data-reveal>This fades up when scrolled into view</div>
<div data-reveal data-reveal-delay="1">This is delayed 0.12s</div>
<div data-reveal data-reveal-delay="2">This is delayed 0.24s</div>
```

The `ClientEffects` component (and the exported vanilla JS) handles the IntersectionObserver logic. Don't write custom scroll handlers.

## What NOT to Do

- Don't install extra dependencies (framer-motion, styled-components, etc.). Tailwind + CSS custom properties handle everything.
- Don't use `useEffect` for layout calculations. Use CSS.
- Don't create a design system or component library. This is a single-page project.
- Don't add TypeScript interfaces for component props unless the component is reused with different data.
- Don't use `next/link` or `next/router` — this is a single-page static export.
