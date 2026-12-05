import { test, expect } from "./fixtures.js";
import { site, onePixelImage } from "./site.js";

test("shows initials in a round 88px circle when there is no profile photo", async ({ page }) => {
  // Pretend profile.jpg is missing, so the image fails to load and the page falls back.
  await page.route("**/profile.jpg", (route) => route.fulfill({ status: 404 }));
  await page.goto("/");
  await expect(page.locator(".avatar img")).toHaveCount(0);
  await expect(page.locator(".avatar")).toContainText("MF");
  await expect(page.locator(".avatar")).toHaveCSS("border-radius", "50%");
  const box = await page.locator(".avatar").boundingBox();
  expect([box.width, box.height]).toEqual([88, 88]);
});

test("shows the photo, filling the circle, when profile.jpg exists", async ({ page }) => {
  await page.route("**/profile.jpg", (route) =>
    route.fulfill({ status: 200, contentType: "image/png", body: onePixelImage }),
  );
  await page.goto("/");
  const img = page.locator(".avatar img");
  await expect(img).toBeVisible();
  await expect(img).toHaveAttribute("src", "profile.jpg");
  await expect(img).toHaveAttribute("alt", `Photo of ${site.name}`);
  await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth)).toBe(1);
  // The photo fills the circle inside its 1px border: 88 - 2 = 86.
  const box = await img.boundingBox();
  expect([box.width, box.height]).toEqual([86, 86]);
});

test("the profile.jpg in the repo loads and is a square image", async ({ page }) => {
  await page.goto("/");
  const img = page.locator(".avatar img");
  await expect(img).toBeVisible();
  await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
  const { w, h } = await img.evaluate((el) => ({ w: el.naturalWidth, h: el.naturalHeight }));
  expect(w).toBe(h);
});
