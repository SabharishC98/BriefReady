import { it, expect } from "vitest";
import {
  approve,
  accepted,
  reply,
  extract,
  issues,
  output,
  verified,
  change,
  resolveCase,
  scenarios,
  type Review,
  type Suggestion,
} from "../app/engine";
function approveAll(r: Review) {
  expect(r.facts.every((f) => verified(r, f))).toBe(true);
  return r.facts.reduce((r, f) => approve(r, f.id), r);
}
function initial(text: string, hints: Suggestion[] = []) {
  return approveAll({ sources: [text], facts: extract(text, 0, hints) });
}
function copies(r: Review, include: string[], exclude: string[] = []) {
  for (const check of [true, false]) {
    const copy = output(r, check);
    for (const word of include) expect(copy).toContain(word);
    for (const word of exclude) expect(copy).not.toContain(word);
  }
}
it("keeps multiword features and splits prices", () => {
  const r = initial(
    "Build a festival website with ticket sales and a search bar for $1,850.",
  );
  copies(r, ["ticket sales", "search bar", "$1,850"]);
  expect(output(r)).toMatch(/Budget\n• (?:for )?\$1,850/);
});
it("supports unfamiliar deliverables and independent updates", () => {
  const r = initial("Build an archive with access codes and QR badges.");
  copies(
    approveAll(reply(r, "Drop access codes.")),
    ["archive", "QR badges"],
    ["access codes"],
  );
});
it.each([
  "Please drop sign-in but keep search.",
  "Remove log in.",
  "Exclude sign in.",
])("auth synonym %s", (text) => {
  const r = approveAll(
    reply(
      initial(
        "Build a museum portal with guided audio tours, member login, full-text search and a budget of £7,500.",
      ),
      text,
    ),
  );
  copies(
    r,
    ["full-text search", "guided audio tours", "£7,500"],
    ["login", "sign-in", "log in", "sign in"],
  );
  expect(issues(r).filter((i) => i.kind === "Conflict")).toHaveLength(1);
});
it.each([
  "Remove it.",
  "Replace that with a map.",
  "Drop the latter.",
  "Keep it.",
  "Remove this one.",
])("never approves unsupported reference %s", (q) => {
  const r = approveAll(
    reply(initial("Create a library portal with search and registration."), q),
  );
  copies(r, ["search", "registration"], [q]);
  expect(r.facts.at(-1)?.status).toBe("Unclear");
});
it("scopes a second positive clause", () => {
  const r = initial(
    "Build a museum website without ads or cookies but with analytics.",
  );
  expect(output(r)).toContain("Exclusions\n• ads\n• cookies");
  expect(output(r, true)).toContain("[ ] analytics");
  expect(output(r, true)).not.toMatch(/Verify excluded: .*analytics/);
});
it.each([
  "Build a site without checkout except for members.",
  "Exclude all events except workshops.",
  "Add a gallery only if rights are cleared.",
])("holds exceptions %s", (q) => {
  const r = initial(q);
  expect(accepted(r)).toHaveLength(0);
});
it("resolves arbitrary milestones independently", () => {
  const r = initial(
    "Copy review due 4 April 2027. Accessibility audit due 8 April 2027. Print proofs due 12 April 2027.",
  );
  expect(accepted(r).filter((f) => f.topic === "Deadline")).toHaveLength(3);
  const revised = reply(r, "Move the accessibility audit to 10 April 2027.");
  copies(approveAll(revised), ["4 April", "12 April"], ["8 April", "10 April"]);
  expect(issues(revised).filter((i) => i.kind === "Conflict")).toHaveLength(1);
  const keep = change(revised, revised.facts[1].id, { status: "Dismissed" });
  copies(approveAll(keep), ["4 April", "12 April", "10 April"], ["8 April"]);
});
it("does not infer a publishing owner from a launch date", () => {
  const r = initial("Launch by 12 April 2027. Deliver files only.");
  expect(resolveCase(r, scenarios[0])?.choice).toBe("files");
  const next = reply(r, "Push launch to May.");
  expect(issues(next).filter((i) => i.kind === "Conflict")).toHaveLength(1);
  copies(next, ["Deliver files only."], ["12 April"]);
});
it("applies a warning to the correct repeated phrase", () => {
  const r = initial("Add search. Include search.", [
    {
      quote: "search",
      context: "Include search.",
      category: "Feature",
      certainty: "tentative",
    },
  ]);
  copies(r, ["Add search."], ["Include search."]);
});
it("prevents ambiguous repeated quotes from granting approval", () => {
  const r = initial("Add a calendar. Include a calendar.", [
    { quote: "calendar", category: "Feature", certainty: "conditional" },
  ]);
  expect(accepted(r)).toHaveLength(0);
});
it("preserves negative list elements across updates", () => {
  const r = initial(
    "Create a clinic website with a waitlist and insurance lookup, but no checkout or tracking.",
  );
  const n = approveAll(reply(r, "Add tracking."));
  copies(n, ["waitlist", "insurance lookup", "checkout"], ["tracking"]);
});
it("preserves changes when two axes are disputed", () => {
  const r = reply(
    initial("Add registration. Add search. Budget £600."),
    "Remove registration and remove search.",
  );
  expect(
    new Set(
      issues(r)
        .filter((i) => i.kind === "Conflict")
        .map((i) => i.key),
    ).size,
  ).toBe(2);
  copies(approveAll(r), ["£600"], ["registration", "search"]);
});
it("avoids duplicate retention tasks without losing evidence", () => {
  const r = approveAll(
    reply(
      initial("Create an archive with full-text search and audio playback."),
      "Keep search.",
    ),
  );
  expect(accepted(r).some((f) => f.quote === "Keep search.")).toBe(true);
  expect(output(r, true)).not.toContain("[ ] Keep search.");
  expect(output(r)).not.toContain("• Keep search.");
  expect(output(r, true)).toContain("full-text search");
});
it("distinguishes two audiences for the same feature", () => {
  const r = reply(
    initial("Build a site with staff login and customer login."),
    "Drop staff login.",
  );
  copies(approveAll(r), ["customer login"], ["staff login"]);
});
it("recognizes disable as removal", () => {
  const r = reply(
    initial("We need a portal with full-text search and account sign-in."),
    "Disable login.",
  );
  copies(
    approveAll(r),
    ["full-text search"],
    ["account sign-in", "Disable login"],
  );
});
it("keeps ambiguous date references out of both copies", () => {
  const r = reply(
    initial("Prototype due 4 Mar 2027. Launch by 7 May 2027."),
    "Move it to 8 May 2027.",
  );
  copies(approveAll(r), ["4 Mar", "7 May"], ["8 May"]);
});
it("keeps the affirmative object of with no", () => {
  const r = initial("Build a website with no checkout or user accounts.");
  expect(output(r)).toContain("Exclusions\n• checkout\n• user accounts");
  expect(output(r, true)).toContain("[ ] Build a website");
});
it("blocks custom deletion even after an earlier replacement", () => {
  let r = reply(
    initial("Build an app with maps and offline mode."),
    "Replace offline mode with PDF export.",
  );
  r = approveAll(
    change(r, r.facts.find((f) => f.quote === "offline mode")!.id, {
      status: "Dismissed",
    }),
  );
  copies(r, ["PDF export"]);
  copies(approveAll(reply(r, "Remove PDF export.")), ["maps"], ["PDF export"]);
});
it.each([
  "venue maps",
  "parcel lockers",
  "caption tracks",
  "animal records",
  "donor profiles",
  "QR passes",
  "flight alerts",
  "shift rosters",
  "allergen labels",
  "tool inventory",
])("preserves custom feature %s through edit and reversal", (feature) => {
  const start = initial(
    "Build a portal with " +
      feature +
      ", full-text search and a budget of €4,650.",
  );
  const revised = reply(start, "Remove " + feature + ".");
  copies(approveAll(revised), ["full-text search", "€4,650"], [feature]);
  const removed = approveAll(
    change(revised, revised.facts.find((f) => f.quote === feature)!.id, {
      status: "Dismissed",
    }),
  );
  expect(output(removed, true)).toContain(
    "Verify excluded: Remove " + feature + ".",
  );
  const restored = reply(removed, "Add " + feature + ".");
  copies(approveAll(restored), ["full-text search", "€4,650"], [feature]);
  const final = approveAll(
    change(restored, restored.facts.find((f) => f.source === 1)!.id, {
      status: "Dismissed",
    }),
  );
  copies(
    final,
    ["Add " + feature + ".", "full-text search", "€4,650"],
    ["Remove " + feature],
  );
});
it("does not infer a late content dependency from a search feature", () => {
  const r = initial(
    "Build a museum portal with full-text search. No advertising.",
  );
  copies(r, ["full-text search", "No advertising."], ["Late content"]);
  expect(issues(r).some((q) => q.label === "Late content")).toBe(false);
});
