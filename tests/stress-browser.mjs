import { chromium, firefox } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const offline = process.argv.includes("--offline");
const url = offline
  ? pathToFileURL("BriefReady.html").href
  : process.env.URL || "http://127.0.0.1:3000";
const gecko = process.argv.includes("--firefox");
const browser = gecko
  ? await firefox.launch()
  : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const native = !offline && !gecko;
console.log(
  new Date().toISOString(),
  browser.version(),
  url,
  native ? "clipboard" : "copy dialog",
);
let passed = 0,
  failed = 0;
const button = (p, name) => p.getByRole("button", { name, exact: true });
const click = (p, name) => button(p, name).click();
const card = (p, q) =>
  p.locator(".fact").filter({
    has: p
      .getByText("“" + q + "”", { exact: true })
      .and(p.locator("button.quote")),
  });
async function run(name, fn, width = 1280, touch = false) {
  const ctx = await browser.newContext({
    viewport: { width, height: width < 500 ? 568 : 820 },
    hasTouch: touch,
    ...(!gecko && touch ? { isMobile: true, deviceScaleFactor: 2 } : {}),
    permissions: native ? ["clipboard-read", "clipboard-write"] : [],
  });
  try {
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(5000);
    if (!native)
      await p.addInitScript(() =>
        Object.defineProperty(navigator, "clipboard", { value: undefined }),
      );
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
async function copies(p, include, exclude = []) {
  await click(p, "Brief & checklist");
  for (const check of [false, true]) {
    const header = check ? "DELIVERABLES CHECKLIST" : "PROJECT BRIEF";
    if (native)
      await p.evaluate(() => navigator.clipboard.writeText("test sentinel"));
    await click(p, check ? "Copy checklist" : "Copy brief");
    let value;
    if (native) {
      await p.waitForFunction(
        async (h) => (await navigator.clipboard.readText()).startsWith(h),
        header,
      );
      value = await p.evaluate(() => navigator.clipboard.readText());
    } else {
      value = await p.locator("dialog textarea").inputValue();
      await p.keyboard.press("Escape");
    }
    assert(value.startsWith(header));
    const visible = (await p.locator("label.tick").allInnerTexts()).map((t) =>
      t.trim(),
    );
    assert(visible.length > 0);
    const lines = value
      .split("OPEN DECISIONS")[0]
      .split("ACCEPTANCE CHECKS")[0]
      .split(/\r?\n/);
    const copied = lines
      .filter((t) => (check ? /^\[[ x]\] /.test(t) : t.startsWith("• ")))
      .map((t) => t.replace(/^(?:\[[ x]\]|•) /, ""));
    assert.deepEqual(
      copied.sort(),
      visible
        .map((t) => (check ? t : t.replace(/^Verify excluded: /, "")))
        .sort(),
    );
    for (const q of include)
      assert(value.includes(q), q + " absent from " + value);
    for (const q of exclude)
      assert(!value.includes(q), q + " leaked into " + value);
    console.log(value.split("OPEN DECISIONS")[0].trim());
  }
}
for (const [width, touch, sample] of [
  [320, true, "Bakery orders"],
  [320, false, "Design handoff"],
  [361, true, "Studio website"],
  [375, false, "Bakery orders"],
  [390, true, "Design handoff"],
]) {
  await run(
    width + " " + sample + " " + (touch ? "tap" : "click"),
    async (p) => {
      const method = touch ? "tap" : "click";
      for (let i = 0; i < 2; i++) {
        if (i) {
          await click(p, "New review");
          await click(p, "Clear and start over");
        }
        await button(p, sample)[method]();
        await button(p, "Review request")[method]();
        await p
          .getByText("Check the evidence", { exact: false })
          .first()
          .waitFor();
      }
    },
    width,
    touch,
  );
}
await run(
  "conditional deposit does not block booking",
  async (p) => {
    await start(
      p,
      "Build a booking site for our pottery studio. Include online booking but no deposits unless the workshop costs over £100. We can spend £2,400 including VAT. Launch by 14 May only if photos arrive by 1 May.",
    );
    await approveAll(p);
    await copies(
      p,
      [
        "booking site",
        "Include online booking",
        "£2,400",
        "Deposit rule",
        "Deadline",
      ],
      ["£100", "14 May", "Handover", "Style", "conflict"],
    );
  },
  375,
  true,
);
await run("disputed scope stays out of both copies", async (p) => {
  await start(p, "Add search. Add registration. Budget £800.");
  await approveAll(p);
  await reply(p, "Remove registration.");
  await copies(
    p,
    ["search", "£800", "Reply 1"],
    ["registration", "Style", "Handover"],
  );
});
await run("multiword removal + budget", async (p) => {
  await start(
    p,
    "Build a museum portal with guided audio tours, member login, full-text search and a budget of £7,500.",
  );
  await approveAll(p);
  await reply(p, "Please drop sign-in but keep search.");
  await click(card(p, "member login"), "Dismiss");
  await approveAll(p);
  await copies(
    p,
    ["guided audio tours", "full-text search", "£7,500", "Please drop sign-in"],
    ["member login", "keep search.", "Late content"],
  );
});
await run("new milestone after reconciliation", async (p) => {
  await start(
    p,
    "Copy review due 4 April 2027. Accessibility audit due 8 April 2027. Print proofs due 12 April 2027.",
  );
  await approveAll(p);
  await reply(p, "Move the accessibility audit to 10 April 2027.");
  await click(card(p, "Accessibility audit due 8 April 2027."), "Dismiss");
  await approveAll(p);
  await copies(p, ["4 April", "10 April", "12 April"], ["8 April"]);
});
await run("scoped exclusions and pronouns", async (p) => {
  await start(
    p,
    "Build a museum website without ads or cookies but with analytics.",
  );
  await approveAll(p);
  await reply(p, "Remove it.");
  await approveAll(p);
  await copies(
    p,
    ["museum website", "analytics", "ads", "cookies"],
    ["Remove it.", "Verify excluded: analytics"],
  );
});
await run("one launch dispute and independent handover", async (p) => {
  await start(p, "Launch by 12 April 2027. Deliver files only.");
  await approveAll(p);
  await reply(p, "Push launch to May.");
  await click(p, "Questions");
  await p.locator("textarea").first().waitFor();
  const questions = await p
    .locator("textarea")
    .evaluateAll((els) => els.map((e) => e.value));
  assert.equal(
    questions.filter((q) => q.includes("12 April") && q.includes("May")).length,
    1,
  );
  await copies(p, ["Deliver files only."], ["12 April", "May"]);
});
if (!offline && process.env.CHECK_NO_KEY !== "1")
  await run("Gemini repeated quote", async (p) => {
    await p.route("**/api/extract", (route) =>
      route.fulfill({
        json: [
          {
            quote: "search",
            category: "Feature",
            certainty: "conditional",
            context: "Include search.",
            polarity: "positive",
            claim: "Invented text",
          },
        ],
      }),
    );
    await p.locator("#request").fill("Add search. Include search.");
    await click(p, "Use Gemini");
    await click(p, "I agree · Send preview to Gemini");
    await p.locator(".fact").first().waitFor();
    await approveAll(p);
    await copies(p, ["Add search."], ["Include search.", "Invented text"]);
  });
await browser.close();
console.log({ passed, failed });
if (failed) process.exitCode = 1;
