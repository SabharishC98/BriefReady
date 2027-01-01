import { chromium, firefox } from "playwright";
import assert from "node:assert/strict";

const gecko = process.argv.includes("--firefox");
const browser = gecko
  ? await firefox.launch()
  : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const url = process.env.URL || "http://localhost:3000";
const errors = [];
try {
  for (const width of [1280, 360]) {
    const context = await browser.newContext({
      viewport: { width, height: 780 },
      hasTouch: width === 360,
      ...(!gecko && width === 360 ? { isMobile: true } : {}),
      permissions: gecko ? [] : ["clipboard-read", "clipboard-write"],
    });
    const page = await context.newPage();
    const record = (kind, detail) => {
      console.log(width, kind, detail);
      if (kind !== "warning") errors.push(detail);
    };
    page.on("console", (msg) => {
      if (["warning", "error"].includes(msg.type())) record(msg.type(), msg.text());
    });
    page.on("pageerror", (err) => record("exception", err.message));
    page.on("requestfailed", (req) => record(req.failure()?.errorText, req.url()));
    page.on("response", (res) => {
      if (res.status() >= 400) record(res.status(), res.url());
    });
    page.on("websocket", (ws) => ws.on("socketerror", (e) => record("socket", e)));
    const click = (name) => page.getByRole("button", { name, exact: true }).first().click();
    const ready = { waitUntil: "networkidle" };
    console.log(url, browser.version(), width);
    await page.goto(url, ready);
    await click("Guide");
    await page.keyboard.press("Escape");
    await click("Studio website");
    await click("Review request");
    await click("Approve");
    await click("Add reply");
    await page.locator("dialog textarea").fill("Add search. No registration.");
    await click("Review reply");
    await click("Done tests");
    await click("Questions");
    await click("Brief & checklist");
    for (const name of ["Copy brief", "Copy checklist"]) {
      await click(name);
      if (gecko) await page.keyboard.press("Escape");
    }
    await click("New review");
    await click("Clear and start over");
    await page.locator("#request").fill("Add search. Maybe include a forum.");
    await click("Review request");
    await click("Approve");
    await click("Draft recovery");
    const phrase = "synthetic console check 324";
    const pass = page.locator('[name="passphrase"]');
    await pass.fill(phrase);
    await page.locator('[name="repeat"]').fill(phrase);
    await click("Enable encrypted autosave");
    await page.getByText("Saved · encrypted", { exact: true }).waitFor();
    await page.reload(ready);
    await click("Saved draft");
    await pass.fill(phrase);
    await click("Restore draft");
    await click("Manage draft");
    await click("Delete saved draft");
    await click("Confirm deletion");
    await page.waitForFunction(() => !localStorage.getItem("briefready.private.v1"));
    await context.close();
  }
  assert.deepEqual(errors, []);
  console.log("PASS", url);
} finally {
  await browser.close();
}
