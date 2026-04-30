# WP Deploy

The complete WordPress deployment pipeline — from Next.js build to live page.

## Architecture

```
Next.js app
    ↓ EXPORT_MODE=1 build
Static HTML in /out/
    ↓ wp-export.mjs
3 files: <name>.html, <name>.css, <name>.js
    ↓ wp-deploy.mjs
WordPress page via REST API
```

## Export Pipeline (wp-export.mjs)

The export script does 9 things:

1. **Temporarily patches** `next.config.ts` with `output: "export"` + `images: { unoptimized: true }`
2. **Builds** with `EXPORT_MODE=1` — page.tsx renders without SiteHeader/SiteFooter, stubs ContactForm
3. **Reads** `/out/index.html`
4. **Collects CSS** — extracts all `<link rel="stylesheet">` and `<style>` tags into one file
5. **Strips @layer** — Tailwind's `@layer` wrappers lose to unlayered WP theme CSS, so they're removed
6. **Strips preflight heading resets** — prevents Tailwind from wiping the WP theme's heading styles
7. **Rewrites URLs** — converts relative `/images/...` and `/_next/...` URLs to absolute using `baseUrl` from config
8. **Extracts `<main>` content** — drops `<html>`, `<head>`, `<body>`, Next.js hydration scripts
9. **Writes 3 files** + preview.html, **restores** next.config.ts

### CSS Transform Details

**@layer stripping**: Brace-balanced parser that unwraps `@layer base { ... }` → keeps inner rules, drops the wrapper. This is critical — WP theme CSS is unlayered, so layered CSS always loses in cascade.

**Preflight heading resets**: Removes `h1,h2,...,h6{font-size:inherit;font-weight:inherit}` which wipes the WP theme's heading styles.

**URL rewriting**: Three passes — CSS `url()` references, HTML `src`/`href` attributes, font URLs. All rewritten to absolute paths using `baseUrl` from `landing.config.mjs`.

### Gravity Form Placeholder

During export, the `<section data-gform-placeholder>` stub is replaced with a comment block explaining how to add the Gravity Form shortcode in the WP editor. The deploy script then places the form in a proper `[vc_column_text]` block.

## Deploy Pipeline (wp-deploy.mjs)

### Authentication

```
Basic Auth: base64("username:app_password")
```

Reads from `.env.local`:
```
WP_SITE_URL="https://site.com"
WP_USER="username"
WP_APP_PASSWORD="xxxx xxxx xxxx xxxx"
```

### Step 1: Upload CSS

1. Search Media Library for existing CSS by slug (`{name}-css`)
2. Delete any previous uploads matching the slug or filename
3. Upload new CSS file via `POST /wp-json/wp/v2/media`
4. Get back the `source_url` of the uploaded file

### Step 2: Build Payload

```
<link rel="stylesheet" href="{css_source_url}?v={timestamp}" />
{html from export}
<script>{js from export}</script>
```

JS is inlined because WP Engine blocks `.js` uploads via REST API.

### Step 3: WPBakery Encoding

```js
const urlencoded = encodeURIComponent(payload);
const encoded = Buffer.from(urlencoded, 'utf8').toString('base64');
```

Order is: `base64(urlencode(html))` — NOT `urlencode(base64(html))`.

### Step 4: Compose Page Content

```
[vc_row][vc_column]
  [vc_raw_html]{base64 encoded payload}[/vc_raw_html]
[/vc_column][/vc_row]

[vc_row][vc_column]
  [vc_column_text]{gravity form section with shortcode}[/vc_column_text]
[/vc_column][/vc_row]
```

The form MUST be in `[vc_column_text]`, not `[vc_raw_html]`, because shortcodes don't execute inside raw HTML blocks.

### Step 5: PATCH Page

```
POST /wp-json/wp/v2/pages/{pageId}
Content-Type: application/json
Authorization: Basic {auth}

{ "template": "", "content": "{composed content}" }
```

## Debugging Deploy Issues

| Symptom | Cause | Fix |
|---------|-------|-----|
| 401 Unauthorized | Bad credentials | Check `.env.local` — use app password, not login password |
| 403 Forbidden | Insufficient permissions | User needs editor/admin role |
| 404 on page | Wrong pageId | Check `landing.config.mjs` |
| CSS upload fails | WP blocks CSS MIME type | Check WP security plugins, whitelist `text/css` |
| Content is garbled | Wrong encoding order | Must be `base64(urlencode())` |
| Inline styles 403 | Cloudflare WAF | Move all CSS to uploaded stylesheet |
| Form not rendering | Shortcode in raw HTML block | Deploy script handles this — check page content in WP editor |
| Changes not visible | Cache | Clear browser cache, WP cache, CDN cache |

## Config

All deploy-relevant values come from `landing.config.mjs`:

```js
{
  name: "project-name",     // → CSS filename, media slug, scope class
  pageId: 4283,              // → WP page to PATCH
  formId: 27,                // → Gravity Form ID (0 = no form)
  formFieldValues: "",       // → Optional field_values param
  baseUrl: "https://..."     // → Absolute URL base for assets
}
```

## Safety

- **Always dry-run first**: `node scripts/wp-deploy.mjs` (no `--commit`)
- **The script only touches one page** — it PATCHes the page specified by `pageId`
- **CSS uploads are namespaced** — searches by the project slug, won't delete other media
- **Original next.config.ts is always restored** — even if the export fails
