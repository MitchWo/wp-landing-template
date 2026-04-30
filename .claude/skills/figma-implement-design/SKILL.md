# Figma Implement Design

How to go from Figma design data (or screenshots) to a complete, pixel-accurate implementation.

## When This Skill Activates

Use this when building section components from a Figma design — whether you have MCP access to the Figma file or are working from screenshots.

## With Figma MCP

When you have `mcp__figma__get_figma_data` available:

1. **Fetch the full page** first to understand the section structure and hierarchy.
2. **Fetch individual sections** by node ID for detailed layout data.
3. **Download images** with `mcp__figma__download_figma_images` — save to `public/images/`.
4. **Read text content** directly from the Figma data — no need to guess or use lorem ipsum.

### What to extract from Figma node data

- **Layout**: Auto-layout direction (`HORIZONTAL`/`VERTICAL`), gap, padding, alignment
- **Sizing**: Fixed width/height, fill container, hug contents
- **Text**: Content, font family, font size, font weight, line height, letter spacing, fill color
- **Fills**: Background colors (solid, gradient), image fills (download as images)
- **Strokes**: Border color, width, radius
- **Effects**: Drop shadows, blur

### Mapping Figma → CSS

| Figma property | CSS equivalent |
|---------------|----------------|
| Auto-layout horizontal | `display: flex; flex-direction: row;` |
| Auto-layout vertical | `display: flex; flex-direction: column;` |
| Gap: 24 | `gap: 24px` (or fluid `clamp()`) |
| Padding: 40 60 | `padding: 40px 60px` (or fluid) |
| Fill container | `flex: 1` or `width: 100%` |
| Hug contents | `width: fit-content` |
| Corner radius: 12 | `border-radius: 12px` |
| Drop shadow | `box-shadow: ...` |
| Opacity: 0.8 | `opacity: 0.8` |

## From Screenshots

When working from screenshots instead of Figma data:

1. **Identify the grid structure** — how many columns? What's the approximate container width?
2. **Estimate sizes relatively** — "the heading is about 3x the body text size" → map to the type scale.
3. **Match colors by eye** — use the closest color from the defined palette. Ask the user for exact hex values if unsure.
4. **Ask about ambiguous details** — border radius, shadow values, exact spacing. Better to ask than guess.

## Building Each Section

For each section in the design:

### 1. Analyze the layout structure

```
Section (full-width background)
  └─ Container (site-container, centered)
       ├─ Heading group (text-center or text-left)
       │    ├─ H2 (text-h1)
       │    └─ Subtitle (text-lead)
       └─ Content (grid or flex)
            ├─ Card / Item
            ├─ Card / Item
            └─ Card / Item
```

### 2. Write the component

```tsx
export function FeatureGrid() {
  return (
    <section className="bg-white py-[clamp(48px,6.9vw,100px)]">
      <div className="site-container">
        <div className="text-center max-w-3xl mx-auto" data-reveal>
          <h2 className="text-h1 font-extrabold text-[color:var(--color-ink)]">
            Section Title
          </h2>
          <p className="text-lead text-[color:var(--color-gray-muted)] mt-4">
            Section subtitle text here.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          {/* Cards */}
        </div>
      </div>
    </section>
  );
}
```

### 3. Match the design precisely

- **Spacing**: Use the exact Figma values converted to `clamp()`. Don't round to "nice" numbers.
- **Colors**: Reference CSS custom properties, not raw hex.
- **Typography**: Use the type scale classes (`text-h1`, `text-lead`, etc.).
- **Borders**: Match exact radius, color, and width from Figma.
- **Shadows**: Translate Figma shadow values directly: `box-shadow: Xpx Ypx Blur Spread Color`.

### 4. Add scroll reveal

```tsx
<div data-reveal>          {/* Fades up on scroll */}
<div data-reveal data-reveal-delay="1">  {/* Staggered */}
<div data-reveal data-reveal-delay="2">  {/* More staggered */}
```

Use staggered delays on grid items for a cascading reveal effect.

### 5. Handle responsive

- Check if the Figma file has mobile frames. If yes, match those layouts at mobile breakpoints.
- If no mobile frames: stack everything vertically, reduce heading sizes (the `clamp()` type scale handles this), add appropriate mobile padding.

## Image Workflow

1. **Identify all images** in the Figma section (photos, icons, illustrations, logos).
2. **Export/download** at 2x resolution for retina displays.
3. **Save to** `public/images/` with descriptive names.
4. **Reference in JSX** as `<img src="/images/name.jpg" width={W} height={H} alt="Description" />`.
5. **Add `loading="lazy"`** for images below the fold.

## Quality Check

After building a section, verify:
- [ ] Content matches the Figma text exactly (no lorem ipsum left)
- [ ] Colors match the Figma fills exactly
- [ ] Spacing feels right at both desktop and mobile widths
- [ ] Images are sharp and correctly sized
- [ ] Scroll reveal animations are applied
- [ ] Semantic HTML is used (section, h2, p — not all divs)
