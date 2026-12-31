import { chromium, firefox } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const gecko = process.argv.includes("--firefox");
const browser = gecko
  ? await firefox.launch()
  : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const url = process.argv.includes("--offline")
  ? pathToFileURL("BriefReady.html").href
  : process.env.URL || "http://127.0.0.1:3000";
const context = await browser.newContext({
  viewport: { width: 320, height: 568 },
  hasTouch: true,
});
const p=await context.newPage(); p.setDefaultTimeout(6500);
const key = "briefready.private.v1";
const raw = () => p.evaluate((k) => localStorage.getItem(k), key);
const button = (name) => p.getByRole("button", { name, exact: true });
const click = (name) => button(name).click();
const phrase = "only synthetic demo data 781";
const saved = () => p.getByText("Saved · encrypted", { exact: true }).waitFor();
const pass = () => p.locator('[name="passphrase"]');
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
const outbound = [];
p.on("request", (req) => {
  if (req.method() === "POST") outbound.push(req.url());
});
try {
  await p.goto(url, { waitUntil: "networkidle" });
  await p.locator("#request").fill("Add search. Maybe include a forum.");
  await click("Review request");
  await click("Approve");
  assert.equal(await raw(), null);
  await click("Draft recovery");
  await pass().fill(phrase);
  await p.locator('[name="repeat"]').fill(phrase);
  await click("Enable encrypted autosave");
  await saved();
  console.log("PASS recovery disabled by default and enabled by consent");
  const first = await raw();
  await click("Questions");
  await p
    .getByLabel("Question 1", { exact: true })
    .fill("Will you supply all captions?");
  await click("Brief & checklist");
  await p.getByRole("checkbox").first().check();
  await saved();
  assert.notEqual(await raw(), first);
  assert.doesNotMatch(await raw(), /search|forum|captions|synthetic/i);
  await p.reload({ waitUntil: "networkidle" });
  assert.equal(await p.locator("#request").inputValue(), "");
  await click("Saved draft");
  await pass().fill("incorrect long phrase");
  await click("Restore draft");
  await p.getByRole("alert").waitFor();
  await pass().fill(phrase);
  await click("Restore draft");
  await p.getByRole("checkbox").first().waitFor();
  assert(await p.getByRole("checkbox").first().isChecked());
  await click("Questions");
  assert.equal(
    await p.getByLabel("Question 1", { exact: true }).inputValue(),
    "Will you supply all captions?",
  );
  await click("Evidence");
  assert.equal(await button("Approve").count(), 0);
  assert.equal(await p.locator(".fact").count(), 2);
  console.log(
    "PASS encrypted autosave, wrong passphrase, restored edits, completion and approvals",
  );
  await click("Manage draft");
  await click("Lock draft");
  assert.equal(await p.locator("#request").inputValue(), "");
  assert.equal(await p.locator(".fact").count(), 0);
  assert(await raw());
  await click("Saved draft");
  await pass().fill(phrase);
  await click("Restore draft");
  await saved();
  console.log("PASS manual lock and resume");
  await click("Manage draft");
  await click("Delete saved draft");
  await click("Confirm deletion");
  assert.equal(await raw(), null);
  await click("Draft recovery");
  await pass().fill(phrase);
  await p.locator('[name="repeat"]').fill(phrase);
  await click("Enable encrypted autosave");
  await saved();
  const second = await p.context().newPage();
  second.setDefaultTimeout(7000);
  await second.goto(url, { waitUntil: "networkidle" });
  await second
    .getByRole("button", { name: "Saved draft", exact: true })
    .click();
  await second.locator('[name="passphrase"]').fill(phrase);
  await second
    .getByRole("button", { name: "Restore draft", exact: true })
    .click();
  await second.getByText("Saved · encrypted", { exact: true }).waitFor();
  await second.getByRole("button", { name: "Questions", exact: true }).click();
  await p.getByText(/Recovery stopped/).waitFor();
  await second.close();
  await p.reload({ waitUntil: "networkidle" });
  await click("Saved draft");
  await pass().fill(phrase);
  await click("Restore draft");
  await saved();
  assert.equal(await button("Questions").getAttribute("aria-pressed"), "true");
  console.log("PASS competing tab cannot silently overwrite changes");
  await click("New review");
  await click("Clear and start over");
  await p.locator("#request").waitFor();
  assert.equal(await raw(), null);
  assert.deepEqual(outbound, []);
  console.log("PASS deletion and reset, no POST requests");
  await p.locator("#request").fill("Private test message.");
  await click("Draft recovery");
  await pass().fill(phrase);
  await p.locator('[name="repeat"]').fill(phrase);
  await click("Enable encrypted autosave");
  await saved();
  const original = await raw();
  await p.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Quota", "QuotaExceededError");
    };
  });
  await p.locator("#request").fill("Newer message.");
  await p.getByText(/Latest changes were not saved/).waitFor();
  assert.equal(await raw(), original);
  await click("Manage draft");
  await click("Delete saved draft");
  await click("Confirm deletion");
  console.log("PASS quota failure warns and retains previous ciphertext");
  await p.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("blocked storage");
      },
    }),
  );
  await p.reload({ waitUntil: "networkidle" });
  await p.locator("#request").fill("Build a website.");
  await click("Draft recovery");
  await p.getByText(/Secure storage is unavailable/).waitFor();
  await p.keyboard.press("Escape");
  await click("Review request");
  await click("Approve");
  await p.getByText("1 confirmed").first().waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS blocked storage keeps local workflow working",
    browser.version(),
  );
} finally {
  await browser.close();
}
