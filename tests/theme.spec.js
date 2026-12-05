import { test, expect } from "./fixtures.js";
import { contrast, theme } from "./site.js";

// The site is always dark, so every test below must hold whatever the device prefers.
for (const system of ["light", "dark"]) {
  test(`is dark when the device is set to ${system}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: system });
    await page.goto("/");
    await expect(page.locator("body")).toHaveCSS("background-color", theme.bg);
    await expect(page.locator("h1")).toHaveCSS("color", theme.fg);
    await expect(page.locator(".tagline")).toHaveCSS("color", theme.muted);
    for (const label of await page.locator(".label").all()) {
      await expect(label).toHaveCSS("color", theme.muted);
    }
    await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  });
}

test("text and accent are readable (WCAG AA, 4.5:1)", async ({ page }) => {
  await page.goto("/");
  const read = (selector, property) =>
    page.locator(selector).first().evaluate((el, p) => getComputedStyle(el)[p], property);
  const bg = await read("body", "backgroundColor");
  const accent = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--accent"));

  for (const [label, color] of [
    ["heading", await read("h1", "color")],
    ["bio", await read(".tagline", "color")],
    ["section label", await read(".label", "color")],
    ["handle", await read(".handle", "color")],
    ["footer", await read("footer", "color")],
    ["accent (hover color)", accent],
  ]) {
    expect(contrast(color, bg), label).toBeGreaterThanOrEqual(4.5);
  }
});

test("hover and focus transitions are on by default", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".links a").first()).toHaveCSS("transition-duration", "0.2s, 0.2s");
  await expect(page.locator("a.email")).toHaveCSS("transition-duration", "0.2s, 0.2s");
});

test("transitions are switched off for people who prefer reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".links a").first()).toHaveCSS("transition-duration", "0s");
  await expect(page.locator(".links .arrow").first()).toHaveCSS("transition-duration", "0s");
  await expect(page.locator("a.email")).toHaveCSS("transition-duration", "0s");
});
