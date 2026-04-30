# Figma-to-Code: Design Token Extraction

How to extract design tokens from a Figma design and convert them to CSS custom properties.

## When This Skill Activates

Use this when you receive a Figma URL or Figma design data and need to extract the design system (colors, typography, spacing) before building components.

## Step 1: Identify the Canvas Width

The Figma canvas width is the reference for all fluid calculations. Common widths:
- 1440px (most common)
- 1728px / 1732px
- 1920px

Find it by looking at the root frame width in the Figma data, or ask the user.

## Step 2: Extract Colors

From Figma fills and text colors, build the palette:

```css
@theme inline {
  --color-ink: #1a1a2e;        /* Primary text */
  --color-primary: #2563eb;    /* Brand accent / CTAs */
  --color-primary-dark: #1d4ed8; /* Hover state */
  --color-secondary: #f59e0b;  /* Secondary accent */
  --color-cream: #f5f5f0;      /* Light background */
  --color-white: #ffffff;
  --color-gray-muted: #6b7280; /* Muted text */
  --color-divider: #e5e7eb;    /* Borders, separators */
}
```

Rules:
- Name colors by role, not by hue (`--color-primary`, not `--color-blue`).
- Keep the palette to 5–7 colors max (excluding grays).
- Extract the exact hex values from Figma — don't approximate.

## Step 3: Extract Typography

For each distinct text style in the Figma design, create a fluid size:

```
Formula: clamp(<mobile-min>, <figma-px> / <canvas-width> * 100vw, <figma-px>)
```

**Mobile minimums by role:**
| Role | Figma size range | Mobile min |
|------|-----------------|------------|
| Hero heading | 60–120px | 36–44px |
| Section heading (H2) | 36–60px | 24–32px |
| Card title (H3) | 20–28px | 18–22px |
| Lead paragraph | 18–24px | 16–18px |
| Body text | 14–18px | 13–15px |
| Small/caption | 12–14px | 11–13px |
| Button text | 14–16px | 13–14px |

Example for a 1440px canvas:
```css
/* Figma: 80px heading on 1440px canvas */
--text-hero: clamp(40px, 5.56vw, 80px);   /* 80/1440 = 5.56vw */

/* Figma: 48px section heading */
--text-h1: clamp(28px, 3.33vw, 48px);     /* 48/1440 = 3.33vw */

/* Figma: 16px body text */
--text-body: clamp(14px, 1.11vw, 16px);   /* 16/1440 = 1.11vw */
```

Also extract:
- **Font families** — identify display vs body fonts. If the WP theme provides the display font, reference it as a fallback: `--font-display: "ThemeFont", "Times New Roman", serif;`
- **Font weights** — note which weights are used (400, 500, 600, 700, 800).
- **Line heights** — typically 1.1–1.2 for headings, 1.5–1.6 for body.

## Step 4: Extract Spacing

Look for consistent spacing patterns:
- Section vertical padding (typically 60–120px in Figma)
- Content container max-width
- Grid gaps
- Heading-to-body spacing

Convert to fluid values:
```css
/* Section padding: 100px in Figma on 1440px canvas */
padding-block: clamp(48px, 6.94vw, 100px);

/* Container: 1200px content on 1440px canvas */
--container-site: min(1200px, 83vw);
```

## Step 5: Write to globals.css

Replace the placeholder tokens in `app/globals.css` with the extracted values. Keep the same structure — `@theme inline` block for tokens, utility classes below.

## Step 6: Update WP Scope Overrides

For every `--text-*` token you create, add a matching WordPress scope override at the bottom of globals.css:

```css
.{scope}-js .text-hero    { font-size: var(--text-hero); }
.{scope}-js .text-h1      { font-size: var(--text-h1); }
/* etc. */
```

Read `landing.config.mjs` to get the project name and derive the scope class (`{name}-js`).
