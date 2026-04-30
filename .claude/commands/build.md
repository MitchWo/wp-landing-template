# Build sections from Figma design

You are building a landing page from a Figma design. This is the main creative/coding phase.

## Step 1: Get the design

Ask the user: "Paste the Figma URL or screenshots of the design you want to build."

- **If they paste a Figma URL**: Use the Figma MCP tools (`mcp__figma__get_figma_data`) to pull design data — layout, colors, fonts, spacing, content. If a specific node ID is in the URL, fetch that node.
- **If they paste screenshots**: Analyze the visual design from the images.
- **If they describe it in words**: Work from their description.

## Step 2: Extract design tokens

From the Figma design, extract and write to `app/globals.css`:

1. **Colors** — brand palette as CSS custom properties in the `@theme inline` block
2. **Fonts** — identify font families. If the WP theme provides a display/heading font, add it to `--font-display`. Body font stays as Geist (loaded via next/font).
3. **Type scale** — measure text sizes from Figma, convert to fluid `clamp()` values:
   - Formula: `clamp(<mobile-min>, <figma-px> / <canvas-width> * 100vw, <figma-px>)`
   - Common Figma canvas widths: 1440px, 1728px, 1920px — ask or detect
4. **Spacing** — note any consistent spacing patterns

Also update the scope class references (`.my-landing-js` → `.<project-name>-js`) if not already done by `/setup`.

## Step 3: Build section components

For each visual section in the design, create a React component in `components/sections/`:

- One file per section (e.g., `Hero.tsx`, `Features.tsx`, `Testimonials.tsx`)
- Use Tailwind CSS classes with the design tokens from globals.css
- Use `clamp()` for fluid sizing that scales with viewport
- Add `data-reveal` attributes to elements that should animate on scroll
- Use `data-video-player` and `data-play-btn` for any video sections
- Use the `.site-container` class for content width
- Keep components server components (no "use client") unless they need interactivity
- For images: use `<img>` tags with `src="/images/<filename>"` — put actual image files in `public/images/`

### Image handling

- Ask the user to export images from Figma and place them in `public/images/`
- Or if Figma MCP is connected, use `mcp__figma__download_figma_images` to download them directly
- Use descriptive filenames (e.g., `hero-background.jpg`, `team-sarah.png`)

## Step 4: Compose the page

Update `app/page.tsx` to import and render all sections in order:

```tsx
import { Hero } from "@/components/sections/Hero";
import { Features } from "@/components/sections/Features";
// ... etc

export default function Home() {
  return (
    <>
      {!isExport && <SiteHeader />}
      <main>
        <Hero />
        <Features />
        {/* ... */}
        {isExport ? <ContactFormPlaceholder /> : <ContactForm />}
      </main>
      {!isExport && <SiteFooter />}
      <ClientEffects />
    </>
  );
}
```

Note: SiteHeader, SiteFooter, and ContactForm are optional — only create them if needed for local preview. They get stripped during WP export.

## Step 5: Start dev server

Run `npm run dev` and tell the user:

"The page is building! Open http://localhost:3000 to preview. If anything looks off compared to the Figma design, paste a screenshot and I'll fix it. When you're happy, run `/preview` to export for WordPress."

## Tips

- Build section by section — it's easier to iterate on one section at a time
- Use the Figma design's exact pixel values with `clamp()` for fluid scaling
- For responsive layouts, prefer CSS Grid and Flexbox with `gap`
- Don't over-engineer — simple HTML + Tailwind is better than complex abstractions
- If the user asks to skip a section, leave a comment placeholder in page.tsx
