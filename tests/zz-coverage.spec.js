// Runs last (file name sorts after the other specs). Fails the run if any rule in
// styles.css or any line of the inline script was never exercised by a test.
// Skip it when running a subset of tests: SKIP_COVERAGE_GATE=1 npx playwright test -g "copy"
import { test, expect } from "@playwright/test";
import { loadRecordings, scriptCoverage, stylesheetCoverage } from "./coverage.js";

test.skip(process.env.SKIP_COVERAGE_GATE === "1", "coverage gate skipped for a partial run");

test("100% of the CSS rules in styles.css are exercised", async () => {
  const { sheets, total, missing } = stylesheetCoverage(await loadRecordings());
  expect(sheets, "styles.css was never measured").toBeGreaterThan(0);
  console.log(`CSS: ${total - missing.length}/${total} rules exercised`);
  expect(missing, `CSS rules no test exercises:\n${missing.join("\n")}`).toEqual([]);
});

test("100% of the inline script is exercised", async () => {
  const { scripts, missing } = scriptCoverage(await loadRecordings());
  expect(scripts, "the inline script was never measured").toBeGreaterThan(0);
  console.log(`Script: ${missing.length === 0 ? "every line" : `${missing.length} line(s) not`} exercised`);
  expect(missing, `Script lines no test exercises:\n${missing.join("\n")}`).toEqual([]);
});
