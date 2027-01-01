import { expect, it } from "vitest";
import {
  accepted,
  approve,
  change,
  extract,
  output,
  reply,
  verified,
  type Review,
} from "../app/engine";
const approveAvailable = (r: Review) =>
  r.facts.reduce((v, f) => approve(v, f.id), r);
function start(text: string) {
  const r = { sources: [text], facts: extract(text) };
  expect(r.facts.every((f) => verified(r, f))).toBe(true);
  return approveAvailable(r);
}
it("reconciles podcast volume and revisions independently", () => {
  const original = start(
    "Edit six podcast episodes. Include two rounds of revisions. Budget £1,200.",
  );
  expect(accepted(original)).toHaveLength(3);
  let r = reply(
    original,
    "Make that eight episodes instead of six. Only one round of revisions is included.",
  );
  expect(accepted(approveAvailable(r)).map((f) => f.quote)).toEqual([
    "Budget £1,200.",
  ]);
  for (const f of original.facts.slice(0, 2))
    r = change(r, f.id, { status: "Dismissed" });
  for (const check of [true, false]) {
    const copy = output(approveAvailable(r), check);
    expect(copy).toContain("eight episodes");
    expect(copy).toContain("one round");
    expect(copy).not.toMatch(/two rounds|Edit six/);
  }
});
it.each([
  "We no longer need the course catalog.",
  "We've decided against the course catalog.",
  "You can leave out the course catalog.",
  "Let's scrap the course catalog.",
  "The course catalog is no longer necessary.",
  "We changed our minds about the course catalog.",
])("withholds disputed work on %s", (answer) => {
  const r = reply(
    start("Add a course catalog. Add search. Budget £6,000."),
    answer,
  );
  expect(
    r.facts.find((f) => f.quote.includes("Add a course"))?.reopenedBy,
  ).toBe(1);
  for (const check of [true, false]) {
    const copy = output(approveAvailable(r), check);
    expect(copy).not.toMatch(/catalog/i);
    expect(copy).toContain("search");
    expect(copy).toContain("£6,000");
  }
});
it.each([
  ["Design four logos.", "Make that 3 logos."],
  ["Create three designs.", "Only two designs."],
  ["Deliver 10 posts per month.", "Make it eight posts monthly."],
  ["Produce a 90-second video.", "The video should be 2 minutes long."],
  ["Include 2 revisions.", "One round of changes only."],
  ["30% deposit required.", "Change the deposit to 40%."],
  ["50% due on delivery.", "60% due on delivery."],
  [
    "Free cancellation up to 48 hours before check-in.",
    "Cancellation requires 72 hours notice.",
  ],
])(
  "withholds incompatible terms even if both are marked confirmed: %s",
  (initial, answer) => {
    const base = start(initial + " Budget €800.");
    expect(accepted(base)).toHaveLength(2);
    const r = reply(base, answer);
    expect(r.facts[0].reopenedBy).toBe(1);
    const stale = {
      ...r,
      facts: r.facts.map((f) => ({ ...f, status: "Confirmed" as const })),
    };
    for (const check of [true, false]) {
      expect(output(stale, check)).not.toContain(initial);
      expect(output(stale, check)).not.toContain(answer);
      expect(output(stale, check)).toContain("€800");
    }
    const fixed = approveAvailable(
      change(r, r.facts[0].id, { status: "Dismissed" }),
    );
    expect(output(fixed)).toContain(answer);
  },
);
it.each([
  "That is no longer necessary.",
  "Let's scrap it.",
  "You can leave that out.",
  "We changed our minds about it.",
])("holds pronouns for clarification: %s", (text) => {
  const r = approveAvailable(reply(start("Add a gallery."), text));
  expect(accepted(r).map((f) => f.quote)).toEqual(["Add a gallery."]);
  expect(r.facts.at(-1)?.status).toBe("Unclear");
});
it("retains the named feature after an indirect removal", () => {
  const r = reply(
    start("Add a course catalog. Add search."),
    "We no longer need the course catalog but keep search.",
  );
  expect(accepted(r).map((f) => f.quote)).toEqual(["Add search."]);
});
it("keeps different revision subjects independent", () => {
  const r = reply(
    start("Two rounds of logo revisions. Three rounds of website revisions."),
    "One round of logo revisions.",
  );
  expect(accepted(r).map((f) => f.quote)).toEqual([
    "Three rounds of website revisions.",
  ]);
});
it("keeps equivalent durations and counts compatible", () => {
  const r = reply(
    start("Create twenty-five designs. Produce a 120-second video."),
    "Make that 25 designs. The video is two minutes long.",
  );
  expect(accepted(r)).toHaveLength(2);
});
it("protects the revision cap and split scope", () => {
  const r = start("Create 3 posters with two revisions each.");
  expect(accepted(r)).toHaveLength(2);
  expect(output(reply(r, "No more than one revision."))).toContain(
    "Create 3 posters",
  );
  expect(output(reply(r, "No more than one revision."))).not.toContain(
    "two revisions",
  );
  expect(output(start("No more than two revisions."))).not.toContain(
    "Exclusions",
  );
});
it("allows a single percentage to change without reopening other stages", () => {
  const r = reply(
    start("30% deposit. 40% due on approval. 30% due on delivery."),
    "Pay 35% on approval.",
  );
  expect(accepted(r).map((f) => f.quote)).toEqual([
    "30% deposit.",
    "30% due on delivery.",
  ]);
});
it("checks disputed quantities on restore and rejects edits dropping a number", () => {
  const r = start("Create six illustrations.");
  expect(accepted(reply(r, "Drop all illustrations."))).toHaveLength(0);
  expect(
    accepted(
      approveAvailable(change(r, r.facts[0].id, { task: "illustrations" })),
    ),
  ).toHaveLength(0);
});
it("keeps tentative payment and cancellation exceptions unconfirmed", () => {
  expect(
    accepted(
      start(
        "If approved, require a 25% deposit. Allow cancellation unless printing has started.",
      ),
    ),
  ).toHaveLength(0);
});

