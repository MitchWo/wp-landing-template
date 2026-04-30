# WP Landing Template

Build pixel-perfect landing pages in Next.js, deploy them to WordPress with one command.

## Quick Start

```bash
# 1. Click "Use this template" on GitHub → clone your new repo
git clone https://github.com/your-org/your-landing-page.git
cd your-landing-page

# 2. Install dependencies
npm install

# 3. Open in Claude Code and run /setup
```

The `/setup` command walks you through configuring the project for your client: name, WordPress credentials, page ID, and form ID.

## Workflow

| Command    | What it does                                |
|------------|---------------------------------------------|
| `/setup`   | Configure for a new client                  |
| `/build`   | Build sections from Figma design            |
| `/preview` | Export and preview locally                  |
| `/deploy`  | Deploy to WordPress (dry-run, then live)    |
| `/qa`      | Screenshot comparison loop against Figma    |
| `/fix`     | Debug WordPress integration issues          |

## How It Works

Next.js + Tailwind for development → automated static export → WordPress REST API deploy. The page embeds into the client's existing WP site with their theme's header, footer, and nav wrapping it.

See [PROCESS.md](PROCESS.md) for the full guide.

## Requirements

- Node.js 18+
- A WordPress site with WPBakery and REST API enabled
- A WP user with an Application Password
- [Claude Code](https://claude.ai/download) CLI
