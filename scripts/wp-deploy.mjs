/**
 * wp-deploy.mjs — one-shot WP staging deploy
 *
 * Reads project config from landing.config.mjs.
 * Reads export files from wp-export/.
 *
 * Writes:
 *   1. POST /wp-json/wp/v2/media  → uploads CSS to Media Library
 *   2. POST /wp-json/wp/v2/pages/<pageId> → patches page content
 *
 * CSS is uploaded to the Media Library and linked via <link> tag.
 * JS is inlined inside a <script> tag because WP Engine blocks .js uploads.
 *
 * Run:  node scripts/wp-deploy.mjs                (dry-run)
 *       node scripts/wp-deploy.mjs --commit       (upload + PATCH)
 */

import fs from 'node:fs/promises'
import path from 'node:path'

const commit = process.argv.includes('--commit')
const root = process.cwd()
const envPath = path.join(root, '.env.local')

// --- config ---
const config = (await import(path.join(root, 'landing.config.mjs'))).default
const { name, pageId, formId, formFieldValues } = config

if (!pageId) {
  throw new Error('landing.config.mjs: pageId is 0 — set it to your WordPress page ID')
}

const CSS_FILENAME = `${name}.css`
const JS_FILENAME = `${name}.js`
const HTML_FILENAME = `${name}.html`
const CSS_SLUG = `${name}-css`

// Auto-generate version from ISO timestamp for cache-busting
const CSS_VERSION = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)

// --- env ---
const env = Object.fromEntries(
  (await fs.readFile(envPath, 'utf8'))
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => {
      const m = l.match(/^([A-Z_]+)\s*=\s*"?([^"]*)"?$/)
      return m ? [m[1], m[2]] : ['', '']
    })
    .filter(([k]) => k),
)
const { WP_SITE_URL, WP_USER, WP_APP_PASSWORD } = env
if (!WP_SITE_URL || !WP_USER || !WP_APP_PASSWORD) {
  throw new Error('.env.local missing WP_SITE_URL / WP_USER / WP_APP_PASSWORD')
}

const auth = Buffer.from(`${WP_USER}:${WP_APP_PASSWORD}`).toString('base64')

// --- helpers ---

/**
 * Upload CSS to WP Media Library, replacing any previous upload.
 * Returns the source_url of the uploaded file.
 */
async function uploadCss(cssBuffer) {
  const apiBase = `${WP_SITE_URL}/wp-json/wp/v2`
  const headers = { Authorization: `Basic ${auth}` }

  // 1. Search for existing CSS media by slug
  const searchRes = await fetch(
    `${apiBase}/media?search=${encodeURIComponent(name)}&per_page=100`,
    { headers },
  )
  if (!searchRes.ok) {
    throw new Error(`Media search failed: HTTP ${searchRes.status}`)
  }
  const existing = await searchRes.json()

  // 2. Delete previous uploads matching our filename
  const toDelete = existing.filter(
    (m) => m.slug === CSS_SLUG || m.source_url?.endsWith(`/${CSS_FILENAME}`),
  )
  for (const media of toDelete) {
    console.log(`  Deleting old CSS media id=${media.id} (${media.source_url})`)
    const delRes = await fetch(`${apiBase}/media/${media.id}?force=true`, {
      method: 'DELETE',
      headers,
    })
    if (!delRes.ok) {
      console.warn(`  ⚠ Failed to delete media ${media.id}: HTTP ${delRes.status}`)
    }
  }

  // 3. Upload new CSS file
  const uploadRes = await fetch(`${apiBase}/media`, {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'text/css',
      'Content-Disposition': `attachment; filename="${CSS_FILENAME}"`,
    },
    body: cssBuffer,
  })
  if (!uploadRes.ok) {
    const body = await uploadRes.text()
    throw new Error(`CSS upload failed: HTTP ${uploadRes.status}\n${body.slice(0, 1000)}`)
  }

  const uploaded = await uploadRes.json()
  console.log(`  Uploaded CSS: id=${uploaded.id}, url=${uploaded.source_url}`)
  return uploaded.source_url
}

