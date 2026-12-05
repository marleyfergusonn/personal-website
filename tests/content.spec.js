import { test, expect } from "./fixtures.js";
import { site } from "./site.js";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("has the right title, language and page metadata", async ({ page }) => {
  await expect(page).toHaveTitle(site.name);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    `${site.name}. ${site.bio}. Instagram, TikTok, Spotify and contact.`,
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", site.name);
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", `${site.bio}.`);
  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute("content", /width=device-width/);
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute("content", "dark");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#0e0f13");
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", /^data:image\/svg\+xml,/);
});

test("shows the name, bio and the Contact label", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(site.name);
  await expect(page.locator(".tagline")).toHaveText(site.bio);
  await expect(page.locator(".label")).toHaveText(["Contact"]);
});

test("the links list has no visible heading but is labeled for screen readers", async ({ page }) => {
  await expect(page.getByText("Elsewhere")).toHaveCount(0);
  await expect(page.getByRole("list", { name: "Links" })).toBeVisible();
});

test("shows the copyright footer", async ({ page }) => {
  await expect(page.locator("footer")).toHaveText(`© 2026 ${site.name}`);
});

test("keeps styles in styles.css, not in the HTML", async ({ page }) => {
  await expect(page.locator("style")).toHaveCount(0);
  await expect(page.locator('link[rel="stylesheet"][href="styles.css"]')).toHaveCount(1);
});

test("uses one small inline script and loads no external scripts", async ({ page }) => {
  await expect(page.locator("script")).toHaveCount(1);
  await expect(page.locator("script[src]")).toHaveCount(0);
});