it.each([
  "lesson plans",
  "training manuals",
  "product mockups",
  "ceramic coasters",
])("replaces %s in both copies", (unit) => {
  const r = start("Create 6 " + unit + ". Budget £900.");
  expect(accepted(r)).toHaveLength(2);
  const next = reply(r, "Make that 10 " + unit + ".");
  const resolved = approveAvailable(
    change(next, r.facts[0].id, { status: "Dismissed" }),
  );
  for (const check of [false, true]) {
    expect(output(next, check)).not.toContain("6 " + unit);
    expect(output(resolved, check)).toContain("10 " + unit);
    expect(output(resolved, check)).toContain("£900");
  }
});
it("withholds an excessive payment schedule after replacing a deposit", () => {
  const r = start("Require a 30% deposit. 70% on delivery. Design 4 posters.");
  const next = approveAvailable(
    change(reply(r, "Change the deposit to 50%."), r.facts[0].id, {
      status: "Dismissed",
    }),
  );
  const fixed = approveAvailable(
    change(reply(next, "50% on delivery."), r.facts[1].id, {
      status: "Dismissed",
    }),
  );
  for (const check of [false, true]) {
    expect(output(next, check)).toContain("120%");
    expect(output(next, check)).not.toMatch(/50%|70%/);
    expect(output(next, check)).toContain("4 posters");
    expect(output(fixed, check).match(/50%/g)?.length).toBeGreaterThanOrEqual(
      2,
    );
  }
});
it("checks three milestones and allows exact decimal totals", () => {
  expect(
    output(start("30% deposit. 45% on approval. 35% on delivery.")),
  ).toContain("110%");
  expect(output(start("33.5% deposit. 66.5% on delivery."))).toContain("66.5%");
});