// --- read export files ---
const htmlRaw = await fs.readFile(path.join(root, 'wp-export', HTML_FILENAME), 'utf8')
const cssBuffer = await fs.readFile(path.join(root, 'wp-export', CSS_FILENAME))
const jsRaw = await fs.readFile(path.join(root, 'wp-export', JS_FILENAME), 'utf8')

// --- dry-run summary ---
console.log('--- deploy summary ---')
console.log(`project:      ${name}`)
console.log(`page id:      ${pageId}`)
console.log(`css file:     wp-export/${CSS_FILENAME} (${cssBuffer.length} bytes)`)
console.log(`css version:  ${CSS_VERSION}`)
console.log(`html bytes:   ${htmlRaw.length}`)
console.log(`js bytes:     ${jsRaw.length} (inlined)`)
if (formId) console.log(`form id:      ${formId}`)
console.log('')

if (!commit) {
  console.log('[dry-run] CSS will be uploaded to Media Library via REST API')
  console.log(`[dry-run] Page ${pageId} will be PATCHed with <link> + HTML + inlined <script>`)
  console.log('[dry-run] Pass --commit to execute')
  process.exit(0)
}

// --- 1. Upload CSS ---
console.log('Step 1: Uploading CSS to Media Library...')
const cssUrl = await uploadCss(cssBuffer)

// --- 2. Build payload ---
console.log('Step 2: Building page payload...')
const linkTag = `<link rel="stylesheet" href="${cssUrl}?v=${CSS_VERSION}" />`
const scriptTag = `<script>${jsRaw}</script>`
const payload = `${linkTag}\n${htmlRaw}\n${scriptTag}`

// WPBakery vc_raw_html format: base64( rawurlencode( html ) )
const urlencoded = encodeURIComponent(payload)
const encoded = Buffer.from(urlencoded, 'utf8').toString('base64')

// Build page content — main payload in vc_raw_html, form (if any) in vc_column_text
let content = `[vc_row full_width="stretch_row_content_no_spaces"][vc_column][vc_raw_html]${encoded}[/vc_raw_html][/vc_column][/vc_row]`

if (formId > 0) {
  const fvAttr = formFieldValues ? ` field_values="${formFieldValues}"` : ""
  const gformSection = `
<section id="contact" style="background-color: var(--color-cream, #f3f2ef); padding-block: clamp(48px, 5.77vw, 100px);">
  <div style="max-width: clamp(320px, 59.02vw, 1022px); margin-inline: auto; padding-inline: clamp(20px, 2.77vw, 48px);">
    <div style="text-align: center;">
      <h2 style="font-weight: 800; color: #0c1d3e; line-height: 1.15; font-size: clamp(28px, 3.47vw, 60.1px); font-family: var(--font-sans, system-ui, sans-serif);">
        Get in touch with us today
      </h2>
      <p style="margin-top: 1.5rem; font-size: clamp(16px, 1.15vw, 20px); color: rgba(12, 29, 62, 0.8);">
        Simply fill out your details below, and we&rsquo;ll be in touch shortly.
      </p>
    </div>
    <div style="margin-top: 2.5rem;">
      [gravityform id="${formId}" title="false" description="false" ajax="true"${fvAttr}]
    </div>
  </div>
</section>`.trim()

  content += `[vc_row full_width="stretch_row_content_no_spaces"][vc_column][vc_column_text]${gformSection}[/vc_column_text][/vc_column][/vc_row]`
}

// --- 3. PATCH page ---
console.log('Step 3: PATCHing page...')
const res = await fetch(`${WP_SITE_URL}/wp-json/wp/v2/pages/${pageId}`, {
  method: 'POST',
  headers: {
    Authorization: `Basic ${auth}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    template: '',
    content,
  }),
})

if (!res.ok) {
  const body = await res.text()
  console.error(`HTTP ${res.status}`)
  console.error(body.slice(0, 2000))
  process.exit(1)
}

const json = await res.json()
console.log('')
console.log('--- deploy complete ---')
console.log(`page id:      ${json.id}`)
console.log(`page link:    ${json.link}`)
console.log(`template:     ${json.template || '(default)'}`)
console.log(`modified:     ${json.modified}`)
console.log(`css url:      ${cssUrl}?v=${CSS_VERSION}`)
console.log(`payload b64:  ${encoded.length} chars`)
