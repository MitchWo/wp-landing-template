# Landing Page Build & Deploy Process

How to build a high-quality landing page in Next.js and ship it into a WordPress site — using Claude Code as your AI design and development partner throughout.

---

## How It Works (The Big Picture)

```
Figma Design
    ↓
Next.js + Tailwind (local dev, with Claude Code building the code)
    ↓
Static HTML / CSS / JS (automated export)
    ↓
WordPress page via REST API (one-command deploy)
```

You build the page locally as a modern Next.js app. When you're happy with it, a script exports it as plain HTML/CSS/JS and pushes it into a WordPress page — no manual copy-paste, no WP editor fiddling. The page lives inside the client's existing WordPress site with their theme's header, footer, and navigation wrapping it.

**What the client gets:** a pixel-perfect landing page embedded in their WP site, with working nav links, Gravity Forms contact form, scroll animations, and full theme integration.

**Why not just build it in WordPress?** Modern dev tooling (component architecture, hot reload, TypeScript, Tailwind, git version control) makes the build faster and higher quality. Automated deploys mean changes go live in seconds. And Claude can work with React/Tailwind far more effectively than with WPBakery's visual editor.

---

## The Workflow (Slash Commands)

Each step has a guided slash command — just type the command in Claude Code and follow the prompts.

| Step | Command    | What happens                                      |
|------|------------|---------------------------------------------------|
| 1    | `/setup`   | Configure the project for your client (name, WP credentials, page ID) |
| 2    | `/build`   | Paste Figma URL/screenshots → Claude builds all sections |
| 3    | `/preview` | Export and preview the WordPress version locally  |
| 4    | `/deploy`  | Deploy to WordPress (dry-run first, then live)    |
| 5    | `/qa`      | Screenshot comparison loop against Figma          |
| 6    | `/fix`     | Debug any WordPress-specific issues               |

You can run these commands in any order, skip steps, or repeat them. The typical flow is setup → build → preview → deploy → qa loop.

---

## Before You Start

**On your machine:**
- Node.js 18+ and npm
- Git
- Claude Code CLI
- Chrome (for taking screenshots during QA)

**Claude Code setup (recommended MCP servers):**
- **Figma MCP** — so Claude can read your Figma designs directly
- **Chrome DevTools MCP** — so Claude can take screenshots and inspect the live page
- **GitHub MCP** — for repository management

**On the WordPress site:**
- REST API enabled (it's on by default)
- WPBakery Page Builder active
- An editor/admin user with an Application Password (WP admin → Users → your profile → Application Passwords)
- Gravity Forms plugin (if the page has a contact form)

**From the client:**
- Figma design file for the landing page

---

## Quick Start

```bash
# 1. Create from template
# Click "Use this template" on GitHub, then clone your new repo

# 2. Install
cd your-landing-page
npm install

# 3. Configure
# In Claude Code, run:
/setup
```

The `/setup` command walks you through everything: client name, WP credentials, page ID, form ID. Then you're ready to build.

---

## Things That Will Bite You (Gotchas)

These are the issues we've hit and solved. If something breaks, run `/fix` — or paste a screenshot/error into Claude Code.

**JS uploads are blocked** — WP Engine doesn't allow `.js` file uploads via the REST API. That's why JS is inlined in a `<script>` tag. The deploy script handles this automatically.

**CSS layers get stripped** — Tailwind wraps its CSS in `@layer` blocks, but layered CSS loses to the WP theme's unlayered CSS. The export script strips the `@layer` wrappers so our styles win.

**Shortcodes don't work in raw HTML** — WPBakery's `[vc_raw_html]` block doesn't execute shortcodes. Gravity Forms and any other shortcodes must go in a `[vc_column_text]` block instead. The deploy script handles this automatically.

**WPBakery encoding is unintuitive** — The encoding order is `base64(urlencode(html))`, NOT `urlencode(base64(html))`.

**Theme fonts override yours** — The WP theme sets its own fonts on headings and body text. The scope class overrides (`.{name}-js`) in `globals.css` fix this. If fonts look wrong, run `/fix`.

**Changes not showing up?** — The CSS `<link>` gets a `?v=timestamp` cache buster, but you might also need to clear WP object cache or CDN/Cloudflare cache.

**Cloudflare blocks `<style>` tags** — If the WP site uses Cloudflare, inline `<style>` tags in page content can trigger 403 errors. All CSS should be in the uploaded stylesheet, not inline.

---

## File Reference

| File | What it is |
|------|------------|
| `landing.config.mjs` | Project configuration (name, WP page ID, form ID, base URL) |
| `app/page.tsx` | Main page — composes all sections |
| `app/globals.css` | Design tokens, Tailwind config, WP font overrides |
| `components/sections/*.tsx` | One component per page section |
| `components/ClientEffects.tsx` | Scroll reveal + video click-to-play effects |
| `scripts/wp-export.mjs` | Export script (Next.js build → WP-ready files) |
| `scripts/wp-deploy.mjs` | Deploy script (upload CSS + PATCH page via REST API) |
| `wp-export/preview.html` | Standalone preview of the exported page |
| `wp-export/enqueue.php` | Optional mu-plugin fallback for CSS/JS loading |
| `.env.local` | WP credentials (never commit this) |

---

## Terminal Commands

| Command | What it does |
|---------|--------------|
| `npm run dev` | Local preview at localhost:3000 |
| `npm run wp-export` | Build and export WP-ready files |
| `npm run wp-deploy` | Dry-run (shows plan, changes nothing) |
| `npm run wp-deploy:commit` | Deploy to WordPress for real |
