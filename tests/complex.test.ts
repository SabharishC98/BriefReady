import { expect, it } from "vitest";
import {
  extract,
  accepted,
  approve,
  reply,
  output,
  verified,
  change,
} from "../app/engine";
function all(text: string) {
  const r = { sources: [text], facts: extract(text) };
  expect(r.facts.every((f) => verified(r, f))).toBe(true);
  return r.facts.reduce((v, f) => approve(v, f.id), r);
}
it.each([
  "If the grant comes through, we need a mobile app.",
  "Unless the board signs off, we cannot launch.",
  "Subject to legal review, please add payments.",
  "Provided that funding arrives, launch by 8 July 2027.",
])("retains a leading condition %s", (t) => {
  expect(accepted(all(t))).toHaveLength(0);
});
it.each([
  "31 February 2027",
  "29 Feb 2027",
  "2027-04-31",
  "03/04/2027",
  "April 2027",
  "2027-13-06",
])("asks before accepting %s", (date) => {
  const r = all("Launch by " + date + ".");
  expect(accepted(r)).toHaveLength(0);
  expect(r.facts[0].topic).toBe("Deadline");
});
it.each(["29 Feb 2028", "2027-04-30", "March 10, 2027"])(
  "keeps valid dates %s",
  (date) => {
    expect(accepted(all("Launch by " + date + "."))).toHaveLength(1);
  },
);
it("uses list roles without approving numbering", () => {
  const r = all(
    "Requirements:\n1. Search\n2. Member login\nOptional:\n3. Push notifications\nOut of scope:\n4. Card payments",
  );
  expect(r.facts.map((f) => f.quote)).toEqual([
    "Search",
    "Member login",
    "Push notifications",
    "Card payments",
  ]);
  expect(output(r)).toContain("Exclusions\n• Card payments");
  expect(output(r, true)).not.toContain("Push notifications");
});
it("keeps unknown list decisions separate through removal", () => {
  const r = all(
    "Required:\n- Guided tours\n- Visitor passes\n\nNo tracking, ads or third-party cookies.",
  );
  expect(output(r)).toContain("Visitor passes");
  const revised = reply(r, "Remove visitor passes. Add ads.");
  expect(output(revised)).toContain("Guided tours");
  expect(output(revised)).toContain("third-party cookies");
  expect(output(revised)).not.toMatch(/Visitor passes|\bads\b/i);
});
it("keeps distinct milestones in a single sentence", () => {
  const r = all("Design due 7 March 2027 and launch by 1 April 2027.");
  const revised = reply(r, "Move the design deadline to 10 March 2027.");
  expect(output(revised, true)).toContain("1 April");
  expect(output(revised)).not.toContain("7 March");
});
it("preserves firm scope before a qualified addition", () => {
  const r = all(
    "Build a portal with search and maps, but only add chat if funding clears.",
  );
  expect(output(r, true)).toContain("[ ] maps");
  expect(output(r)).toContain("search");
  expect(output(r)).not.toContain("chat");
});
it("keeps a qualified list tail out of final scope", () => {
  const r = all("Build a website with search, a map and maybe online booking.");
  expect(output(r)).toContain("search");
  expect(output(r, true)).toContain("[ ] map");
  expect(output(r)).not.toContain("booking");
});
it("does not treat an ambiguous date revision as launch approval", () => {
  const r = reply(
    all("Launch by 9 November 2027. Deliver files only."),
    "Move launch to 03/04/2027.",
  );
  expect(output(r, true)).toContain("Deliver files only");
  expect(output(r)).not.toContain("9 November");
  expect(output(r)).not.toContain("03/04");
});
it.each([
  "Assuming the board agrees, we need a dashboard.",
  "Pending approval, please build a shop.",
  "If the grant clears, add maps and maybe a login.",
])("does not unlock conditional scope %s", (s) => {
  expect(accepted(all(s))).toHaveLength(0);
});
it("keeps unbulleted list exclusions and optional headings until a blank line", () => {
  const r = all(
    "Optional:\nAdd chat.\nInclude maps.\n\nOut of scope:\nSearch\nRegistration\n\nAdd a gallery.",
  );
  expect(output(r)).not.toContain("maps");
  expect(output(r)).toContain("Exclusions\n• Search\n• Registration");
  expect(output(r, true)).toContain("[ ] Add a gallery.");
});
it("keeps an inline optional list separate from following firm scope", () => {
  const r = all("Optional: chat and analytics. Required: search and maps.");
  expect(output(r)).not.toContain("analytics");
  expect(output(r)).toContain("search");
});
it("invalid dates cannot become valid through sub-quote evidence", () => {
  const r = all("Build a site with booking by 31 June 2027.");
  expect(output(r)).not.toContain("31 June");
});
it("separates a budget from explicitly excluded costs", () => {
  const r = all("Budget ₹70,000 excluding hosting.");
  expect(output(r)).toContain("Budget\n• Budget ₹70,000");
  expect(output(r, true)).toContain("Verify excluded: hosting");
});
it("keeps inline scope lists independent when only one item changes", () => {
  const r = all(
    "Required: search and maps. Optional: sharing. Excluded: checkout.",
  );
  const updated = reply(r, "Remove search.");
  expect(output(updated, true)).toContain("[ ] maps");
  expect(output(updated)).not.toMatch(/search|sharing/);
  expect(output(updated, true)).toContain("Verify excluded: checkout");
});
it("keeps priced features independent from the project budget", () => {
  const r = all(
    "Build a website with event registration (€500), maps and parking info. Budget €3,000.",
  );
  expect(output(r)).toContain(
    "Pages and functionality\n• event registration (€500)",
  );
  expect(output(r, true)).toContain("[ ] Budget €3,000.");
});
it("separates a valid milestone from an invalid neighbour", () => {
  const r = all("Launch by 31 April 2027 and handover by 1 May 2027.");
  expect(output(r, true)).toContain("1 May");
  expect(output(r)).not.toContain("31 April");
});
it("keeps conditional list items from becoming firm requirements", () => {
  const r = all("Required: chat and payments if the board agrees.");
  expect(accepted(r)).toHaveLength(0);
});

