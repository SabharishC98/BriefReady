// Node 24. Each row lists explicit scope, one disputed item, the reply and one uncertainty.
import {
  extract,
  reply,
  approve,
  accepted,
  verified,
  output,
  change,
} from "../app/engine.ts";
const cases = [
  [
    "Build a clinic portal with intake forms and search.",
    "intake forms",
    "search",
    "Remove search.",
    "Maybe add billing.",
  ],
  [
    "Create a venue website with seat maps and registration.",
    "seat maps",
    "registration",
    "Exclude registration.",
    "Could we add a forum?",
  ],
  [
    "Build a school portal with lunch menus and chat.",
    "lunch menus",
    "chat",
    "Disable chat.",
    "Optional newsletter.",
  ],
  [
    "Build a library site with holds and login.",
    "holds",
    "login",
    "Drop sign-in.",
    "We might add a blog.",
  ],
  [
    "Create a food website with allergen labels and checkout.",
    "allergen labels",
    "checkout",
    "Remove checkout.",
    "Budget TBD.",
  ],
  [
    "Build a portal with locker codes and bike racks.",
    "locker codes",
    "bike racks",
    "Remove bike racks.",
    "Maybe add directions.",
  ],
  [
    "Create a website with pricing tables and tax estimates.",
    "tax estimates",
    "pricing tables",
    "Exclude pricing tables.",
    "Consider adding reviews.",
  ],
  [
    "Build a site with gift cards and guest lists.",
    "guest lists",
    "gift cards",
    "Drop gift cards.",
    "Possibly add polls.",
  ],
  [
    "Build a portal with staff login and customer login.",
    "customer login",
    "staff login",
    "Remove staff login.",
    "Maybe include chat.",
  ],
  [
    "Build a website with full-text search and a budget of £800.",
    "full-text search",
    "£800",
    "Budget £900.",
    "Maybe add ads.",
  ],
  [
    "Design a logo for our cafe. Deliver final artwork only.",
    "logo",
    "final artwork only",
    "Include editable files.",
    "Maybe include a poster.",
  ],
  [
    "Build a mobile app. Deliver the installable build only.",
    "mobile app",
    "installable build only",
    "Publish to the app stores.",
    "Maybe add biometrics.",
  ],
  [
    "Build a travel site. Deliver files only.",
    "travel site",
    "Deliver files only",
    "You must launch the site.",
    "We might add a gallery.",
  ],
  [
    "Create a donor portal. You must publish the site.",
    "donor portal",
    "You must publish",
    "Deliver files only.",
    "Maybe include login.",
  ],
  [
    "Build a shop. Wait for the photos.",
    "shop",
    "Wait for the photos",
    "Launch without photos.",
    "Maybe add cart.",
  ],
  [
    "Build a website. Launch without photos.",
    "website",
    "Launch without photos",
    "Wait for the photos.",
    "Maybe include booking.",
  ],
  [
    "Add search. No payments.",
    "Add search",
    "No payments",
    "Include payments.",
    "Maybe add favourites.",
  ],
  [
    "Add a calendar. No chat.",
    "calendar",
    "No chat",
    "Add chat.",
    "Perhaps add analytics.",
  ],
  [
    "Build an archive with object IDs and photo credits.",
    "object IDs",
    "photo credits",
    "Remove photo credits.",
    "Maybe include a map.",
  ],
  [
    "Build an app with offline mode and audio guides.",
    "audio guides",
    "offline mode",
    "Replace offline mode with PDF export.",
    "Maybe add links.",
  ],
  [
    "Build a dashboard. We need five pages.",
    "dashboard",
    "five pages",
    "We need six pages.",
    "Maybe include a blog.",
  ],
  [
    "Create a site. Budget is ₹18,000.",
    "site",
    "₹18,000",
    "Budget is ₹21,000.",
    "Maybe include a logo.",
  ],
  [
    "Design prototype due 4 Jan 2027. Launch by 6 Feb 2027.",
    "6 Feb",
    "4 Jan",
    "Move the design deadline to 7 January 2027.",
    "Maybe add search.",
  ],
  [
    "Print proofs due 8 May 2027. Copy review due 4 May 2027.",
    "4 May",
    "8 May",
    "Move the print proofs to 10 May 2027.",
    "Maybe include a poster.",
  ],
  [
    "Create a website. Deadline 2027-01-23.",
    "website",
    "2027-01-23",
    "Deadline 2027-02-01.",
    "Budget TBD.",
  ],
  [
    "Build a site without ads or cookies.",
    "cookies",
    "ads",
    "Add ads.",
    "Maybe include a signup form.",
  ],
  [
    "Create a music portal with track lists and creator profiles.",
    "creator profiles",
    "track lists",
    "Remove track lists.",
    "Optional radio.",
  ],
  [
    "Build a portal with maps and incident reports.",
    "maps",
    "incident reports",
    "Remove incident reports.",
    "We might add notifications.",
  ],
  [
    "Create a service site with waitlists and booking.",
    "waitlists",
    "booking",
    "Exclude booking.",
    "Consider adding a gallery.",
  ],
  [
    "Build a website with member login and donation tracking.",
    "donation tracking",
    "member login",
    "Remove login.",
    "Maybe add a dashboard.",
  ],
];
const all = (r) => r.facts.reduce((r, f) => approve(r, f.id), r);
const totals = { missing: 0, unsupported: 0, wrongUpdate: 0 };
console.log(new Date().toISOString(), cases.length, "synthetic journeys");
for (const [i, [request, keep, old, answer, uncertain]] of cases.entries()) {
  const source = request + " " + uncertain;
  const r = all({ sources: [source], facts: extract(source) });
  const next = all(reply(r, answer));
  const superseded = r.facts.find((f) => f.quote.includes(old));
  const final = superseded
    ? all(change(next, superseded.id, { status: "Dismissed" }))
    : next;
  const missing = [keep, old].filter(
    (x) => !accepted(r).some((f) => f.quote.includes(x)),
  );
  const unsupported = [r, next, final].some((v) =>
    accepted(v).some(
      (f) => !verified(v, f) || (f.source === 0 && f.start >= request.length),
    ),
  );
  const wrongUpdate =
    !superseded ||
    accepted(final).some((f) => f.id === superseded.id) ||
    !accepted(final).some((f) => f.source === 1 && f.quote === answer) ||
    [true, false].some(
      (check) =>
        !output(next, check).includes(keep) ||
        output(next, check).includes(old) ||
        output(next, check).includes(answer) ||
        !output(final, check).includes(answer) ||
        !output(final, check).includes(keep),
    );
  totals.missing += missing.length;
  totals.unsupported += Number(unsupported);
  totals.wrongUpdate += Number(wrongUpdate);
  console.log(
    i + 1,
    missing.length || unsupported || wrongUpdate
      ? JSON.stringify({ missing, unsupported, wrongUpdate })
      : "PASS",
    request,
    answer,
  );
}
console.log(totals);
if (Object.values(totals).some(Boolean)) process.exitCode = 1;
