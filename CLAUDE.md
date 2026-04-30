@AGENTS.md

# WP Landing Page — Project Context

## Quick Start

If this is a freshly cloned template, run `/setup` to configure for your client.

## Overview

This repo builds a landing page as a Next.js app, then exports it as static
HTML/CSS/JS for embedding into a WordPress site running WPBakery page builder.

```
Figma Design → Next.js + Tailwind (dev) → Static HTML/CSS/JS → WordPress page via REST API
```

The page lives inside the client's existing WordPress site with their theme's
header, footer, and navigation wrapping it.

## Slash Commands

| Command    | When to use                              |
|------------|------------------------------------------|
| `/setup`   | First time — configure for a new client  |
| `/build`   | Build sections from Figma design         |
| `/preview` | Export and preview locally               |
| `/deploy`  | Deploy to WordPress                      |
| `/qa`      | Compare live page vs Figma design        |
| `/fix`     | Debug WordPress integration issues       |

## Configuration

All project-specific values live in `landing.config.mjs`:

| Field            | Purpose                                               |
|------------------|-------------------------------------------------------|
| `name`           | Project slug — CSS filenames, scope class, media slug |
| `pageId`         | WordPress page ID (find in WP admin URL: post=XXXX)   |
| `formId`         | Gravity Forms ID (0 = no form)                        |
| `formFieldValues`| Optional Gravity Forms field_values param             |
| `baseUrl`        | Where static assets are hosted (Vercel, Netlify, etc.)|

The scripts (`wp-export.mjs`, `wp-deploy.mjs`) read from this config
automatically — no need to edit hardcoded values in scripts.

## WordPress REST API

Auth uses Basic Auth with an Application Password (not the WP login password).
Credentials live in `.env.local` (gitignored).

```
Authorization: Basic base64("${WP_USER}:${WP_APP_PASSWORD}")
```

### Endpoints

| Action       | Method | URL                                    |
|--------------|--------|----------------------------------------|
| Update page  | POST   | `/wp-json/wp/v2/pages/<pageId>`        |
| Upload CSS   | POST   | `/wp-json/wp/v2/media`                 |
| Search media | GET    | `/wp-json/wp/v2/media?search=<name>`   |
| Delete media | DELETE | `/wp-json/wp/v2/media/{id}?force=true` |

## Deploy Workflow

```bash
# 1. Export HTML/CSS/JS from Next.js build
npm run wp-export

# 2. Deploy to WordPress (dry-run first, then commit)
node scripts/wp-deploy.mjs            # dry-run — shows plan
node scripts/wp-deploy.mjs --commit   # uploads CSS + PATCHes page
```

The deploy script:
1. Reads exported HTML, CSS, JS from `wp-export/`
2. Uploads CSS to WP Media Library (deletes previous upload first)
3. Builds payload: `<link>` to uploaded CSS + body HTML + inlined `<script>`
4. Base64-encodes payload into WPBakery `[vc_raw_html]` shortcode
5. Adds Gravity Form shortcode in a separate `[vc_column_text]` block
6. PATCHes the target page with the composed content

## Key Constraints

- **WP Engine blocks .js uploads** via REST API — JS must be inlined in a
  `<script>` tag inside the `[vc_raw_html]` block.
- **Shortcodes don't execute inside `[vc_raw_html]`** — the Gravity Form
  shortcode goes in a separate `[vc_column_text]` block, handled by the
  deploy script automatically.
- **CSS @layer is stripped** during export — Tailwind's `@layer` wrappers
  would lose to unlayered WP theme CSS, so they're removed.
- **WPBakery encoding** = `base64(urlencode(html))`, NOT the reverse.
- **Theme font inheritance** — the WP theme provides heading fonts. Our
  scope class overrides (`.{name}-js`) ensure our type scale wins.
- **CSS version busting** — the deploy script auto-generates a `?v=`
  timestamp on the CSS `<link>` tag.
- **EXPORT_MODE=1** env var drops SiteHeader/SiteFooter and stubs
  ContactForm during the export build.

## File Reference

| Path                       | Purpose                                          |
|----------------------------|--------------------------------------------------|
| `landing.config.mjs`       | Single config file for all project-specific values|
| `scripts/wp-export.mjs`    | Next.js static export → 3 WP-ready files         |
| `scripts/wp-deploy.mjs`    | Upload CSS + PATCH page via WP REST API          |
| `app/page.tsx`             | Main page (respects EXPORT_MODE env var)         |
| `app/globals.css`          | Design tokens, Tailwind config, WP overrides     |
| `components/ClientEffects.tsx` | React version of scroll/video effects        |
| `components/sections/`     | Section components (created by /build)           |
| `wp-export/enqueue.php`    | Optional mu-plugin fallback for CSS/JS loading   |
| `.env.local`               | WP credentials (gitignored, never commit)        |
| `.claude/commands/`        | Slash command prompts for guided workflow         |

## mu-plugin (alternative CSS loading)

`wp-export/enqueue.php` is an alternative to the deploy script's `<link>` tag
approach. Drop it into `/wp-content/mu-plugins/` and it conditionally enqueues
CSS/JS on the target page via `wp_enqueue_scripts`. **Do not use both** the
mu-plugin and the deploy script's `<link>` tag, or CSS will load twice.

The deploy script's approach is preferred because it's fully automated.