it.each(["booking", "registration"])(
  "keeps %s independent of deposit thresholds",
  (feature) => {
    const r = all(
      "Build a " +
        feature +
        " site for our pottery studio. Include online " +
        feature +
        " but no deposits unless the workshop costs over £100. We can spend £2,400 including VAT. Launch by 14 May only if photos arrive by 1 May.",
    );
    expect(accepted(r).map((f) => f.quote)).toContain(
      "Include online " + feature,
    );
    expect(r.facts.find((f) => f.quote.includes("£100"))?.topic).toBe(
      "Constraint",
    );
    for (const c of [true, false]) {
      expect(output(r, c)).toContain("£2,400");
      expect(output(r, c)).not.toMatch(/£100|14 May|Other —/);
    }
  },
);
it("omits speculative gaps but retains a single conflict reference", () => {
  const r = all("Add search. Add registration. Budget £800.");
  expect(output(r)).not.toContain("OPEN DECISIONS");
  for (const c of [true, false]) {
    const text = output(reply(r, "Remove registration."), c);
    expect(text).toContain("Reply 1");
    expect(text).not.toMatch(/Style|Handover|registration/i);
  }
});
it("does not strip tentative language before a restriction", () => {
  expect(
    accepted(all("Maybe include booking but no deposits unless confirmed.")),
  ).toHaveLength(0);
});

it.each([
  "Remove event registration and route maps.",
  "Drop route maps and event registration.",
  "Do not include event registration or route maps.",
])("reopens every listed removal: %s", (text) => {
  const r = reply(
    all("Add event registration. Add route maps. Add parking permits."),
    text,
  );
  for (const check of [false, true]) {
    expect(output(r, check)).not.toMatch(/route maps|event registration/i);
    expect(output(r, check)).toContain("parking permits");
  }
});
it("preserves newsletter signup as one requirement", () => {
  const r = all("Add newsletter signup. Add analytics.");
  expect(accepted(r).map((f) => f.quote)).toContain("Add newsletter signup.");
});
it("keeps hosting separate from launch obligations", () => {
  const r = reply(
    all("Deliver files only. No hosting."),
    "You must launch the site.",
  );
  expect(output(r)).toContain("No hosting.");
  expect(output(r)).not.toContain("Deliver files only.");
});
it("does not turn a date confirmation into a second task", () => {
  const r = reply(
    all("Cover design due 3 June 2027."),
    "Keep the cover design date.",
  );
  const v = r.facts.reduce((v, f) => approve(v, f.id), r);
  expect(output(v, true)).not.toContain("Keep the cover");
  expect(output(v, true)).toContain("3 June");
});

it("keeps full-text search under functionality", () => {
  expect(output(all("Add full-text search."))).toContain(
    "Pages and functionality\n• Add full-text search.",
  );
});
it("distinguishes using existing hosting from providing it", () => {
  const r = all("No hosting.");
  expect(output(reply(r, "Launch on our existing hosting."))).toContain(
    "No hosting.",
  );
  expect(output(reply(r, "You must host the site."))).not.toContain(
    "No hosting.",
  );
});
