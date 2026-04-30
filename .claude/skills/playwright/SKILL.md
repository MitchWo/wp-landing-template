# Playwright Testing

How to write and run Playwright tests for landing pages in this project.

## When This Skill Activates

Use this during the testing phase — after the page is built and before (or after) deploying to WordPress.

## Setup

If Playwright isn't installed yet:

```bash
npm install -D @playwright/test
npx playwright install chromium
```

Add to `package.json` scripts:
```json
"test": "playwright test",
"test:ui": "playwright test --ui"
```

Create `playwright.config.ts`:
```ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://localhost:3000",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npm run dev",
    port: 3000,
    reuseExistingServer: true,
  },
});
```

## What to Test

Landing pages need visual and functional tests, not unit tests.

### 1. Visual regression (screenshots)

```ts
import { test, expect } from "@playwright/test";

test("full page visual", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveScreenshot("full-page.png", {
    fullPage: true,
    maxDiffPixelRatio: 0.01,
  });
});

test("hero section visual", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator("section").first();
  await expect(hero).toHaveScreenshot("hero.png");
});
```

### 2. Responsive layouts

```ts
const viewports = [
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
];

for (const vp of viewports) {
  test(`layout at ${vp.name} (${vp.width}px)`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto("/");
    await expect(page).toHaveScreenshot(`layout-${vp.name}.png`, {
      fullPage: true,
    });
  });
}
```

### 3. Content presence

```ts
test("all sections render", async ({ page }) => {
  await page.goto("/");

  // Check each section exists
  await expect(page.locator("main section")).toHaveCount.greaterThan(3);

  // Check key content
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
});

test("images load without 404", async ({ page }) => {
  const failedRequests: string[] = [];
  page.on("response", (response) => {
    if (response.status() >= 400 && response.url().match(/\.(jpg|png|svg|webp)/)) {
      failedRequests.push(`${response.status()} ${response.url()}`);
    }
  });

  await page.goto("/");
  expect(failedRequests).toEqual([]);
});
```

### 4. Scroll reveal animations

```ts
test("scroll reveal animations fire", async ({ page }) => {
  await page.goto("/");

  // Elements start hidden (after JS adds scope class)
  const revealElements = page.locator("[data-reveal]");
  await expect(revealElements.first()).toBeVisible();

  // Scroll to a below-fold element
  const belowFold = revealElements.last();
  await belowFold.scrollIntoViewIfNeeded();

  // Wait for the reveal animation
  await expect(belowFold).toHaveClass(/is-revealed/, { timeout: 5000 });
});
```

### 5. Accessibility

```ts
test("no accessibility violations", async ({ page }) => {
  await page.goto("/");

  // Check heading hierarchy
  const headings = await page.locator("h1, h2, h3, h4, h5, h6").all();
  let lastLevel = 0;
  for (const heading of headings) {
    const tag = await heading.evaluate((el) => el.tagName);
    const level = parseInt(tag[1]);
    // Heading level should not skip (e.g., h1 → h3)
    expect(level).toBeLessThanOrEqual(lastLevel + 2);
    lastLevel = level;
  }

  // Check images have alt text
  const images = await page.locator("img").all();
  for (const img of images) {
    const alt = await img.getAttribute("alt");
    expect(alt).not.toBeNull();
  }
});
```

### 6. WordPress export preview

```ts
test("wp-export preview renders", async ({ page }) => {
  // Serve the preview file
  await page.goto("file://" + process.cwd() + "/wp-export/preview.html");
  await expect(page.locator("body")).not.toBeEmpty();

  // Check no console errors
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.waitForTimeout(2000);
  expect(errors).toEqual([]);
});
```

## Running Tests

```bash
npx playwright test              # Run all tests
npx playwright test --ui         # Interactive UI mode
npx playwright test --update-snapshots  # Update visual baselines

# Run specific test file
npx playwright test tests/visual.spec.ts
```

## Test File Organization

```
tests/
  visual.spec.ts       # Full-page and section screenshot tests
  responsive.spec.ts   # Viewport-specific layout tests
  content.spec.ts      # Content presence and link checks
  a11y.spec.ts         # Accessibility checks
  export.spec.ts       # WP export preview validation
```

## Tips

- Update visual snapshots intentionally after design changes: `--update-snapshots`.
- Use `maxDiffPixelRatio: 0.01` to allow for minor rendering differences across machines.
- Don't test WP-specific behavior (Gravity Forms, theme fonts) in Playwright — that's what `/qa` is for.
- Keep tests fast: landing pages are simple, tests should run in under 30 seconds total.
