# Building a Landing Page — Step by Step

A complete guide for building and deploying a landing page to a client's WordPress site. No coding experience required — Claude Code does the heavy lifting.

---

## What You're Building

You're going to take a Figma design and turn it into a live page on a WordPress website. The page will look exactly like the Figma design, live inside the client's existing site (with their header, footer, and navigation), and include a working contact form.

The whole process takes 1–3 hours depending on how complex the design is.

---

## What You'll Need Before Starting

### On your computer

1. **Node.js** — the engine that runs the project
   - Go to https://nodejs.org and download the "LTS" version
   - Run the installer, click through the defaults
   - To check it worked: open Terminal (Mac) or Command Prompt (Windows), type `node --version` and press Enter. You should see a version number like `v20.x.x`

2. **Claude Code** — the AI that builds the page for you
   - Go to https://claude.ai/download and install Claude Code
   - Open it and sign in with your Anthropic account
   - Claude Code runs in the terminal — it looks like a text chat where you type messages and Claude responds

3. **A code editor** (optional but helpful for browsing files)
   - VS Code: https://code.visualstudio.com
   - Cursor: https://cursor.com

4. **Chrome browser** — for previewing the page and taking screenshots during QA

### From the client's WordPress site

You need 4 things from the WordPress admin panel. If you don't have admin access, ask the client's developer to provide these.

1. **The site URL** — e.g., `https://clientsite.co.nz`

2. **A WordPress Application Password**
   - This is NOT the regular login password — it's a special API key
   - To create one: log into WP Admin → click "Users" in the sidebar → click on your username → scroll down to "Application Passwords"
   - Type a name (e.g., "Landing Page Deploy") and click "Add New Application Password"
   - Copy the password that appears (it looks like: `xxxx xxxx xxxx xxxx xxxx xxxx`)
   - **Save it somewhere safe** — you won't be able to see it again

3. **A page ID** for the landing page
   - In WP Admin, create a new blank page (Pages → Add New)
   - Give it a title (e.g., "Mortgages Landing Page") and publish it
   - Look at the URL in your browser — it will say something like `post=5120`
   - That number (5120) is the page ID

4. **A Gravity Form ID** (if the page has a contact form)
   - In WP Admin → Forms, hover over the form name
   - The ID number appears in the link (e.g., "Edit | ID: 3")
   - If there's no contact form, you can skip this

### From the client

- **Figma design file** — a URL to the Figma design, or screenshots of each section

---

## Step 1: Create Your Project

### 1.1 — Get the template from GitHub

1. Go to the template repo: https://github.com/MitchWo/wp-landing-template
2. Click the green **"Use this template"** button → **"Create a new repository"**
3. Give your repo a name (e.g., `acme-landing-page`)
4. Click **"Create repository"**
5. On your new repo page, click the green **"Code"** button and copy the HTTPS URL

### 1.2 — Clone and install

Open your terminal (Terminal on Mac, or open Claude Code directly) and type these commands one at a time, pressing Enter after each:

```
git clone https://github.com/your-username/acme-landing-page.git
```

```
cd acme-landing-page
```

```
npm install
```

