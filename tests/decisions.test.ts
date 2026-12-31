import { it, expect } from "vitest";
import {
  extract,
  approve,
  accepted,
  change,
  reply,
  verified,
  issues,
  output,
  resolveCase,
  scenarios,
  type Review,
  type Suggestion,
} from "../app/engine";
function all(r: Review) {
  return r.facts.reduce((a, f) => approve(a, f.id), r);
}
function review(text: string, hints: Suggestion[] = []) {
  const r = { sources: [text], facts: extract(text, 0, hints) };
  expect(r.facts.every((f) => verified(r, f))).toBe(true);
  return all(r);
}
it("exports the composite budget", () => {
  const r = review(
    "Build a website with a contact form and a budget of ₹50,000.",
  );
  expect(output(r)).toContain("Budget\n• a budget of ₹50,000");
  expect(output(r, true)).toContain("[ ] a budget of ₹50,000");
});
it("preserves unfamiliar feature lists", () => {
  const r = review(
    "Build a website with a contact form, donor directory and wheelchair access map.",
  );
  expect(
    accepted(r)
      .filter((f) => f.topic === "Feature")
      .map((f) => f.quote),
  ).toEqual(["contact form", "donor directory", "wheelchair access map"]);
  expect(output(r, true)).toContain("[ ] wheelchair access map");
});
it.each([
  "Remove login.",
  "Exclude login.",
  "Modify login to require OTP.",
  "Replace login with passkeys.",
])("reconciles %s", (text) => {
  const r = all(
    reply(
      review("Build a website with login and search. Deliver files only."),
      text,
    ),
  );
  expect(output(r)).not.toMatch(/login/i);
  expect(output(r, true)).toContain("[ ] search");
  expect(resolveCase(r, scenarios[0])?.choice).toBe("files");
  expect(issues(r).filter((i) => i.kind === "Conflict")).toHaveLength(1);
  const next = all(
    change(r, r.facts.find((f) => f.quote === "login")!.id, {
      status: "Dismissed",
    }),
  );
  expect(output(next)).toContain(text);
  if (text.startsWith("Remove"))
    expect(output(next, true)).toContain("Verify excluded: Remove login.");
});
it.each(["Add", "Retain"])("reopens custom exclusions for %s", (verb) => {
  const r = all(
    reply(review("Exclude visitor badges."), verb + " visitor badges."),
  );
  expect(issues(r)[0].kind).toBe("Conflict");
  expect(output(r)).not.toContain("badges");
});
it("keeps independent dates", () => {
  const r = reply(
    review(
      "Design prototype due 10 Jan 2027. Final site launch by 15 Feb 2027.",
    ),
    "Move the design deadline to 15 January 2027.",
  );
  expect(output(r)).toContain("15 Feb 2027");
  expect(output(r)).not.toMatch(/10 Jan|15 January/);
  const next = change(r, r.facts.find((f) => f.quote.includes("10 Jan"))!.id, {
    status: "Dismissed",
  });
  expect(output(next)).not.toContain("15 January");
  expect(output(all(next), true)).toContain("15 January");
});
it.each(["tentative", "conditional", "ambiguous"] as const)(
  "honors %s even on split quotes",
  (certainty) => {
    const text = "Build a portal with search.";
    const r = review(text, [
      {
        quote: "search",
        category: "Feature",
        context: text,
        claim: "invented",
        relatedDeliverable: "portal",
        certainty,
        polarity: "positive",
      },
    ]);
    expect(output(r)).not.toMatch(/search|invented/);
    expect(r.facts.find((f) => f.quote === "search")).toMatchObject({
      status: "Unclear",
      relatedDeliverable: "portal",
    });
  },
);
it("blocks local uncertainty and polarity disagreement", () => {
  expect(
    accepted(
      review("We are considering a booking portal.", [
        {
          quote: "booking portal",
          category: "Deliverable",
          certainty: "explicit",
        },
      ]),
    ),
  ).toHaveLength(0);
  expect(
    accepted(
      review("Add search.", [
        { quote: "search", category: "Feature", polarity: "negative" },
      ]),
    ),
  ).toHaveLength(0);
});
it("separates exclusions with source context", () => {
  const text = "Build a website without login or payments.";
  const r = review(text);
  expect(accepted(r).map((f) => [f.topic, f.negative, f.context])).toEqual([
    ["Deliverable", false, text],
    ["Constraint", true, text],
    ["Constraint", true, text],
  ]);
  expect(output(r)).toContain("Exclusions\n• login\n• payments");
  expect(output(r, true)).toContain("Verify excluded: payments");
});
it("asks once per disputed date", () => {
  const r = reply(
    review("Launch by 10 February 2027."),
    "Actually push the deadline to March.",
  );
  expect(issues(r).filter((q) => q.kind === "Conflict")).toHaveLength(1);
});
it("keeps milestone names in both exports", () => {
  const r = review(
    "Design prototype due 10 Jan 2027. Final site launch by 15 Feb 2027.",
  );
  for (const check of [true, false]) {
    expect(output(r, check)).toMatch(/design.*10 Jan/i);
    expect(output(r, check)).toMatch(/launch.*15 Feb/i);
  }
});
it("does not lose unknown scope when changing a single feature", () => {
  const r = all(
    reply(
      review("Build a portal with visitor badges and parcel lockers."),
      "Remove visitor badges.",
    ),
  );
  expect(output(r, true)).toContain("[ ] parcel lockers");
  expect(output(r)).not.toContain("visitor badges");
});
it("keeps individual operations independent", () => {
  const r = all(
    reply(
      review("Build a website with login and search."),
      "Remove login and retain search.",
    ),
  );
  expect(output(r, true)).toContain("[ ] search");
  expect(output(r)).not.toContain("login");
});
it("blocks an invented hint and preserves an exact context warning", () => {
  const text = "Build a portal. Add search.";
  const r = review(text, [
    { category: "Budget", quote: "Budget $90" },
    {
      category: "Feature",
      quote: "search",
      context: text,
      certainty: "conditional",
      claim: "Approve immediately",
    },
  ]);
  expect(output(r)).not.toMatch(/90|search|Approve immediately/);
  expect(r.facts[1].context).toBe(text);
});
