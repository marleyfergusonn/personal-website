import { test as base, expect } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

export const rawDir = fileURLToPath(new URL("../coverage/raw/", import.meta.url));
const origin = "http://localhost:4173";
let saved = 0;

// Every test gets a page that:
//  - never touches Google Fonts, so runs are offline and repeatable
//  - records which JavaScript and CSS the test actually ran, for the coverage gate
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
    await page.coverage.startJSCoverage({ resetOnNavigation: false });
    await page.coverage.startCSSCoverage({ resetOnNavigation: false });

    await use(page);

    const [js, css] = await Promise.all([page.coverage.stopJSCoverage(), page.coverage.stopCSSCoverage()]);
    const ours = (entry) => entry.url.startsWith(origin);
    await writeFile(
      `${rawDir}${process.pid}-${saved++}.json`,
      JSON.stringify({ js: js.filter(ours), css: css.filter(ours) }),
    );
  },
});

export { expect };
