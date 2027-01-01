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
const expected = [
  [
    ["reservations", "newsletter", "€4,900"],
    ["newsletter", "€4,900", "No online payments"],
    ["reservations"],
  ],
  [
    ["route maps", "event registration", "£1,850"],
    ["search", "£1,850"],
    ["route maps", "registration"],
  ],
  [
    ["member login", "full-text search", "$5,600"],
    ["full-text search", "$5,600"],
    ["member login"],
  ],
  [
    ["online booking", "calendar", "£3,800"],
    ["calendar", "£3,800", "Deposit rule"],
    ["online booking", "£250"],
  ],
  [
    ["3 June", "9 June", "€950"],
    ["3 June", "€950"],
    ["Keep the cover", "9 June", "12 June"],
  ],
  [
    ["newsletter signup", "analytics", "£2,900"],
    ["Add newsletter signup"],
    ["analytics", "£2,900", "£3,200", "keep newsletter"],
  ],
  [
    ["checkout", "card payments", "product gallery", "$4,000"],
    ["product gallery", "$4,000"],
    ["checkout", "payments"],
  ],
  [
    ["contact form", "Deliver files only", "No hosting"],
    ["contact form", "No hosting"],
    ["Deliver files only", "must launch"],
  ],
];
const rows = [
  [
    "Tasting room",
    "Build a winery portal. Add table reservations. Add a newsletter. Budget €4,900.",
    "Drop reservations but keep the newsletter. No online payments.",
  ],
  [
    "Cycling club",
    "Build a cycling website. Add event registration. Add route maps. Budget £1,850.",
    "Remove event registration and route maps. Add search.",
  ],
  [
    "Library",
    "Create a library portal. Add member login. Add full-text search. Budget $5,600.",
    "We no longer need member login. Keep full-text search.",
  ],
  [
    "Ceramics",
    "Add online booking but no deposits unless orders exceed £250. Budget £3,800. Add a calendar.",
    "Remove online booking. Keep the calendar.",
  ],
  [
    "Publisher",
    "Cover design due 3 June 2027. Print proofs due 9 June 2027. Budget €950.",
    "Move print proofs to 12 June 2027. Keep the cover design date.",
  ],
  [
    "Theatre",
    "Build a theatre website. Add newsletter signup. Add analytics. Budget £2,900.",
    "Please remove analytics and keep newsletter signup. Budget is now £3,200.",
  ],
  [
    "Florist",
    "Add checkout. Add card payments. Add a product gallery. Budget $4,000.",
    "Do not include checkout or card payments. Keep the product gallery.",
  ],
  [
    "Retreat",
    "Build a retreat website. Add a contact form. Deliver files only. No hosting.",
    "You must launch the site. Keep the contact form.",
  ],
];
const results = [];
for (const [i, [name, text, answer]] of rows.entries())
  await run(
    name,
    async (p) => {
      await start(p, text);
      await approveAll(p);
      const row = { name, text, answer };
      results.push(row);
      for (const phase of ["initial", "reply"]) {
        if (phase === "reply") {
          await click(p, "Evidence");
          await reply(p, answer);
          await approveAll(p);
        }
        row[phase] = {};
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
          const visible = await p.locator("label.tick").allInnerTexts();
          row[phase][key] = (
            await p.evaluate(() => navigator.clipboard.readText())
          ).replaceAll("\r", "");
          const copy = row[phase][key];
          const items = copy
            .split(/OPEN DECISIONS|ACCEPTANCE CHECKS/)[0]
            .split("\n")
            .filter((line) =>
              key === "brief" ? line.startsWith("• ") : /^\[[ x]\] /.test(line),
            )
            .map((line) =>
              line.replace(/^(?:• |\[[ x]\] )(?:Verify excluded: )?/, ""),
            )
            .sort();
          assert.deepEqual(
            items,
            visible
              .map((t) => t.trim().replace(/^Verify excluded: /, ""))
              .sort(),
          );
          const [initial, retained, removed] = expected[i];
          for (const term of phase === "initial" ? initial : retained)
            assert(copy.includes(term), term + " missing in " + copy);
          if (phase === "reply") {
            assert(copy.includes("conflict"), copy);
            for (const term of removed)
              assert(!copy.includes(term), term + " leaked in " + copy);
          }
        }
      }
    },
    i % 2 ? 1280 : 360,
    i % 2 === 0,
  );

await browser.close();
if (process.env.COPY_REPORT) {
  const fs = await import("node:fs");
  fs.writeFileSync(process.env.COPY_REPORT, JSON.stringify(results, null, 2));
}
console.log({ passed, failed });
if (failed) process.exitCode = 1;
