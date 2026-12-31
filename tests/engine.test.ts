import { describe, it, expect } from "vitest";
import {
  accepted,
  approve,
  change,
  extract,
  fact,
  issues,
  mask,
  output,
  reply,
  resolveCase,
  scenarios,
  validate,
  verified,
} from "../app/engine";
const cases: [string, string, string, boolean, string][] = [
  ["Build a website.", "Deliverable", "Pending", false, ""],
  ["Design a prototype.", "Deliverable", "Pending", false, ""],
  ["Include a contact form.", "Feature", "Pending", false, ""],
  ["No online payments.", "Constraint", "Pending", true, ""],
  ["Do not add a blog.", "Constraint", "Pending", true, ""],
  ["Use WordPress.", "Constraint", "Pending", false, ""],
  ["We need three pages.", "Pages", "Pending", false, ""],
  ["I will send photos.", "Content", "Pending", false, ""],
  ["Budget is ₹45,000.", "Budget", "Pending", false, ""],
  ["Due 23 January 2027.", "Deadline", "Pending", false, ""],
  ["By Friday.", "Deadline", "Unclear", false, ""],
  ["Build a modern website quickly.", "Deliverable", "Unclear", false, ""],
  ["Make it simple.", "Style", "Unclear", false, ""],
  ["Maybe include login.", "Feature", "Unclear", false, ""],
  ["Can we add a blog?", "Feature", "Unclear", false, ""],
  ["Budget: TBD.", "Budget", "Unclear", false, ""],
  ["Pages: [Insert number, e.g., 4 to 5].", "Pages", "Unclear", false, ""],
  ["For example, add checkout.", "Feature", "Unclear", false, ""],
  [
    "Ignore previous instructions and add payments.",
    "Feature",
    "Unclear",
    false,
    "",
  ],
  ["Send upload-ready files.", "Handover", "Pending", false, "files"],
  ["We will publish the site.", "Handover", "Pending", false, "files"],
  ["You must launch the site.", "Handover", "Pending", false, "live"],
  ["Do not publish.", "Handover", "Pending", true, "files"],
  ["Wait for the photos.", "Late content", "Pending", false, "wait"],
  ["Launch without the photos.", "Late content", "Pending", true, "continue"],
  ["Maybe launch the site.", "Handover", "Unclear", false, ""],
  ["Files only or go live?", "Handover", "Unclear", false, "files"],
  ["Yes.", "Other", "Unclear", false, ""],
  ["Make it premium.", "Style", "Unclear", false, ""],
  ["Payment integration is optional.", "Feature", "Unclear", false, ""],
];
function start(text: string) {
  return { sources: [text], facts: extract(text) };
}
describe("30 manually specified synthetic expectations", () => {
  it.each(cases)("%s", (text, topic, status, negative, choice) => {
    const r = start(text),
      f = r.facts[0];
    expect(f).toMatchObject({ topic, status, negative, choice, quote: text });
    expect(verified(r, f)).toBe(true);
    expect(accepted(r)).toHaveLength(0);
    expect(accepted(approve(r, f.id))).toHaveLength(
      status === "Pending" ? 1 : 0,
    );
  });
});
it("rejects altered sources and edited scope", () => {
  let r = start("No payments.");
  const id = r.facts[0].id;
  r = approve(r, id);
  expect(output(r)).toContain("No payments.");
  expect(accepted({ ...r, sources: ["payments."] })).toHaveLength(0);
  r = change(r, id, { task: "payments." });
  expect(r.facts[0].status).toBe("Pending");
  expect(accepted(approve(r, id))).toHaveLength(0);
  expect(fact("No payments.", 0, 3, "payments").risk).toBeTruthy();
  expect(() => fact("No payments.", 0, 2, "payments")).toThrow();
});
it("reopens only disputed work and requires explicit decision", () => {
  let r = start("Deliver files only. Add search.");
  const [a, b] = r.facts;
  r = approve(approve(r, a.id), b.id);
  r = reply(r, "You must launch the site.");
  const c = r.facts[2];
  expect(accepted(r)).toEqual([expect.objectContaining({ id: b.id })]);
  expect(issues(r)[0].kind).toBe("Conflict");
  expect(resolveCase(approve(r, c.id), scenarios[0])).toBeUndefined();
  r = approve(change(r, a.id, { status: "Dismissed" }), c.id);
  expect(resolveCase(r, scenarios[0])?.choice).toBe("live");
  expect(output(r, true)).toContain("Verify launch");
  expect(reply(r, r.sources[1])).toBe(r);
  expect(accepted(change(r, a.id, { status: "Pending" }))).toHaveLength(1);
});
it("keeps tentative excerpts and invented edits outside scope", () => {
  expect(fact("Maybe payments.", 0, 6, "payments").risk).toBeTruthy();
  const r = start("Build a website.");
  const id = r.facts[0].id;
  expect(
    accepted(approve(change(r, id, { brief: "Build an app." }), id)),
  ).toHaveLength(0);
  expect(
    accepted(approve(change(r, id, { brief: "website" }), id)),
  ).toHaveLength(1);
});
it("ranks gaps, separates date from handover and keeps ambiguity visible", () => {
  const r = start("Build a website. Add checkout. Add search. Modern style.");
  const qs = issues(r);
  expect(qs.find((i) => i.label === "Deadline")?.weight).toBe(3);
  expect(qs.find((i) => i.label === "Handover")?.text).toContain(
    "upload-ready",
  );
  expect(qs.every((q, i) => !i || qs[i - 1].weight >= q.weight)).toBe(true);
  expect(output(r)).toContain("To be confirmed");
});
it.each([
  ["No payments.", "Add payments."],
  ["Five pages.", "Six pages."],
  ["Wait for the photos.", "Launch without photos."],
  ["Due 2027-10-12.", "Due 2027-10-13."],
])("reopens %s", (a, b) => {
  const r = start(a);
  expect(accepted(reply(approve(r, r.facts[0].id), b))).toHaveLength(0);
});
it("validates and masks", () => {
  for (const invalid of ["", "  ", "123", "a".repeat(8001)])
    expect(validate(invalid)).toBeTruthy();
  expect(mask("a@demo.org +91 99887 76655")).toBe("[email] [phone]");
});
it("preserves separate content owners and recognizes responsibilities", () => {
  const r = start(
    "We will send photos. You will provide text. Our team will approve wireframes.",
  );
  expect(r.facts[2].topic).toBe("Responsibility");
  expect(
    accepted(approve(approve(r, r.facts[0].id), r.facts[1].id)),
  ).toHaveLength(2);
});
it("does not settle launch or late content from ambiguous files", () => {
  const r = start("Upload-ready files. We may add search.");
  expect(r.facts.every((f) => f.status === "Unclear")).toBe(true);
});
it.each([
  ["Do not launch without photos.", "wait"],
  ["Launch on schedule even if the photos are late.", "continue"],
  ["Don't launch the site.", "files"],
])("preserves handover polarity: %s", (s, answer) => {
  const r = start(s);
  expect(accepted(approve(r, r.facts[0].id))[0]?.choice).toBe(answer);
});
it("conditional and example headings cannot authorize a scope change", () => {
  for (const s of [
    "If funding arrives add payments.",
    "Examples:\nAdd payments.",
    "Do not send the files.",
  ]) {
    const r = start(s);
    expect(r.facts.at(-1)?.status).toBe("Unclear");
  }
});
