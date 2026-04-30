#!/usr/bin/env node
/**
 * wp-export.mjs — 3-file output
 *
 * Builds three artefacts for embedding a landing page into WordPress
 * (WPBakery page builder):
 *
 *   wp-export/<name>.html  — body-only HTML for [vc_raw_html] block
 *   wp-export/<name>.css   — consolidated CSS with absolute asset URLs
 *   wp-export/<name>.js    — vanilla IIFE (reveal-on-scroll, video click-to-play)
 *
 * Reads project config from landing.config.mjs.
 *
 * Usage:
 *   node scripts/wp-export.mjs
 *   node scripts/wp-export.mjs --base-url=https://custom-domain.com
 */

import { execSync } from "node:child_process";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  readdirSync,
  rmSync,
} from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const OUT_DIR = join(ROOT, "out");
const WP_EXPORT_DIR = join(ROOT, "wp-export");
const NEXT_CONFIG_PATH = join(ROOT, "next.config.ts");

// Load project config
const config = (await import(join(ROOT, "landing.config.mjs"))).default;
const { name, formId, formFieldValues } = config;

const CSS_FILENAME = `${name}.css`;
const JS_FILENAME = `${name}.js`;
const HTML_FILENAME = `${name}.html`;
const SCOPE_CLASS = `${name}-js`;

// Parse --base-url flag (falls back to config)
const BASE_URL = (() => {
  const flag = process.argv.find((a) => a.startsWith("--base-url="));
  if (flag) return flag.split("=").slice(1).join("=").replace(/\/$/, "");
  return config.baseUrl.replace(/\/$/, "");
})();

console.log(`\nWordPress 3-file export`);
console.log(`  Project:    ${name}`);
console.log(`  Base URL:   ${BASE_URL}`);
console.log(`  EXPORT_MODE=1 (drops SiteHeader/SiteFooter, stubs ContactForm)\n`);

