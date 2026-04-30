# Deploy to WordPress

You are deploying the landing page to WordPress via the REST API.

## Pre-flight checks

Before deploying, verify:

1. **`.env.local` exists and has real credentials** — read the file and check that WP_SITE_URL, WP_USER, and WP_APP_PASSWORD are not placeholder values. If they're still the `.env.example` defaults, tell the user to fill them in (or run `/setup`).

2. **`landing.config.mjs` has a real pageId** — if pageId is 0, tell the user: "You need to set the WordPress page ID in `landing.config.mjs`. Create a blank page in WP admin, find the ID in the URL (post=XXXX), and update the config."

3. **Export files exist** — check if `wp-export/` has the HTML, CSS, and JS files. If not, run `npm run wp-export` first.

If export files are stale or missing, run the export:
```
npm run wp-export
```

## Step 1: Dry run

Run `node scripts/wp-deploy.mjs` (without `--commit`) and show the user the plan:

- Project name
- Page ID
- CSS file size
- HTML size
- JS size (inlined)
- Form ID (if any)

Ask the user: "This is what will be deployed. Ready to go live? (The page will be updated immediately.)"

## Step 2: Deploy

If the user confirms, run `node scripts/wp-deploy.mjs --commit`.

Report the results:
- Page URL
- CSS URL (with version string)
- Modified timestamp
- Payload size

If the deploy fails:
- **401 Unauthorized** → WP credentials are wrong. Check `.env.local`.
- **403 Forbidden** → the WP user doesn't have permission to edit pages. They may need an admin/editor role.
- **404 Not Found** → the page ID doesn't exist. Check `landing.config.mjs`.
- **CSS upload failed** → WP Engine may be blocking the upload. Check the error message.
- **Connection refused** → the WP site URL may be wrong.

## Step 3: Verify

Tell the user: "Deploy complete! Open <page URL> to check the live page. Run `/qa` to do a systematic comparison against the Figma design."

## Important notes

- Always dry-run first — this shows what will happen without touching WordPress
- The deploy uploads CSS to the Media Library and inlines JS in the page content
- CSS gets a `?v=<timestamp>` cache buster automatically
- If the form section looks wrong, the Gravity Form shortcode may need manual adjustment in the WP editor — the form heading/wrapper is deployed automatically but the actual form rendering depends on Gravity Forms being installed
