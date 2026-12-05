import { test, expect } from "./fixtures.js";
import { contrast, themes } from "./site.js";

async function usePage(page, colorScheme) {
  await page.emulateMedia({ colorScheme });
  await page.goto("/");
}

for (const [name, colors] of Object.entries(themes)) {
  test(`follows the system ${name} setting`, async ({ page }) => {
    await usePage(page, name);
    await expect(page.locator("body")).toHaveCSS("background-color", colors.bg);
    await expect(page.locator("h1")).toHaveCSS("color", colors.fg);
    await expect(page.locator(".tagline")).toHaveCSS("color", colors.muted);
    for (const label of await page.locator(".label").all()) {
      await expect(label).toHaveCSS("color", colors.muted);
    }
  });

  test(`${name} theme: text and accent are readable (WCAG AA, 4.5:1)`, async ({ page }) => {
    await usePage(page, name);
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
      expect(contrast(color, bg), `${name} ${label}`).toBeGreaterThanOrEqual(4.5);
    }
  });
}

test("an explicit dark choice wins over a light system setting", async ({ page }) => {
  await usePage(page, "light");
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await expect(page.locator("body")).toHaveCSS("background-color", themes.dark.bg);
  await expect(page.locator("h1")).toHaveCSS("color", themes.dark.fg);
});

test("an explicit light choice wins over a dark system setting", async ({ page }) => {
  await usePage(page, "dark");
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
  await expect(page.locator("body")).toHaveCSS("background-color", themes.light.bg);
  await expect(page.locator("h1")).toHaveCSS("color", themes.light.fg);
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
