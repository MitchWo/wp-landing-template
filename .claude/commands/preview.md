# Export and preview for WordPress

You are exporting the landing page for WordPress embedding and helping the user preview it.

## Step 1: Run the export

Run `npm run wp-export` and report the results.

If the export fails:
- Read the error output carefully
- Common issues:
  - Missing dependencies → run `npm install`
  - Build errors in components → fix the TypeScript/JSX errors
  - No `<main>` element found → check that page.tsx renders a `<main>` tag
- Fix the issue and re-run

## Step 2: Report file sizes

After a successful export, report:
- HTML file size
- CSS file size
- JS file size
- Note any unusually large files (CSS > 100KB, JS > 5KB suggest issues)

## Step 3: Preview

Tell the user to open the preview file:

"Export complete! Open `wp-export/preview.html` in your browser to preview the WordPress version. This shows your page without the WP theme wrapper — it's a quick sanity check before deploying."

If Chrome DevTools MCP is connected, you can open it directly and take a screenshot for the user.

## Step 4: Check for issues

Ask: "Does the preview look right? If anything's off, paste a screenshot and I'll fix it."

Common preview issues:
- **Missing images** → check that image URLs in the HTML point to the correct baseUrl
- **Broken styles** → the CSS layer stripping may have affected specificity
- **Missing animations** → check that `data-reveal` attributes are on the right elements
- **Wrong fonts** → the preview won't have the WP theme's fonts, so heading fonts may look different (this is expected — they'll be correct on the live WP page)

## Next steps

When the user is happy with the preview:
"Looks good! Run `/deploy` to push it to WordPress."
