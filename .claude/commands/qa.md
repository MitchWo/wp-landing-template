# QA — Screenshot comparison loop

You are helping the user compare the live WordPress page against the Figma design and fix any differences.

## The QA loop

Repeat this cycle until the user is satisfied:

### 1. Get screenshots

Ask the user: "Let's compare the live page against the Figma design. Please share:
1. A screenshot of the live WordPress page (or the specific section that needs checking)
2. The Figma design for the same section (screenshot or Figma URL)"

If the Figma MCP is connected, you can pull the design data directly from a Figma URL.
If Chrome DevTools MCP is connected, you can take screenshots of the live page directly.

### 2. Compare

Analyze both images and list specific differences:
- **Font** — size, weight, family, line-height, letter-spacing
- **Colors** — text, backgrounds, borders, accents
- **Spacing** — padding, margins, gaps between elements
- **Layout** — alignment, widths, responsive behavior
- **Images** — sizing, cropping, aspect ratio, missing images
- **Animations** — are scroll reveals firing? Timing correct?
- **Form** — is the Gravity Form styled correctly?
- **Links** — correct destinations?

Be specific: "The hero heading is 48px on the live page but should be 60px according to Figma" rather than "the heading looks different."

### 3. Generate fixes

For each difference, write the code fix:
- CSS changes → update `app/globals.css` or the relevant component
- HTML/structure changes → update the component in `components/sections/`
- WP-specific issues → update the scope class overrides in globals.css

Apply the fixes to the codebase.

### 4. Re-export and re-deploy

Ask: "Fixes applied. Want me to re-export and re-deploy now?"

If yes:
```
npm run wp-export && node scripts/wp-deploy.mjs --commit
```

### 5. Loop

Ask: "Deployed! Take another screenshot of the live page and let's compare again. Or if it looks good, we're done!"

## Common WP-specific issues

- **WP theme fonts overriding ours** → add/fix `.{scope}-js` overrides in globals.css
- **Extra padding from WP theme** → the theme's container/row styles may add padding. Add negative margin or override with more specific selectors.
- **Images not loading** → check that the baseUrl in `landing.config.mjs` is correct and the Vercel deployment has the images
- **Form styling conflicts** → add `#contact .gform_wrapper` CSS overrides
- **Cloudflare cache** → changes may take a few minutes to appear. Try hard refresh (Cmd+Shift+R) or append `?nocache=1` to the URL.

## Responsive QA

Don't forget to check responsive breakpoints:
- 375px (mobile)
- 768px (tablet)
- 1024px (small desktop)
- 1440px+ (large desktop)

Ask the user to resize their browser or use Chrome DevTools device emulation.
