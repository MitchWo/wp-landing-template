# Fix WordPress integration issues

You are debugging WordPress-specific issues with the deployed landing page.

## Step 1: Identify the problem

Ask the user: "What's not working on the live WordPress page? Common issues include:
- Fonts look wrong (wrong family, size, or weight)
- Spacing/padding is off compared to Figma
- Images are broken (404 errors)
- Contact form isn't showing or is styled wrong
- Changes aren't appearing after re-deploy
- Layout is broken on mobile
- Animations aren't firing"

Or ask them to paste a screenshot of the issue.

## Step 2: Diagnose and fix

### Fonts wrong
**Cause**: The WP theme's CSS is overriding your font styles. Tailwind's `@layer`-wrapped utilities have lower specificity than the theme's unlayered CSS.

**Fix**: Check/update the scope class overrides in `app/globals.css`:
```css
.{scope}-js h1, .{scope}-js h2, ... { font-family: var(--font-sans); }
.{scope}-js .text-hero { font-size: var(--text-hero); }
```
Make sure every text utility class used in your components has a matching scope override.

Read `landing.config.mjs` to get the current project name and derive the scope class (`{name}-js`).

### Spacing off
**Cause**: The WP theme or WPBakery adds its own padding/margins to containers.

**Fix**:
1. Ask for a screenshot or inspect the live page with Chrome DevTools
2. Identify which WP theme class is adding extra spacing
3. Add CSS overrides in globals.css targeting the specific issue
4. Consider using `!important` sparingly for WP theme overrides

### Images 404
**Cause**: Asset URLs in the exported HTML/CSS point to the wrong base URL.

**Fix**:
1. Check `landing.config.mjs` → `baseUrl` is correct
2. Verify the Vercel/Netlify deployment has the images (check `public/images/`)
3. Re-export with the correct base URL: `npm run wp-export`

### Form not showing
**Cause**: Gravity Forms shortcode isn't executing, or the form ID is wrong.

**Fix**:
1. Check `landing.config.mjs` → `formId` is correct
2. Verify Gravity Forms plugin is active on the WP site
3. Check that the form section is in a `[vc_column_text]` block (not `[vc_raw_html]`)
4. The deploy script handles this automatically — if the form still isn't showing, the user may need to manually check the WP editor

### Changes not showing
**Cause**: Browser cache, WP object cache, or CDN/Cloudflare cache.

**Fix**:
1. Hard refresh the page (Cmd+Shift+R / Ctrl+Shift+R)
2. Try appending `?nocache=<timestamp>` to the URL
3. Check that the CSS `<link>` tag has a fresh `?v=` parameter
4. If using Cloudflare: purge cache for the specific page URL
5. If using WP Engine: clear the page cache from WP admin

### Layout broken on mobile
**Cause**: WP theme's responsive styles conflicting, or missing responsive design in components.

**Fix**:
1. Ask for a mobile screenshot
2. Check for conflicting WP theme media queries
3. Add/fix responsive styles in the component using Tailwind breakpoints
4. Make sure `clamp()` values have appropriate mobile minimums

### Animations not firing
**Cause**: The JS scope class isn't being added, or IntersectionObserver isn't working.

**Fix**:
1. Check browser console for JS errors
2. Verify the JS is inlined in the page (view source, search for the scope class)
3. Check that elements have `data-reveal` or `data-squiggle` attributes
4. The safety timeout should reveal everything after 4 seconds regardless

## Step 3: Re-deploy

After applying fixes:

"Fix applied. Let me re-export and re-deploy."

```
npm run wp-export && node scripts/wp-deploy.mjs --commit
```

"Check the live page again. Is the issue fixed?"
