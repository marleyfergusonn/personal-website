import { test, expect } from "./fixtures.js";

const sizes = [
  { width: 320, height: 568 },
  { width: 375, height: 667 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
];

for (const size of sizes) {
  test(`fits at ${size.width}px wide: no sideways scrolling and a 16px gutter`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto("/");
    const m = await page.evaluate(() => {
      const main = document.querySelector("main").getBoundingClientRect();
      const widest = Math.max(
        ...[...document.querySelectorAll("main *")].map((el) => el.getBoundingClientRect().right),
      );
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        left: main.left,
        right: window.innerWidth - main.right,
        widest,
      };
    });
    expect(m.scrollWidth).toBeLessThanOrEqual(m.innerWidth);
    expect(m.widest).toBeLessThanOrEqual(m.innerWidth - 16);
    expect(m.left).toBeGreaterThanOrEqual(16);
    expect(m.right).toBeGreaterThanOrEqual(16);
  });
}

test("keeps one narrow column (440px max) on wide screens", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const box = await page.locator("main").boundingBox();
  expect(box.width).toBeLessThanOrEqual(440);
});
