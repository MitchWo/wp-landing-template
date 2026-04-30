# First-time project setup

You are configuring this template for a new client's landing page. Walk the user through each step interactively.

## Step 1: Gather project details

Ask the user these questions one at a time using AskUserQuestion:

1. **Client name** — "What's the client or project name?" (e.g., "Acme Corp")
   - Derive a slug from this (e.g., `acme-landing`)
2. **WordPress site URL** — "What's the WordPress site URL?" (e.g., `https://acmecorp.co.nz`)
3. **WP Application Password** — "Do you have a WordPress Application Password?"
   - If no: explain how to create one (WP Admin → Users → your profile → Application Passwords → enter a name → Add New → copy the password)
   - If yes: ask for the WP username and application password
4. **WP page ID** — "What's the WordPress page ID for this landing page?"
   - Explain: "Create a blank page in WP admin, then look at the URL — it will say `post=XXXX`. That number is the page ID."
   - If they don't have one yet: set pageId to 0 and tell them to update it later via `/setup` or by editing `landing.config.mjs`
5. **Gravity Form ID** — "Does this page have a contact form? If so, what's the Gravity Form ID?"
   - Explain: "In WP admin → Forms, hover over the form name to see the ID"
   - If no form: set formId to 0
   - If they have field_values to pass, ask for those too

## Step 2: Apply configuration

Using the answers above:

1. **Update `landing.config.mjs`** with the project name (slug), pageId, formId, formFieldValues, and baseUrl (use Vercel convention: `https://<slug>.vercel.app` or ask user if they have a different hosting URL)

2. **Create `.env.local`** from `.env.example` with the WP credentials:
   ```
   WP_SITE_URL="<their URL>"
   WP_USER="<their username>"
   WP_APP_PASSWORD="<their app password>"
   ```

3. **Update `app/layout.tsx`** metadata title and description for the client

4. **Rename the scope class** everywhere:
   - In `app/globals.css`: replace all `.my-landing-js` with `.<slug>-js`
   - In `components/ClientEffects.tsx`: update the fallback scope class string
   - The scripts read from config automatically, so they don't need manual updates

5. **Update `wp-export/enqueue.php`** constants with the new name and page ID

## Step 3: Verify

1. Run `npm install` if not already done
2. Run `npm run dev`
3. Tell the user: "Your project is configured! Open http://localhost:3000 to see the skeleton page. Next step: run `/build` to start building from your Figma design."

## Important notes

- NEVER commit `.env.local` to git — it contains credentials
- If the user doesn't have all the info yet (e.g., no page ID), configure what you can and tell them which values to fill in later
- The scope class convention is `<name>-js` where `<name>` matches `landing.config.mjs` name field