Wait for npm install to finish (it downloads the project's dependencies — takes about 30 seconds).

### 1.3 — Open Claude Code in your project

If you're not already in Claude Code, open it and navigate to your project:

```
cd ~/projects/acme-landing-page
```

Or if you're using VS Code/Cursor with Claude Code extension, just open the project folder.

You should see Claude Code's prompt, ready for your messages.

---

## Step 2: Configure for Your Client (`/setup`)

Type `/setup` in Claude Code and press Enter.

Claude will ask you a series of questions. Answer each one:

| Question | What to enter | Example |
|----------|---------------|---------|
| Client/project name | A short name for the project | `Acme Corp` |
| WordPress site URL | The client's website address | `https://acmecorp.co.nz` |
| WP username | Your WordPress login username | `admin` |
| WP Application Password | The password you created earlier | `xxxx xxxx xxxx xxxx xxxx xxxx` |
| Page ID | The number from the URL when editing the page | `5120` |
| Gravity Form ID | The form number (or "none" if no form) | `3` |

Claude will automatically:
- Save your WordPress credentials (securely, never committed to git)
- Update the project configuration
- Rename internal references to match your project name
- Start the local preview server

**If you don't have all the information yet** (e.g., the page ID), that's fine. Tell Claude what you don't have — you can fill it in later by editing `landing.config.mjs` or running `/setup` again.

---

## Step 3: Build the Page from Figma (`/build`)

This is where the magic happens. Type `/build` in Claude Code.

### Option A: You have a Figma URL

Paste the Figma file URL directly:

> /build
>
> Here's the Figma design: https://figma.com/design/abc123xyz

If you have the Figma MCP server connected (recommended), Claude will pull the design data directly — colors, fonts, spacing, text content, and images.

### Option B: You have screenshots

Take screenshots of each section of the Figma design and paste them into Claude Code:

> /build
>
> Here are the sections for the landing page: [paste screenshots]

Claude can read images, so it will analyze the visual design and write the code to match.

### What Claude builds

Claude creates:
- **Design tokens** — the colors, fonts, and sizes from the Figma design, saved as CSS variables
- **Section components** — one file per visual section (Hero, Features, Testimonials, etc.)
- **The assembled page** — all sections composed together in order

### Preview as you build

Claude will start the local development server. Open **http://localhost:3000** in Chrome to see the page.

### Iterate until it looks right

This is a conversation. If something doesn't match the Figma design:

1. Take a screenshot of the current page (or the specific section that's off)
2. Take a screenshot of the Figma design (same section)
3. Paste both into Claude Code:

> The hero section heading is too small compared to the Figma design [paste both screenshots]

Claude will fix it. Refresh your browser to see the update. Repeat until you're happy.

**Tips for getting the best results:**
- Work section by section — it's easier than trying to build everything at once
- Be specific: "the heading should be bigger" is less helpful than "the heading should be about twice this size"
- If you have the exact hex color or pixel size from Figma, share it — Claude can use exact values
- Don't worry about the header and footer — the WordPress theme provides those

---

## Step 4: Preview the WordPress Version (`/preview`)

When the page looks good locally, type `/preview` in Claude Code.

This runs the export process, which:
1. Builds the page in "WordPress mode" (strips the header/footer since the WP theme provides those)
2. Consolidates all the CSS into one file
3. Generates a standalone preview HTML file

Claude will report the file sizes and tell you to open the preview:

```
Export complete!
  lighthouse-mortgages.html  3.8 KB
  lighthouse-mortgages.css   15.9 KB
  lighthouse-mortgages.js    1.8 KB
  preview.html               (open this to check)
```

Open `wp-export/preview.html` in Chrome to sanity-check. This shows your page without the WordPress theme wrapper — it's a quick check before deploying.

**Note:** Fonts may look slightly different in the preview vs the final WordPress page. That's normal — the WordPress theme's fonts aren't loaded in the preview. They'll be correct on the live site.

---

## Step 5: Deploy to WordPress (`/deploy`)

Type `/deploy` in Claude Code.

### 5.1 — Dry run (safe preview)

Claude will first do a **dry run** — this shows you what will happen without actually touching the WordPress site:

```
--- deploy summary ---
project:      lighthouse-mortgages
page id:      4283
css file:     16,320 bytes
html bytes:   3,883
js bytes:     1,823 (inlined)
form id:      27

[dry-run] Pass --commit to execute
```

Review this and confirm you want to go live.

### 5.2 — Live deploy

Claude will ask for confirmation, then deploy. What happens behind the scenes:
1. Your CSS file is uploaded to the WordPress Media Library
2. Your HTML and JavaScript are packaged into the page content
3. The WordPress page is updated via the REST API
4. The Gravity Form contact form is added as a separate block

When it's done, Claude will print the live URL:

```
--- deploy complete ---
page link:    https://clientsite.co.nz/mortgages-landing/
```

**Open the link and check it!**

---

## Step 6: QA — Compare Live vs Figma (`/qa`)

Type `/qa` in Claude Code.

This is a screenshot comparison loop. Claude will ask you to:

1. **Screenshot the live WordPress page** (or a specific section)
2. **Screenshot the same section in Figma**
3. **Paste both into Claude Code**

Claude will list every difference it finds and generate fixes:

> "The heading font weight is 700 on the live page but should be 800. The card
> spacing is 24px but should be 32px. The CTA button is #2563eb but should be
> #b82843."

After applying fixes, Claude will re-export and re-deploy automatically. Then you check again.

**Repeat until the live page matches the Figma design.** Each cycle takes about 30 seconds (export + deploy), so you can iterate fast.

### What to check

- **Desktop** (1440px wide) — does it match the Figma design?
- **Mobile** (375px wide) — resize your browser or use Chrome DevTools (F12 → toggle device toolbar)
- **Fonts** — are sizes, weights, and families correct?
- **Colors** — exact match to the Figma palette?
- **Spacing** — gaps between sections, cards, text?
- **Images** — loading correctly, right size?
- **Contact form** — does it appear and look styled?
- **Links** — do navigation links go to the right pages?
- **Scroll animations** — do sections fade in as you scroll down?

---

## Step 7: Fix Issues (`/fix`)

If something looks wrong after deploying, type `/fix` in Claude Code and describe the problem:

> /fix
>
> The headings on the live page are using the wrong font — they're in a serif font instead of sans-serif

Or paste a screenshot of the issue.

### Common issues and what Claude does

| Problem | What Claude fixes |
|---------|-------------------|
| **Wrong fonts** | Updates CSS overrides that force your fonts over the WP theme's defaults |
| **Spacing off** | Adjusts padding/margins to match the Figma design |
| **Images broken** | Fixes the asset URL configuration |
| **Form not showing** | Checks the Gravity Form ID and shortcode configuration |
| **Changes not visible** | Adds cache-busting, tells you how to clear browser/server cache |
| **Layout broken on mobile** | Adds responsive CSS fixes |

After fixing, Claude re-exports and re-deploys automatically.

---

## Making Changes Later

### Updating content or design

1. Open the project in Claude Code
2. Describe what you want to change:

> "Change the hero heading to 'Your Dream Home Starts Here' and make the CTA button say 'Book a Free Chat'"

> "Add a new testimonials section after the features section with these 3 quotes: [paste quotes]"

> "The client changed their brand color from blue to green (#16a34a)"

3. Claude makes the changes
4. Type `/preview` to check locally
5. Type `/deploy` to push to WordPress

### Adding a new section

> "Add a team section with photos and bios. Here are the team members: [paste names, roles, and photos]"

Claude will create the component, add it to the page, and you can preview and deploy.

### Removing a section

> "Remove the testimonials section from the page"

Claude removes it, you deploy.

---

## Troubleshooting

### "npm install" fails

Make sure Node.js is installed. Open a new terminal window and type `node --version`. If you don't see a version number, re-install Node.js from https://nodejs.org.

### "command not found: claude"

Claude Code isn't installed or isn't in your PATH. Re-install from https://claude.ai/download.

### Deploy fails with "401 Unauthorized"

Your WordPress credentials are wrong. Check:
- The site URL is correct (including `https://`)
- The username is your WordPress login username
- The password is an **Application Password**, not your regular login password
- If the app password was revoked, create a new one in WP Admin

### Deploy fails with "403 Forbidden"

Your WordPress user doesn't have permission to edit pages. Ask the site admin to give your user the "Editor" or "Administrator" role.

### Page looks fine locally but broken on WordPress

This is usually a CSS conflict with the WordPress theme. Type `/fix` and describe what's wrong — Claude knows how to diagnose and fix WP theme conflicts.

### Images not loading on the live page

The base URL in `landing.config.mjs` might be wrong. The images are served from your Vercel/Netlify deployment, not from WordPress. Make sure:
1. The project is deployed to Vercel (or wherever you're hosting the Next.js app)
2. The `baseUrl` in `landing.config.mjs` matches the deployment URL

### "I messed something up and want to start over"

Your code is in git, so you can always go back:

> "Undo my last changes and go back to how it was before"

Claude will use git to revert the changes.

---

## If You Have Server Access (Cleaner Alternative)

The default deploy method (`/deploy`) works with **any** WordPress host because it only uses the REST API — no server access needed. But it has to do some gymnastics under the hood (base64-encoding HTML into WPBakery shortcodes, inlining JavaScript, etc.).

If you or the client's developer **do** have FTP, SSH, or WP Engine file manager access, there's a cleaner setup:

### The mu-plugin approach

1. Run `/preview` to export the files as normal
2. Upload `wp-export/<name>.css` and `wp-export/<name>.js` directly to the server (e.g., via FTP to `/wp-content/uploads/landing/`)
3. Drop `wp-export/enqueue.php` into `/wp-content/mu-plugins/` (create the folder if it doesn't exist)
4. Edit the constants at the top of `enqueue.php` to point to your uploaded files and page ID
5. Paste just the HTML into the WordPress page editor

This avoids the base64 encoding, loads CSS and JS the "proper" WordPress way via `wp_enqueue_scripts`, and means JavaScript isn't inlined in the page content.

**Ask your developer:** "Can you drop a file into `wp-content/mu-plugins/` for me?" If the answer is yes, this approach is worth using. If not, the REST API deploy works perfectly fine — it's just more of a black box.

**Important:** Don't use both methods at the same time, or the CSS will load twice.

---

## Glossary

| Term | What it means |
|------|---------------|
| **Repository (repo)** | A folder of code tracked by git, hosted on GitHub |
| **Template** | A starter repo you can copy to create new projects |
| **Clone** | Downloading a copy of a repo to your computer |
| **npm** | The tool that installs JavaScript libraries the project needs |
| **Next.js** | The framework used to build the page (you don't need to know how it works) |
| **Tailwind** | The CSS system used for styling (Claude handles this) |
| **Export** | Converting the Next.js page into plain HTML/CSS/JS for WordPress |
| **Deploy** | Uploading the exported files to the WordPress site |
| **Scope class** | A CSS trick that prevents the WordPress theme from overriding our styles |
| **Gravity Forms** | The WordPress plugin that handles contact forms |
| **WPBakery** | The WordPress page builder plugin the page is embedded in |
| **MCP server** | A plugin for Claude Code that gives it extra abilities (reading Figma, controlling Chrome, etc.) |
| **Dry run** | A test that shows what would happen without actually doing it |

---

## Quick Reference Card

```
/setup    → Configure project for a new client
/build    → Build page from Figma design
/preview  → Export and check locally
/deploy   → Push to WordPress
/qa       → Screenshot comparison loop
/fix      → Fix WordPress issues
```

**The typical flow:**

```
/setup  →  /build  →  /preview  →  /deploy  →  /qa  →  /fix (if needed)
                ↑                                 |
                └─────── iterate until perfect ───┘
```
