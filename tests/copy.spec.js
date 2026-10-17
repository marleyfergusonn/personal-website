import { test, expect } from "./fixtures.js";
import { site } from "./site.js";

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

test("Copy puts the email on the clipboard, says Copied for 1.6 seconds, then resets", async ({ page }) => {
  await page.clock.install({ time: 0 });
  await page.goto("/");
  await page.clock.pauseAt(1000);

  const copy = page.locator("#copy");
  await expect(copy).toHaveText("Copy");
  await copy.click();

  await expect(copy).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(site.email);

  await page.clock.runFor(1599);
  await expect(copy).toHaveText("Copied");
  await page.clock.runFor(1);
  await expect(copy).toHaveText("Copy");
});

test("Copy works from the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.locator("#copy").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#copy")).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(site.email);
});

test("if the browser refuses clipboard access, the address is selected so it can be copied by hand", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("denied")) },
      configurable: true,
    });
  });
  await page.goto("/");
  await page.locator("#copy").click();
  await expect.poll(() => page.evaluate(() => window.getSelection().toString())).toBe(site.email);
  await expect(page.locator("#copy")).toHaveText("Copy");
});

test("if the clipboard is unavailable, the address is selected so it can be copied by hand", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
  });
  await page.goto("/");
  await page.locator("#copy").click();
  await expect.poll(() => page.evaluate(() => window.getSelection().toString())).toBe(site.email);
  await expect(page.locator("#copy")).toHaveText("Copy");
});
