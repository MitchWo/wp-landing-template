<?php
/**
 * Plugin Name: Landing Page — enqueue CSS/JS
 * Description: Conditionally loads landing page CSS and JS on the target page.
 *              Drop this file into wp-content/mu-plugins/ (auto-loads, no
 *              activation needed).
 * Version:     1.0.0
 *
 * Upload flow:
 *   1. Upload the CSS and JS files to the Media Library OR place them
 *      in /wp-content/themes/<theme>/dist/.
 *   2. Update the CSS_URL / JS_URL constants below to match.
 *   3. Place THIS file in /wp-content/mu-plugins/ (create the dir if missing).
 *   4. Visit the target page — the CSS + JS will load automatically.
 *
 * NOTE: The deploy script's approach (upload CSS to Media Library + <link> in
 * payload) is preferred because it's fully automated. This mu-plugin is a
 * fallback for sites where REST API media upload is blocked.
 */

if (!defined('ABSPATH')) {
    exit;
}

// Update these URLs after upload
if (!defined('LANDING_CSS_URL')) {
    define('LANDING_CSS_URL', content_url('uploads/landing/my-landing.css'));
}
if (!defined('LANDING_JS_URL')) {
    define('LANDING_JS_URL', content_url('uploads/landing/my-landing.js'));
}

// Bump the version string whenever you re-upload the built assets
if (!defined('LANDING_VERSION')) {
    define('LANDING_VERSION', '1.0.0');
}

// Page IDs this bundle should load on (comma-separated)
if (!defined('LANDING_PAGE_IDS')) {
    define('LANDING_PAGE_IDS', '0');
}

add_action('wp_enqueue_scripts', function () {
    $page_ids = array_map('intval', array_filter(explode(',', LANDING_PAGE_IDS)));
    if (!is_page($page_ids)) {
        return;
    }

    wp_enqueue_style(
        'landing-page',
        LANDING_CSS_URL,
        array(),
        LANDING_VERSION
    );

    wp_enqueue_script(
        'landing-page',
        LANDING_JS_URL,
        array(),
        LANDING_VERSION,
        true
    );
}, 100);