// ---------------------------------------------------------------------------
// 1. Temporarily patch next.config.ts to add output: 'export'
// ---------------------------------------------------------------------------
const originalConfig = readFileSync(NEXT_CONFIG_PATH, "utf-8");
const hasOutputExport = /output\s*:\s*['"]export['"]/.test(originalConfig);

if (!hasOutputExport) {
  const patched = originalConfig.replace(
    /const nextConfig:\s*NextConfig\s*=\s*\{/,
    `const nextConfig: NextConfig = {\n  output: "export",\n  images: { unoptimized: true },`
  );
  writeFileSync(NEXT_CONFIG_PATH, patched, "utf-8");
  console.log("  Patched next.config.ts with output: 'export'");
}

try {
  // ---------------------------------------------------------------------------
  // 2. Run next build with EXPORT_MODE=1
  // ---------------------------------------------------------------------------
  console.log("  Running next build...\n");
  execSync("npx next build", {
    cwd: ROOT,
    stdio: "inherit",
    env: { ...process.env, NODE_ENV: "production", EXPORT_MODE: "1" },
  });
  console.log("\n  Build complete.");

  // ---------------------------------------------------------------------------
  // 3. Read index.html from static export
  // ---------------------------------------------------------------------------
  const indexPath = join(OUT_DIR, "index.html");
  if (!existsSync(indexPath)) {
    throw new Error(
      `Expected ${indexPath} but it does not exist. Did the build fail?`
    );
  }
  let html = readFileSync(indexPath, "utf-8");

  // ---------------------------------------------------------------------------
  // 4. Collect and inline all CSS
  // ---------------------------------------------------------------------------
  const cssLinkRegex =
    /<link\s+[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*\/?>/gi;
  const cssLinks = [];
  let match;
  while ((match = cssLinkRegex.exec(html)) !== null) {
    cssLinks.push({ fullMatch: match[0], href: match[1] });
  }

  let allCss = "";
  for (const { fullMatch, href } of cssLinks) {
    const cssPath = join(OUT_DIR, href.startsWith("/") ? href.slice(1) : href);
    if (existsSync(cssPath)) {
      let css = readFileSync(cssPath, "utf-8");

      // Resolve relative URLs inside the CSS
      const cssDir = href.startsWith("/") ? href.slice(1) : href;
      const cssDirParts = cssDir.split("/").slice(0, -1);
      css = css.replace(
        /url\(\s*['"]?(\.\.?\/[^'")]+)['"]?\s*\)/g,
        (_m, relPath) => {
          const parts = [...cssDirParts];
          for (const seg of relPath.split("/")) {
            if (seg === "..") parts.pop();
            else if (seg !== ".") parts.push(seg);
          }
          return `url(${BASE_URL}/${parts.join("/")})`;
        }
      );

      allCss += css + "\n";
    } else {
      console.warn(`  ⚠ CSS file not found: ${cssPath}`);
    }
    html = html.replace(fullMatch, "");
  }

  // Grab any inline <style> tags and remove them from HTML
  const inlineStyleRegex = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  while ((match = inlineStyleRegex.exec(html)) !== null) {
    allCss += match[1] + "\n";
  }
  html = html.replace(inlineStyleRegex, "");

  // ---------------------------------------------------------------------------
  // 5. CSS transforms: strip @layer, strip preflight heading resets, rewrite URLs
  // ---------------------------------------------------------------------------
  allCss = stripCssLayers(allCss);
  allCss = stripPreflightHeadingResets(allCss);
  allCss = allCss.replace(
    /url\(\s*['"]?\/?(_next\/[^'")]+)['"]?\s*\)/g,
    `url(${BASE_URL}/$1)`
  );
  allCss = rewriteFontUrls(allCss, OUT_DIR, BASE_URL);

  // ---------------------------------------------------------------------------
  // 6. Rewrite asset URLs in HTML to absolute
  // ---------------------------------------------------------------------------
  html = html.replace(
    /(src|href)=["']\/(?!\/)(figma\/[^"']+)["']/g,
    `$1="${BASE_URL}/$2"`
  );
  html = html.replace(
    /(src|href)=["']\/(_next\/[^"']+)["']/g,
    `$1="${BASE_URL}/$2"`
  );
  html = html.replace(
    /(src|href)=["']\/(?!\/|http|mailto|#)([^"']+)["']/g,
    `$1="${BASE_URL}/$2"`
  );

  // ---------------------------------------------------------------------------
  // 7. Extract <main> inner content
  // ---------------------------------------------------------------------------
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  if (!mainMatch) {
    throw new Error(
      "Could not find <main> element in export HTML. Did the EXPORT_MODE build render page.tsx correctly?"
    );
  }
  let bodyContent = mainMatch[1];

  // Strip Next.js runtime scripts
  bodyContent = bodyContent
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<script[^>]*\/>/gi, "")
    .trim();

  // ---------------------------------------------------------------------------
  // 8. Swap ContactForm placeholder into Gravity Forms handoff instructions
  // ---------------------------------------------------------------------------
  if (formId > 0) {
    bodyContent = replaceGformPlaceholder(bodyContent, formId, formFieldValues);
  }

  // ---------------------------------------------------------------------------
  // 9. Write the 3 output files
  // ---------------------------------------------------------------------------
  mkdirSync(WP_EXPORT_DIR, { recursive: true });
  cleanStaleArtefacts(WP_EXPORT_DIR);

  const htmlOut = `<!-- ${name} — WordPress payload
     Generated: ${new Date().toISOString()}
     Base URL:  ${BASE_URL}
     Paste into a [vc_raw_html base64-encoded] block. -->
${bodyContent}
`;
  writeFileSync(join(WP_EXPORT_DIR, HTML_FILENAME), htmlOut, "utf-8");

  const cssOut = `/* ${name} — consolidated stylesheet
   Generated: ${new Date().toISOString()}
   Base URL:  ${BASE_URL} */
${allCss}`;
  writeFileSync(join(WP_EXPORT_DIR, CSS_FILENAME), cssOut, "utf-8");

  writeFileSync(join(WP_EXPORT_DIR, JS_FILENAME), buildRuntimeJs(SCOPE_CLASS), "utf-8");

  // Standalone preview
  const previewHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${name} — Preview (WP export)</title>
  <link rel="stylesheet" href="./${CSS_FILENAME}">
</head>
<body style="margin:0;padding:0;">
${bodyContent}
<script src="./${JS_FILENAME}"></script>
</body>
</html>
`;
  writeFileSync(join(WP_EXPORT_DIR, "preview.html"), previewHtml, "utf-8");

  // ---------------------------------------------------------------------------
  // 10. Print summary
  // ---------------------------------------------------------------------------
  const sizes = {
    html: Buffer.byteLength(htmlOut, "utf-8"),
    css: Buffer.byteLength(cssOut, "utf-8"),
    js: Buffer.byteLength(readFileSync(join(WP_EXPORT_DIR, JS_FILENAME))),
  };
  const fmt = (b) => `${(b / 1024).toFixed(1)} KB`;
  console.log(`\nExport complete.`);
  console.log(`  wp-export/${HTML_FILENAME}  ${fmt(sizes.html)}`);
  console.log(`  wp-export/${CSS_FILENAME}   ${fmt(sizes.css)}`);
  console.log(`  wp-export/${JS_FILENAME}    ${fmt(sizes.js)}`);
  console.log(`  wp-export/preview.html      (standalone preview)\n`);

} finally {
  if (!hasOutputExport) {
    writeFileSync(NEXT_CONFIG_PATH, originalConfig, "utf-8");
    console.log("  Restored original next.config.ts");
  }
}

// ===========================================================================
// Helpers
// ===========================================================================

/** Strip @layer wrappers from CSS while preserving the rules inside. */
function stripCssLayers(css) {
  let result = "";
  let i = 0;
  while (i < css.length) {
    const layerIdx = css.indexOf("@layer", i);
    if (layerIdx === -1) {
      result += css.slice(i);
      break;
    }
    result += css.slice(i, layerIdx);
    let j = layerIdx + 6;
    while (j < css.length && /\s/.test(css[j])) j++;
    while (j < css.length && /[\w.,\s-]/.test(css[j])) j++;
    if (j >= css.length) break;
    if (css[j] === ";") {
      i = j + 1;
    } else if (css[j] === "{") {
      const innerStart = j + 1;
      let depth = 1;
      let k = innerStart;
      while (k < css.length && depth > 0) {
        if (css[k] === "{") depth++;
        else if (css[k] === "}") depth--;
        if (depth > 0) k++;
      }
      result += css.slice(innerStart, k);
      i = k + 1;
    } else {
      result += css.slice(layerIdx, j);
      i = j;
    }
  }
  return result;
}

/** Remove Tailwind preflight heading resets that conflict with WP theme typography. */
function stripPreflightHeadingResets(css) {
  css = css.replace(
    /\bh1\s*,\s*h2\s*,\s*h3\s*,\s*h4\s*,\s*h5\s*,\s*h6\s*\{[^}]*font-size\s*:\s*inherit[^}]*\}/gi,
    ""
  );
  css = css.replace(
    /\bh1\s*,\s*h2\s*,\s*h3\s*,\s*h4\s*,\s*h5\s*,\s*h6\s*\{\s*font-weight\s*:\s*inherit\s*;?\s*\}/gi,
    ""
  );
  return css;
}

/** Rewrite next/font URLs to absolute. */
function rewriteFontUrls(css, _outDir, baseUrl) {
  return css.replace(
    /url\(\s*['"]?(\/?_next\/static\/media\/[^'")]+)['"]?\s*\)/g,
    (_m, path) => {
      const cleanPath = path.startsWith("/") ? path.slice(1) : path;
      return `url(${baseUrl}/${cleanPath})`;
    }
  );
}

/** Replace the ContactForm placeholder with Gravity Forms handoff comment. */
function replaceGformPlaceholder(body, fId, fieldValues) {
  const fvAttr = fieldValues ? ` field_values="${fieldValues}"` : "";
  return body.replace(
    /<section\b[^>]*\bdata-gform-placeholder\b[^>]*>[\s\S]*?<\/section>/i,
    `
<!-- =====================================================================
     GRAVITY FORM — manual WP step
     =====================================================================
     In the WordPress editor, split this contact-form section OUT of the
     surrounding [vc_raw_html base64=...] block and replace this entire
     comment with the shortcode below (shortcodes do NOT execute inside
     [vc_raw_html]). Put the shortcode in a plain Text / [vc_column_text]
     block instead.

         [gravityform id="${fId}" title="false" description="false" ajax="true"${fvAttr}]
===================================================================== -->
<section id="contact" class="gform-slot" aria-hidden="true"></section>`
  );
}

/** Vanilla JS runtime that mirrors components/ClientEffects.tsx. */
function buildRuntimeJs(scopeClass) {
  return `/* Landing page runtime JS — scroll reveal + video click-to-play.
   Mirrors components/ClientEffects.tsx for WordPress where React
   does not hydrate. */
(function(){
  // Progressive enhancement — only now do reveal targets hide themselves.
  document.documentElement.classList.add('${scopeClass}');

  // Safety net: if IntersectionObserver never fires, reveal after 4s.
  setTimeout(function(){
    document.querySelectorAll('[data-reveal], [data-squiggle]').forEach(function(el){
      el.classList.add('is-revealed');
    });
  }, 4000);

  // Reveal on scroll ---------------------------------------------------------
  var targets = document.querySelectorAll('[data-reveal], [data-squiggle]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) {
          e.target.classList.add('is-revealed');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    targets.forEach(function(el){ io.observe(el); });
  } else {
    targets.forEach(function(el){ el.classList.add('is-revealed'); });
  }

  // Hero video click-to-play -------------------------------------------------
  document.querySelectorAll('[data-video-player]').forEach(function(container){
    var btn = container.querySelector('[data-play-btn]');
    if(!btn) return;
    btn.addEventListener('click', function(){
      var video = container.querySelector('video');
      if(!video) return;
      video.controls = true;
      video.classList.remove('hidden');
      video.style.display = '';
      video.play();
      container.querySelectorAll('[data-poster]').forEach(function(el){ el.style.display='none'; });
      btn.style.display = 'none';
    });
  });
})();
`;
}

/** Delete stale artefacts from earlier export runs. */
function cleanStaleArtefacts(dir) {
  const stale = [
    "index.html",
    ...readdirSync(dir).filter((f) =>
      /^(chunk|b64)-\d+\.txt$/.test(f)
    ),
  ];
  for (const f of stale) {
    const p = join(dir, f);
    if (existsSync(p)) rmSync(p, { force: true });
  }
}
