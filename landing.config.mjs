/** @type {import('./scripts/types').LandingConfig} */
export default {
  // Project name — used for CSS filenames, WP media slug, and JS scope class.
  // Example: "acme-landing" → acme-landing.css, .acme-landing-js scope class
  name: "my-landing",

  // WordPress page ID. Find it in WP admin URL when editing: post=XXXX
  pageId: 0,

  // Gravity Forms ID. Set to 0 if no contact form.
  formId: 0,

  // Optional: Gravity Forms field_values param (e.g., "topic=Mortgages")
  formFieldValues: "",

  // Base URL where static assets are hosted (Vercel, Netlify, etc.)
  // Used to rewrite relative asset URLs to absolute in the exported CSS/HTML.
  baseUrl: "https://my-app.vercel.app",
};
