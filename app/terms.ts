// Compare commercial terms without rewriting the original evidence.
const words = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
  "twenty",
  "thirty",
  "forty",
  "fifty",
  "sixty",
  "seventy",
  "eighty",
  "ninety",
];
const number =
  "(?:\\d+(?:\\.\\d+)?|(?:" +
  words.slice(20).join("|") +
  ")[ -](?:" +
  words.slice(1, 10).join("|") +
  ")|" +
  words.join("|") +
  ")";
function numeric(s: string): number {
  if (/[ -]/.test(s))
    return s.split(/[ -]/).reduce((total, part) => total + numeric(part), 0);
  const i = words.indexOf(s);
  return i < 0 ? Number(s) : i <= 20 ? i : (i - 18) * 10;
}
const countRe = new RegExp(
  "\\b(" +
    number +
    ")[ -]+(?:(?:podcast|social media|social|blog|monthly|weekly|short|logo|graphic|video|design|instagram|youtube|original|edited|individual|additional|free|included) +){0,3}(lesson plans?|training manuals?|product mockups?|workbooks?|worksheets?|modules?|templates?|guides?|brochures?|slides?|episodes?|posters?|flyers?|thumbnails?|designs?|logos?|concepts?|posts?|videos?|clips?|reels?|articles?|newsletters?|illustrations?|banners?|photos?|images?|edits?|rounds?(?: of (?:changes|edits|revisions?|feedback))?|revisions?|revision rounds?)\\b",
  "gi",
);
const updatedCount = new RegExp(
  "\\b(lesson plans?|training manuals?|product mockups?|workbooks?|worksheets?|modules?|templates?|guides?|brochures?|slides?|episodes?|posters?|flyers?|thumbnails?|designs?|logos?|concepts?|posts?|videos?|clips?|reels?|articles?|newsletters?|illustrations?|banners?|photos?|images?|revision rounds?|rounds? of revisions?|revisions?) (?:from " +
    number +
    " )?(?:to|at|is now|are now) (" +
    number +
    ")\\b",
  "i",
);
const durationRe = new RegExp(
  "\\b(" + number + ")[ -]*(seconds?|secs?|minutes?|mins?|hours?|hrs?)\\b",
  "i",
);
export type Term = {
  key: string;
  label: string;
  value: string;
  scope?: string;
  kind: "Constraint" | "Deliverable";
};
const commercial =
  /\b(?:deposits?|down payment|upfront|up front|advance payment|balance|instalments?|installments?|milestone payment|payment terms?|cancell?ations?|cancell?ing|refunds?|non-refundable)\b/;
const paymentStage =
  /\b(?:on|at|upon|after|before)\s+(?:the )?(?:signing|approval|delivery|completion|handover|launch|kickoff|sign-off|acceptance|design approval|booking)\b/;
