import { test, expect } from "./fixtures.js";
import { site, themes } from "./site.js";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("lists the social links in order", async ({ page }) => {
  const rows = page.locator(".links li a");
  await expect(rows).toHaveCount(site.links.length);
  await expect(rows.locator(".name")).toHaveText(site.links.map((l) => l.name));
});

for (const link of site.links) {
  test(`${link.name}: right destination, handle and new-tab behavior`, async ({ page }) => {
    const a = page.locator(".links li a", { has: page.getByText(link.name, { exact: true }) });
    await expect(a).toHaveAttribute("href", link.href);
    await expect(a).toHaveAttribute("target", "_blank");
    await expect(a).toHaveAttribute("rel", /noopener/);
    await expect(a.locator(".handle")).toContainText(link.handle);
    await expect(a.locator(".arrow")).toHaveAttribute("aria-hidden", "true");
  });

  test(`${link.name}: clicking opens ${link.href} in a new tab`, async ({ page }) => {
    // Answer outside requests with a stub so the test never leaves the machine.
    await page.context().route(
      (url) => url.hostname !== "localhost",
      (route) => route.fulfill({ status: 200, contentType: "text/html", body: "<title>stub</title>" }),
    );
    const a = page.locator(".links li a", { has: page.getByText(link.name, { exact: true }) });
    const [popup] = await Promise.all([page.waitForEvent("popup"), a.click()]);
    await popup.waitForLoadState();
    expect(popup.url()).toBe(link.href);
    await popup.close();
  });
}

test("outbound links carry no tracking parameters", async ({ page }) => {
  const hrefs = await page.locator(".links li a").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  for (const href of hrefs) {
    expect(href, href).toMatch(/^https:\/\//);
    expect(href, href).not.toContain("?");
  }
});

test("email is a real mailto link and also shown as text", async ({ page }) => {
  const email = page.locator("a.email");
  await expect(email).toHaveAttribute("href", `mailto:${site.email}`);
  await expect(email).toHaveText(site.email);
});

test("every link on the page is accounted for", async ({ page }) => {
  const hrefs = await page.locator("a[href]").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
  expect(hrefs).toEqual([...site.links.map((l) => l.href), `mailto:${site.email}`]);
});

test("keyboard: Tab visits each link, then the email, then Copy, with a visible focus ring", async ({ page }) => {
  const stops = [...site.links.map((l) => l.name), site.email, "Copy"];
  for (const stop of stops) {
    await page.keyboard.press("Tab");
    const focused = page.locator(":focus");
    await expect(focused).toContainText(stop);
    await expect(focused).toHaveCSS("outline-style", "solid");
    await expect(focused).toHaveCSS("outline-width", "2px");
  }
});

test("hovering a link nudges it, tints it and moves the arrow", async ({ page }) => {
  const a = page.locator(".links li a").first();
  await expect(a).toHaveCSS("padding-left", "0px");
  await a.hover();
  await expect(a).toHaveCSS("padding-left", "8px");
  await expect(a).toHaveCSS("color", themes.light.accent);
  await expect(a.locator(".arrow")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 3, -3)");
});

test("hovering the email or the Copy button highlights it", async ({ page }) => {
  await page.locator("a.email").hover();
  await expect(page.locator("a.email")).toHaveCSS("color", themes.light.accent);
  await page.locator("#copy").hover();
  await expect(page.locator("#copy")).toHaveCSS("border-top-color", themes.light.accent);
  await expect(page.locator("#copy")).toHaveCSS("color", themes.light.accent);
});
