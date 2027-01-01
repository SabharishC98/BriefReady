import { chromium } from "playwright";
import assert from "node:assert/strict";
const url = process.env.URL || "http://127.0.0.1:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
console.log(new Date().toISOString(), url, browser.version());
let passed = 0,
  failed = 0;
const button = (p, name) => p.getByRole("button", { name, exact: true });
const click = (p, name) => button(p, name).click();
async function run(name, fn, width = 1280, touch = false) {
  const ctx = await browser.newContext({
    viewport: { width, height: width < 500 ? 568 : 820 },
    hasTouch: touch,
    ...(touch ? { isMobile: true, deviceScaleFactor: 2 } : {}),
    permissions: ["clipboard-read", "clipboard-write"],
  });
  try {
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(15000);
    await p.goto(url, { waitUntil: "networkidle" });
    await fn(p);
    assert.deepEqual(errors, []);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "horizontal overflow",
    );
    console.log("PASS", name);
    passed++;
  } catch (e) {
    console.error("FAIL", name, String(e).slice(0, 600));
    failed++;
  } finally {
    await ctx.close();
  }
}
async function start(p, text) {
  await p.locator("#request").fill(text);
  await click(p, "Review request");
  await p.locator(".fact").first().waitFor();
}
async function approveAll(p) {
  for (let n = 0; n < 20 && (await button(p, "Approve").count()); n++)
    await button(p, "Approve").first().click();
  assert.equal(await button(p, "Approve").count(), 0);
}
async function reply(p, text) {
  await click(p, "Add reply");
  await p.locator("dialog textarea").fill(text);
  await click(p, "Review reply");
  await p.getByText("Reply 1", { exact: true }).first().waitFor();
}
const results = [];
const cases = [
  [
    "Tutor",
    "Create 6 lesson plans.",
    "Make that 10 lesson plans.",
    "10 lesson plans",
  ],
  [
    "Museum",
    "Prepare 7 exhibit labels.",
    "Make that 14 exhibit labels.",
    "14 exhibit labels",
  ],
  [
    "Editor",
    "Write four training manuals.",
    "Increase training manuals from four to nine.",
    "nine",
  ],
  [
    "Poster",
    "Require a 30% deposit.",
    "Change the deposit to 50%.",
    "50%",
    "70% on delivery.",
    "50% on delivery.",
    120,
  ],
  [
    "Bakery",
    "25% upfront.",
    "40% upfront.",
    "40%",
    "55% on completion.",
    "40% on completion.",
    115,
    "20% on approval.",
  ],
];
for (const [
  i,
  [name, old, answer, value, balance, correction, total, extra],
] of cases.entries()) {
  await run(
    name,
    async (p) => {
      const text = [old, balance, extra, "Budget £845."]
        .filter(Boolean)
        .join(" ");
      await start(p, text);
      const first = button(p, "Approve").first();
      await first.focus();
      await p.keyboard.press("Enter");
      await p.waitForFunction(() =>
        document.activeElement?.matches(".fact, .fact button"),
      );
      await approveAll(p);
      const dismiss = async (q) =>
        click(
          p
            .locator(".fact")
            .filter({ has: p.locator("button.quote").filter({ hasText: q }) }),
          "Dismiss",
        );
      for (const stage of [
        "initial",
        "changed",
        ...(balance ? ["held"] : []),
        "resolved",
      ]) {
        if (stage !== "initial") await click(p, "Evidence");
        if (stage === "changed") await reply(p, answer);
        if (stage === "held" || (!balance && stage === "resolved"))
          await dismiss(old);
        if (stage === "resolved" && balance) {
          await reply(p, correction);
          await dismiss(balance);
        }
        await approveAll(p);
        if (stage === "held")
          await p
            .getByRole("alert")
            .filter({ hasText: total + "%" })
            .waitFor();
        if (stage === "changed" || stage === "held") {
          const progress = p.locator(".progress[aria-live=polite]");
          assert.match(await progress.innerText(), /open conflict/);
          if (i === 3) {
            await p.setViewportSize({ width: 740, height: 360 });
            assert(
              await p.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth + 1,
              ),
            );
            await p.setViewportSize({ width: 360, height: 740 });
          }
        }
        await click(p, "Brief & checklist");
        for (const [key, title] of [
          ["brief", "PROJECT BRIEF"],
          ["checklist", "DELIVERABLES CHECKLIST"],
        ]) {
          await p.evaluate(() => navigator.clipboard.writeText("sentinel"));
          await click(p, "Copy " + key);
          await p.waitForFunction(
            async (t) => (await navigator.clipboard.readText()).startsWith(t),
            title,
          );
          const copy = (
            await p.evaluate(() => navigator.clipboard.readText())
          ).replaceAll("\r", "");
          results.push({ name, stage, key, copy });
          assert(copy.includes("£845"), copy);
          assert.equal(copy.includes(old), stage === "initial", copy);
          if (stage === "changed")
            assert(copy.includes("conflict") && !copy.includes(value), copy);
          if (stage === "held")
            assert(
              copy.includes(total + "%") &&
                !copy.includes(balance) &&
                !copy.includes(answer),
              copy,
            );
          if (stage === "resolved")
            assert(
              copy.includes(value) &&
                (!balance || copy.includes(correction)) &&
                !copy.includes("conflict"),
              copy,
            );
        }
      }
    },
    [320, 1280, 390, 360, 1280][i],
    i !== 1 && i !== 4,
  );
}
await browser.close();
if (process.env.COPY_REPORT)
  (await import("node:fs")).writeFileSync(
    process.env.COPY_REPORT,
    JSON.stringify(results, null, 2),
  );
console.log({ passed, failed, copies: results.length });
if (failed) process.exitCode = 1;
