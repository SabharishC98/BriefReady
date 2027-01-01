import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const axe = require.resolve("axe-core/axe.min.js", {
  paths: [process.env.AXE_ROOT || process.cwd()],
});
const offline = process.argv.includes("--offline");
const url = offline
  ? pathToFileURL("BriefReady.html").href
  : process.env.URL || "http://127.0.0.1:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const p = await browser.newPage({
  viewport: { width: 360, height: 740 },
  reducedMotion: "reduce",
});
p.setDefaultTimeout(4000);
const button = (name) => p.getByRole("button", { name, exact: true });
let failures = 0;
async function audit(name) {
  const issues = await p.evaluate(async () =>
    (
      await window.axe.run(document, {
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
        },
      })
    ).violations.map((v) => [
      v.id,
      v.nodes.length,
      v.nodes[0].target,
      v.nodes[0].failureSummary,
    ]),
  );
  console.log(name, JSON.stringify(issues));
  failures += issues.length;
}
try {
  await p.goto(url, { waitUntil: "networkidle" });
  await p.addScriptTag({ path: axe });
  await audit("entry");
  await p.keyboard.press("Tab");
  assert.equal(
    await p.evaluate(() => document.activeElement.className),
    "skip",
  );
  await p.keyboard.press("Enter");
  assert.equal(await p.evaluate(() => document.activeElement.id), "request");
  await button("Guide").focus();
  await p.keyboard.press("Enter");
  await audit("guide");
  await p.keyboard.press("Escape");
  assert(await button("Guide").evaluate((el) => el === document.activeElement));
  await button("Studio website").click();
  await button("Draft recovery").click();
  await audit("recovery");
  await p.keyboard.press("Escape");
  await button("Review request").click();
  for (const label of [
    "Evidence",
    "Done tests",
    "Questions",
    "Brief & checklist",
  ]) {
    await button(label).click();
    await p.waitForFunction(() => document.activeElement?.matches(".desc h2"));
    await audit(label);
    if (label === "Evidence") {
      await p.locator(".mini").first().click();
      await audit("source dialog");
      await p.keyboard.press("Escape");
      await button("Approve").first().click();
      await button("Add reply").click();
      await audit("reply");
      await p.keyboard.press("Escape");
    }
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
  }
  await p.reload({ waitUntil: "networkidle" });
  await p.addScriptTag({ path: axe });
  await p
    .locator("#request")
    .fill("Design 3 posters. 50% upfront. 70% on delivery.");
  await button("Review request").click();
  const warning = p.getByRole("alert").filter({ hasText: "120%" });
  await warning.waitFor();
  assert.match(await warning.ariaSnapshot(), /Payments total 120%/);
  await audit("payment conflict");
  await p.emulateMedia({ forcedColors: "active" });
  await p.setViewportSize({ width: 320, height: 568 });
  await button("Evidence").focus();
  await p.keyboard.press("Enter");
  await p.waitForFunction(
    () => document.activeElement?.textContent === "Check the evidence",
  );
  assert(
    await p.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  );
  console.log(
    "PASS skip link, Escape focus return, keyboard sections and forced-colors reflow",
  );
  assert.equal(failures, 0);
} finally {
  await browser.close();
}
