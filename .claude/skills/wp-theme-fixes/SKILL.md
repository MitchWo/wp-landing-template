# WP Theme Fixes

How to diagnose and fix CSS conflicts between the landing page and the WordPress theme.

## The Core Problem

WordPress themes apply global CSS to headings, body text, links, buttons, and containers. When our landing page HTML is injected into a WP page, the theme's styles compete with ours. The theme's CSS is unlayered (higher cascade priority), so our Tailwind utilities (which were in `@layer`) lose unless we've stripped the layers and added scope overrides.

## The Scope Class System

The runtime JS adds a scope class (e.g., `.acme-landing-js`) to `<html>`:

```js
document.documentElement.classList.add('acme-landing-js');
```

CSS overrides in `globals.css` are scoped to this class:

```css
.acme-landing-js h1, .acme-landing-js h2, ... {
  font-family: var(--font-sans);
}
.acme-landing-js .text-h1 { font-size: var(--text-h1); }
```

This means:
- On the standalone Vercel preview: scope class isn't added → theme overrides don't apply → normal Tailwind behavior
- On the WP page: scope class IS added → our overrides beat the theme's

## Diagnostic Workflow

When something looks wrong on the live WP page:

### 1. Identify the symptom

| Symptom | Likely cause |
|---------|-------------|
| Wrong font family on headings | Theme sets `font-family` on `h1-h6` |
| Wrong font size | Theme resets heading sizes, our `text-*` utilities lost in cascade |
| Wrong font weight | Theme sets `font-weight: inherit` or specific weights |
| Extra padding/margin on sections | Theme's `.container` or WPBakery row/column padding |
| Links are wrong color | Theme's `a` color overrides |
| Buttons look different | Theme's button styles |
| List bullets appearing | Theme or WPBakery adds list styles |
| Background color wrong | Theme's body/section backgrounds |
| Content width constrained | WPBakery column max-width |

### 2. Inspect with DevTools

If Chrome DevTools MCP is available, inspect the element on the live page to see which CSS rules are winning. Look for:
- Theme stylesheet rules (from `style.css` or `base` theme files)
- WPBakery generated styles (inline styles on `.vc_row`, `.vc_column`)
- Computed values vs expected values

### 3. Apply the fix

## Common Fixes

### Font family override

```css
/* In globals.css — outside @layer so it has full cascade weight */
.{scope}-js h1, .{scope}-js h2, .{scope}-js h3,
.{scope}-js h4, .{scope}-js h5, .{scope}-js h6,
.{scope}-js p, .{scope}-js span, .{scope}-js li,
.{scope}-js a, .{scope}-js blockquote {
  font-family: var(--font-sans);
}
```

If specific headings need a display/serif font:
```css
.{scope}-js .font-display { font-family: var(--font-display); }
```

### Font size override

For every `--text-*` custom property in your type scale, add:
```css
.{scope}-js .text-hero    { font-size: var(--text-hero); }
.{scope}-js .text-h1      { font-size: var(--text-h1); }
.{scope}-js .text-h3      { font-size: var(--text-h3); }
/* ... every size in your scale */
```

### Font weight override

```css
.{scope}-js .font-bold      { font-weight: 700; }
.{scope}-js .font-semibold  { font-weight: 600; }
.{scope}-js .font-extrabold { font-weight: 800; }
.{scope}-js .font-medium    { font-weight: 500; }
.{scope}-js .font-normal    { font-weight: 400; }
```

### WPBakery container padding

WPBakery adds padding to `.vc_column_inner` and `.vc_row`. Override:
```css
.{scope}-js .vc_column-inner { padding-left: 0 !important; padding-right: 0 !important; }
```

Use `!important` only for WPBakery overrides — their styles are inline.

### Link color

```css
.{scope}-js a { color: var(--color-primary); }
.{scope}-js a:hover { color: var(--color-primary-dark); }
```

### List style reset (for Gravity Forms)

```css
#contact ul, #contact li { list-style: none !important; margin: 0; padding: 0; }
#contact .gform_wrapper ul.gform_fields { list-style: none !important; padding: 0 !important; }
```

### Gravity Form styling

```css
#contact .gform_wrapper input[type="text"],
#contact .gform_wrapper input[type="email"],
#contact .gform_wrapper input[type="tel"],
#contact .gform_wrapper textarea {
  width: 100% !important;
  background: #fff;
  border: 1px solid var(--color-divider) !important;
  border-radius: 6px !important;
  padding: 14px 16px !important;
  font-size: 15px;
  color: var(--color-ink);
  box-sizing: border-box;
}

#contact .gform_wrapper .gform_button,
#contact .gform_wrapper input[type="submit"] {
  background: var(--color-primary) !important;
  color: #fff !important;
  border: none !important;
  border-radius: 9999px !important;
  padding: 14px 28px !important;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
}
```

## When to Use `!important`

- **Yes**: Overriding WPBakery inline styles, Gravity Forms defaults, theme `!important` rules.
- **No**: Normal scope overrides — the scope class selector should be specific enough.

## Testing Fixes

After applying a fix:

1. Re-export: `npm run wp-export`
2. Check the preview: `open wp-export/preview.html` (won't have theme styles, but catches CSS errors)
3. Deploy: `node scripts/wp-deploy.mjs --commit`
4. Hard refresh the live page (Cmd+Shift+R)
5. Compare against Figma

## Nuclear Option

If the theme's CSS is too aggressive and scope overrides can't win:

1. Add more specificity: `.{scope}-js main section .your-class`
2. Use `!important` (last resort for non-WPBakery overrides)
3. Move the problematic styles inline in the component (these always win)
4. Ask the WP admin to dequeue specific theme stylesheets on the landing page
