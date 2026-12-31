import { it, expect } from "vitest";
import * as engine from "../app/engine";
const start = (text: string) => ({
  sources: [text],
  facts: engine.extract(text),
});
function all(text: string) {
  const r = start(text);
  return r.facts.reduce((r, f) => engine.approve(r, f.id), r);
}
it.each(["Launch without photos.", "Do not launch without photos."])(
  "exports a late-content rule as an acceptance decision: %s",
  (text) => {
    const r = all(text);
    expect(engine.output(r)).toContain("Content & responsibilities\n• " + text);
    expect(engine.output(r, true)).not.toContain("Verify excluded");
    expect(engine.output(r, true)).toContain("If content is late");
  },
);
it("does not settle who publishes from an exclusion alone", () => {
  const r = all("Build a website. No hosting.");
  expect(engine.resolveCase(r, engine.scenarios[0])).toBeUndefined();
  expect(engine.issues(r).map((q) => q.label)).toContain("Handover");
});
it("does not infer that the client publishes on files only", () => {
  expect(engine.scenarios[0].options[0][3]).not.toContain(
    "The client publishes",
  );
});
it("does not send irrelevant page or site questions to a print designer", () => {
  const r = all("Design a logo for a theatre.");
  expect(
    engine
      .issues(r)
      .map((i) => i.text)
      .join(" "),
  ).not.toMatch(/page|site|visitor|launch/i);
});
it("uses an appropriate handover comparison for print and app requests", () => {
  for (const t of [
    "Design a logo for our theatre.",
    "Build a mobile app for commuters.",
  ]) {
    const choices = engine.scenariosFor(start(t));
    expect(choices.length).toBeGreaterThan(0);
    expect(JSON.stringify(choices)).not.toMatch(
      /website|site is offline|photos/i,
    );
  }
});
it("records precisely which approvals a reply reopened", () => {
  const r = engine.reply(
    all("Add search. Add registration. Budget £800."),
    "Remove registration.",
  );
  expect(r.facts.filter((f) => f.reopenedBy === 1).map((f) => f.quote)).toEqual(
    ["Add registration."],
  );
  expect(engine.accepted(r).map((f) => f.quote)).toEqual([
    "Add search.",
    "Budget £800.",
  ]);
});
it("copies a traceable source record without pending or superseded claims", () => {
  const r = engine.reply(
    all("Add search. Add registration."),
    "Remove registration. Maybe add maps.",
  );
  const text = engine.receipts(r);
  expect(text).toContain("Request · line 1 · column 1");
  expect(text).toContain("Add search.");
  expect(text).not.toMatch(/registration|maps/);
});
it.each([
  [
    "Design a logo for the theatre.",
    "Deliver final artwork only.",
    "Include editable files.",
    "exports",
    "editable",
  ],
  [
    "Build a mobile app for runners.",
    "Deliver the installable build only.",
    "Publish to the app stores.",
    "build",
    "store",
  ],
])(
  "resolves and reopens project-specific handover for %s",
  (request, first, second, a, b) => {
    const r = all(request + " " + first);
    const scenario = engine.scenariosFor(r)[0];
    expect(engine.resolveCase(r, scenario)?.choice).toBe(a);
    const revised = engine.reply(r, second);
    expect(engine.resolveCase(revised, scenario)).toBeUndefined();
    const next = engine.change(revised, r.facts.at(-1)!.id, {
      status: "Dismissed",
    });
    expect(
      engine.resolveCase(engine.approve(next, next.facts.at(-1)!.id), scenario)
        ?.choice,
    ).toBe(b);
  },
);