export function terms(quote: string): Term[] {
  const s = quote
    .toLowerCase()
    .replace(/[.!?]+$/, "")
    .trim();
  const result: Term[] = [];
  const push = (
    key: string,
    label: string,
    value: string,
    kind: Term["kind"] = "Constraint",
  ) => result.push({ key, label, value, kind });
  const time = s.match(durationRe);
  const percent = /\b\d+(?:\.\d+)?\s*%/.test(s);
  const stage = s.match(paymentStage)?.[0];
  if (commercial.test(s) || (percent && stage)) {
    if (/\bcancel/.test(s)) push("cancellation", "Cancellation terms", s);
    else if (
      /\b(?:deposits?|down payment|upfront|up front|advance payment)\b/.test(s)
    )
      push("deposit", "Deposit rule", s);
    else if (/\b(?:refunds?|non-refundable)\b/.test(s))
      push("refund", "Refund policy", s);
    else if (
      percent ||
      /\b(?:balance|instalments?|installments?|milestone payment|payment terms?)\b/.test(
        s,
      )
    ) {
      const name = /\b(?:balance|remaining|final payment)\b/.test(s)
        ? "balance"
        : stage?.replace(/^(?:on|at|upon|after|before) (?:the )?/, "") ||
          "balance";
      push(
        name === "signing" || name === "booking" || name === "kickoff"
          ? "deposit"
          : "payment " +
              (name === "delivery" ||
              name === "completion" ||
              name === "handover"
                ? "balance"
                : name),
        "Payment milestone",
        s,
      );
    }
  }
  if (
    time &&
    /\b(?:videos?|clips?|reels?|episodes?|podcasts?|films?|runtime|duration|trailers?|animations?|long|length|running time|shorten (?:it )?to|cut (?:it )?to|make (?:it|that))\b/.test(
      s,
    ) &&
    !/\b(?:within|notice|before|after|turnaround|deadline)\b/.test(s)
  ) {
    const factor = time[2].startsWith("m") ? 60 : /^h/.test(time[2]) ? 3600 : 1;
    push("duration", "Duration", String(numeric(time[1]) * factor));
  }
  // In "eight episodes instead of six episodes" the second number is
  // historical evidence, not a second promised quantity.
  const current = s.split(/\s+instead of\s+/)[0];
  const changed = current.match(updatedCount);
  const counts = changed
    ? [[changed[0], changed[2], changed[1]]]
    : [...current.matchAll(countRe)];
  for (const m of counts) {
    const revision = /round|revision/.test(m[2]);
    const unit = m[2].replace(/s$/, "");
    const cadence =
      s.match(
        /\b(?:per |each |a |every )?(month|week|day|year)(?:ly)?\b/,
      )?.[1] || "";
    const label = unit[0].toUpperCase() + unit.slice(1) + " count";
    const value =
      numeric(m[1]) +
      ":" +
      cadence +
      ":" +
      (s.match(
        /\b(?:up to|no more than|no less than|at least|at most|minimum|maximum)\b/,
      )?.[0] || "");
    const scope = revision
      ? s.match(
          /\b(logo|website|brochure|video|poster|branding|copy|design|animation)\b/,
        )?.[1]
      : "";
    push(
      revision ? "revisions" : "count " + unit,
      revision ? "Revision allowance" : label,
      value,
      revision ? "Constraint" : "Deliverable",
    );
    if (scope) result[result.length - 1].scope = scope;
  }
  if (
    !result.some((t) => t.key === "revisions") &&
    /\b(?:unlimited|no|without|zero|one more|remove|drop|scrap|exclude) (?:all |further |more )?(?:rounds? of )?revisions?\b/.test(
      s,
    )
  )
    push("revisions", "Revision allowance", s);
  if (
    !result.length &&
    /^(?:please )?(?:create|design|deliver|write|produce|make|prepare|print|supply|provide|change|increase|reduce|we need)\b/.test(
      s,
    )
  ) {
    const qty = customQuantity(s);
    if (qty)
      push(
        "count " + qty.unit,
        "Deliverable count",
        String(qty.count),
        "Deliverable",
      );
  }
  return result;
}

const prefix =
  /^(?:(?:actually|please)[,\s]+)*(?:(?:we|i|you|they|the client)(?:['’]ve| have)?\s+)?(?:no longer (?:need|want|require)|(?:have |had )?decided against|(?:can |should )?leave out|(?:let['’]s )?scrap|(?:do not|don['’]t) (?:want|need|require|include)|(?:have )?changed (?:our|my|their) minds? about)\s+(.+)$/i;
export function removalTarget(s: string) {
  const q = s.trim().replace(/[.!?]+$/, "");
  return (
    q.match(prefix)?.[1] ||
    q.match(
      /^(.+?) (?:is|are) no longer (?:needed|required|necessary|wanted|in scope)$/i,
    )?.[1] ||
    q.match(/^(?:you can |please )?leave (.+?) out$/i)?.[1] ||
    ""
  );
}
export function ambiguousRemoval(s: string) {
  return /\bchanged (?:our|my|their) minds? about\b/i.test(s);
}

// Match the same unfamiliar plural noun phrase across successive messages.
// Do not infer what a bare number refers to or match unrelated deliverables.
const customCount = new RegExp(
  "\\b(" +
    number +
    ") +((?:[a-z-]+ +){0,2}?[a-z-]{2,}s)\\b(?=[,.!?]|$| (?:per|each|instead|for|by|and|with)\\b)",
  "i",
);
export function customQuantity(text: string) {
  const m = text.toLowerCase().match(customCount);
  if (
    !m ||
    /\b(?:pages|screens|days|weeks|months|years|hours|minutes|seconds|dollars|euros|pounds|and|or|to|of|in|for|by)\b/.test(
      m[2],
    )
  )
    return;
  return { unit: m[2], count: numeric(m[1]) };
}

export function paymentShare(text: string) {
  const s = text
    .toLowerCase()
    .split(/\s+instead of\s+/)[0]
    .replace(/\bfrom \d+(?:\.\d+)?\s*% to /g, "");
  if (/\b(?:discount|tax|vat|interest|late fee|cancellation fee)\b/.test(s))
    return 0;
  return [...s.matchAll(/(\d+(?:\.\d+)?)\s*%/g)].reduce(
    (sum, m) => sum + Number(m[1]),
    0,
  );
}
