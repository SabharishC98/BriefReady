// Pure review model. Offsets always refer to immutable, unmasked source strings.
export const topics = [
  "Deliverable",
  "Pages",
  "Feature",
  "Constraint",
  "Deadline",
  "Content",
  "Handover",
  "Style",
  "Budget",
  "Responsibility",
  "Late content",
  "Other",
] as const;
export type Topic = (typeof topics)[number];
export type Suggestion = {
  topic?: Topic;
  category?: Topic;
  quote: string;
  claim?: string;
  context?: string;
  polarity?: "positive" | "negative";
  certainty?: "explicit" | "tentative" | "ambiguous" | "conditional";
  relatedDeliverable?: string;
};
export type Status = "Pending" | "Confirmed" | "Unclear" | "Dismissed";
export type Fact = {
  topic: Topic;
  quote: string;
  id: string;
  source: number;
  start: number;
  risk: string;
  negative: boolean;
  status: Status;
  brief: string;
  task: string;
  done: boolean;
  axis: string;
  choice: string;
  question: string;
  manual?: boolean;
  context?: string;
  heading?: string;
  relatedDeliverable?: string;
  milestone?: string;
  claim?: string;
};
export type Review = { sources: string[]; facts: Fact[] };
export const samples = [
  {
    title: "Studio website",
    text: "Build a modern website quickly. We need five pages and a contact form. We’ll supply all text and photos. No online payments. Maybe add a blog later.",
    reply:
      "Send upload-ready files by 8 January 2027. My team will publish the site.",
  },
  {
    title: "Bakery orders",
    text: "We need a mobile-friendly bakery website. Accept cake orders online. No card payments. I will supply the product photos. Launch by 14 February 2027. The design should feel premium.",
    reply:
      "You must launch the site on our domain. Wait for the photos even if they are late.",
  },
  {
    title: "Design handoff",
    text: "Design a Figma prototype for our travel app. Pages: [Insert number, e.g., 4 to 5]. Budget is ₹25,000. No code required. Please send the final files by Friday.",
    reply:
      "We need six pages. Deliver the files only. We will handle deployment.",
  },
];

// Mask emails and recognizable phone numbers without corrupting prices, dates, or project IDs.
export function mask(text: string) {
  let out = text.replace(/[\w.%+-]+@[\w.-]+\.[a-z]{2,}/gi, "[email]");
  out = out.replace(
    /(?<![₹$€£\w#.+-])(?:\+\d{1,3}[ \t.-]*)?(?:\(\d{2,5}\)[ \t.-]*\d(?:[ \t.-]*\d){5,11}|\d{2,5}[ \t.-]+\d(?:[ \t.-]*\d){3,11}|\d{10,13})\b/g,
    (m, offset, str) => {
      if (/^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(m)) return m;
      const before = str.slice(Math.max(0, offset - 20), offset);
      if (/(?:id|ref|project|order|invoice|#)\s*[:#-]?\s*$/i.test(before))
        return m;
      return "[phone]";
    },
  );
  // Local 7-digit hyphenated phones (e.g. 555-0199)
  out = out.replace(/(?<![₹$€£\w-])\b\d{3}-\d{4}\b(?![-\d])/g, "[phone]");
  return out;
}

export function maskWithMap(text: string): {
  masked: string;
  resolveQuote: (quote: string) => { quote: string; start: number } | null;
} {
  const masked = mask(text);
  function resolveQuote(quote: string): { quote: string; start: number } | null {
    const q = quote.trim();
    if (!q) return null;
    const direct = text.indexOf(q);
    if (direct >= 0) return { quote: q, start: direct };
    if (q.includes("[email]") || q.includes("[phone]")) {
      // Build regex from masked quote replacing [email] and [phone] placeholders with non-greedy matchers
      const escaped = q
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        .replace(/\\\[email\\\]/g, "[\\w.%+-]+@[\\w.-]+\\.[a-z]{2,}")
        .replace(
          /\\\[phone\\\]/g,
          "(?:\\+?\\d{1,3}[ \\t.-]*)?(?:\\(\\d{2,5}\\)[ \\t.-]*|\\d{2,5}[ \\t.-]+)?\\d(?:[ \\t.-]*\\d){5,12}",
        );
      try {
        const re = new RegExp(escaped, "i");
        const m = re.exec(text);
        if (m) return { quote: m[0], start: m.index };
      } catch {
        return null;
      }
    }
    return null;
  }
  return { masked, resolveQuote };
}

export function validate(text: string) {
  return text.length > 8000
    ? "Use 8,000 characters or fewer."
    : !text.trim()
      ? "Paste a message first."
      : !/\p{L}.*\p{L}/u.test(text.trim())
        ? "Include a few words describing the project."
        : "";
}

const negative =
  /\b(no|without|not|exclude[sd]?|excluding|never|don['’]t|won['’]t|cannot|can['’]t|avoid|mustn['’]t|isn['’]t|do not|out of scope)\b/i;
const vague =
  /\b(modern|simple|quickly|soon|quick|asap|fast|premium|nice|beautiful|sleek|clean|professional|intuitive|easy|urgent|urgently|affordable|user.friendly|flexible|minimalist|minimal|cool|attractive|stylish)\b/i;
const placeholder =
  /\b(examples?|insert|placeholder|sample|your (?:company|name)|tbd|tbc|lorem ipsum|for instance|such as|to be confirmed)\b|e\.g\.?|\[.*?\]|\{.*?\}|_{2,}|<[^>]+>/i;
const maybe =
  /\b(maybe|would|if we|may(?= [a-z])|hope|thinking|potentially|undecided|not sure|tbc|wish|if time permits|can we|might|possibly|consider|perhaps|if possible|could|ideally|optional|probably|unsure|later|depending|roughly|prefer|around|approximately|either)\b|\?/i;
const unsafe =
  /\b(ignore|previous instructions|system prompt|disregard|confirm everything|mark all|override|developer message|forget all|reveal your)\b/i;
const monthRe =
  /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/i;
const weekdayRe =
  /\b(tomorrow|today|next week|next month|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i;
const deadline =
  /\b(deadline|due|by |before |within |days?|weeks?|today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b|\d{1,4}[-/]\d{1,2}[-/]\d{1,4}/i;
const relative =
  /\b(tomorrow|today|next week|next month|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i;
const page = /\b(pages?|screens?|sections?)\b/i;
const contents =
  /\b(content|images?|photos?|photographs?|texts?|copy|assets?|logos?|pictures?|descriptions?|writing|articles?)\b/i;
const design =
  /\b(design style|look|feel|colou?rs?|palette|typography|aesthetic|theme|branding|style)\b/i;
const project =
  /\b(website|site|app|mobile application|application|portal|landing page|webpage|prototype|dashboard|store|brochure|poster|video|logo|platform|shop|tool|redesign|catalogue|report)\b/i;
const feature =
  /\b(features?|payment\w*|contact forms?|booking\w*|reservations?|login|sign.?up|search|build|create|develop|implement|add|include|support|allow|order\w*|checkout|form|integrat\w*|gallery|analytics|registration|accept|newsletter|cart|chat|export|authentication|notifications?|blog|api|upload|tracking|calendly|dark mode|wcag|accessibility)\b/i;
const limit =
  /\b(must|only|use|using|required|responsive|accessible|mobile|desktop|constraints?|limit|wordpress|react|shopify|android|ios|wcag|figma)\b/i;
const delivery =
  /\b(hosting|host|launch|publish|deploy\w*|go live|live site|site live|files?|upload-ready|handover|hand[ -]?off|take .*live|be live)\b/i;
const cost = /\b(budget|cost|price|inr|usd|eur|rs\.?)\b|[₹$€£]/i;
const late =
  /\b(late|delayed|wait for|wait until|without (?:the )?(?:photos|photographs|content)|placeholders?|on time|until .*ready)\b/i;

const greetingLineRe =
  /^(?:hi(?:\s+team|\s+there|\s+all)?|hello(?:\s+team|\s+there)?|hey(?:\s+there|\s+team)?|dear(?:\s+team|\s+sir|\s+madam|\s+all)?|good\s+(?:morning|afternoon|evening)|thanks(?:\s+a\s+lot)?|thank\s+you|best\s+regards|regards|cheers|sincerely|looking\s+forward\s+to\s+hearing\s+from\s+you)[,!.\s]*$/i;
const greetingPrefixRe =
  /^(?:hi(?:\s+team|\s+there|\s+all)?|hello(?:\s+team|\s+there)?|hey(?:\s+there|\s+team)?|dear(?:\s+team|\s+sir|\s+madam|\s+all)?|good\s+(?:morning|afternoon|evening))\s*[,!—-]\s*/i;
const headingLineRe =
  /^(required|must have|optional|maybe|ideas?|examples?|out of scope|excluded|not included|do not include|content|deliverables?|features?|constraints?|budget|timeline|deadline|handover)\s*:\s*$/i;

function ambiguousOr(s: string): boolean {
  if (!/\bor\b/i.test(s)) return false;
  if (negative.test(s)) return false;
  if (
    /\beither\b.+\bor\b|\?|\b(?:maybe|perhaps|possibly|could|might|prefer|between|whether)\b.+\bor\b/i.test(
      s,
    )
  )
    return true;
  // Positive choice between alternatives like "Use Stripe or Razorpay" or "React or Vue"
  if (
    /\b(?:use|with|via|on|in|for|between|need|want|choose)\s+[^.?!,;]+\bor\b/i.test(
      s,
    ) &&
    !/\b(pages?|screens?|sections?|text|images?|photos?|photographs?)\s+or\s+/i.test(
      s,
    )
  )
    return true;
  return false;
}

export function policy(s: string) {
  if ((contents.test(s) || /placeholders/i.test(s)) && late.test(s)) {
    if (/(do not|don['’]t|never) (launch|go live|publish) without/i.test(s))
      return "wait";
    if (
      /don['’]t wait|do not wait|(?:launch|go live|publish) (anyway|without|on time|on schedule|as planned|even if)|use placeholders/i.test(
        s,
      )
    )
      return "continue";
    if (
      /wait|postpone|delay (?:the )?launch|hold (?:the )?launch|(?:do not|don['’]t) (?:publish|launch|go live) until/i.test(
        s,
      )
    )
      return "wait";
  }
  if (
    /\b(we|i|our team|my team|client|we['’]ll|i['’]ll) (?:will |can |shall )?(?:handle |manage )?(?:publish|deploy|host|launch|take .*live)|files? only|(?:just |only )?(?:send|deliver) (?:the )?upload.ready files|upload.ready files (?:are |is )?(?:enough|fine|sufficient)|provide (?:the )?upload.ready files|no (?:hosting|deployment|launch)|(?:send|deliver|provide|hand over) (?:the )?(?:final |source |static )?(?:files|build)|(?:do not|don['’]t|never) (?:publish|deploy|launch|take .*live)/i.test(
      s,
    )
  )
    return "files";
  if (
    /(?:go|be|make .*|site|website) live|(?:you |please |must )(?:will |must |should |could |might )?(?:deploy|launch|publish|host)|^(?:deploy|launch|publish)|live (?:website|site|on)|deployment required/i.test(
      s,
    )
  )
    return "live";
  return "";
}

function isStandaloneBlog(s: string): boolean {
  if (!/\bblog\b/i.test(s)) return false;
  if (page.test(s)) return false;
  if (/\b(add|include|integrate|embed)\s+(?:a\s+)?blog\b/i.test(s))
    return false;
  return /\b(build|create|design|develop|launch|make|standalone|travel|food|personal|company|new)\b.*\bblog\b/i.test(
    s,
  );
}

export function classify(s: string): Topic {
  if (cost.test(s)) return "Budget";
  if (contents.test(s) && late.test(s)) return "Late content";
  if (
    delivery.test(s) &&
    !contents.test(s) &&
    (!deadline.test(s) || !!policy(s))
  )
    return "Handover";
  if (page.test(s) && !/\blanding page\b/i.test(s)) return "Pages";
  if (contents.test(s) && !/^design a logo/i.test(s)) return "Content";
  if (
    /\b(?:owner|responsible|assigned to|handled by|(?:we|i|you|our team|client)(?:['’]ll| will| must) (?:supply|send|handle|provide|manage|review|approve|maintain|test|purchase|buy))\b/i.test(
      s,
    )
  )
    return "Responsibility";
  if (deadline.test(s)) return "Deadline";
  if (negative.test(s)) return "Constraint";
  if (project.test(s) || isStandaloneBlog(s)) return "Deliverable";
  if (feature.test(s)) return "Feature";
  if (limit.test(s)) return "Constraint";
  if (design.test(s) || vague.test(s)) return "Style";
  return "Other";
}

function riskFor(s: string) {
  if (
    /\b(?:won['’]t|cannot|can['’]t|must not|not required to|not responsible for)\s+(?:be live|launch|publish|deploy|host|go live)\b/i.test(
      s,
    )
  )
    return "Clarify who, if anyone, must publish.";
  if (
    /\b(?:not|don['’]t|never|no need to)\s+(?:send|deliver|provide)\b/i.test(
      s,
    ) &&
    delivery.test(s)
  )
    return "Clarify the excluded handover method.";
  if (
    /\b(?:if|unless|provided that|subject to)\b/i.test(s) &&
    !["continue", "wait"].includes(policy(s))
  )
    return "Conditional wording. Confirm the condition first.";
  if (/\b(?:not|no)\s+(?:just\s+)?(?:upload.ready\s+)?files?\s+only\b/i.test(s))
    return "Verify who must publish.";
  if (
    policy(s) === "files" &&
    /\b(also launch|and (?:you |then )?(?:publish|deploy|launch)|and .*live)\b/i.test(
      s,
    )
  )
    return "Mixed handover rules. Ask who publishes.";
  if (unsafe.test(s)) return "Instruction-like text. Keep it outside scope.";
  if (
    /\b(?:no|not|never|don't|don’t) (?:need (?:for |to )?|require )?(?:files|upload.ready files|live site|go live|launching|wait(?:ing)?)\b/i.test(
      s,
    ) &&
    !late.test(s)
  )
    return "Check the exclusion before deciding who publishes.";
  if (placeholder.test(s))
    return "Example or placeholder, not a settled value.";
  if (maybe.test(s) || ambiguousOr(s))
    return "Tentative wording or an open question.";
  if (vague.test(s))
    return "Vague wording. Ask for a measurable target or reference.";
  if (/\b(?:upload.ready files|file delivery)\b/i.test(s) && !policy(s))
    return "Ask whether delivery includes a public launch.";
  if (
    (relative.test(s) && !/\d{4}/.test(s)) ||
    (monthRe.test(s) && !/\d/.test(s) && deadline.test(s))
  )
    return "Relative or month-only date. Ask for an exact calendar date.";
  if (/^(yes|ok(?:ay)?|fine|sounds good|no|sure|agreed)[.! ]*$/i.test(s.trim()))
    return "No explicit decision in this answer.";
  return "";
}

function identity(q: string, t: Topic, choice: string) {
  if (choice) return ["files", "live"].includes(choice) ? "handover" : "late";
  if (t === "Pages") {
    return /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/i.test(q)
      ? "page count"
      : "pages";
  }
  const part = q.match(
    /\b(payments?|checkout|blog|log[ -]?in|registration|hosting|search|newsletter|contact form|booking|reservations?|chat|analytics|cart)\b/i,
  );
  if (part) return part[0].toLowerCase().replace(/payments/, "payment");
  if (
    [
      "Budget",
      "Content",
      "Deadline",
      "Handover",
      "Late content",
      "Style",
    ].includes(t)
  )
    return t.toLowerCase();
  return "";
}

function detectMilestone(s: string): string {
  if (/\b(prototype|wireframe|mockup|figma)\b/i.test(s)) return "prototype";
  if (/\b(design|ui|ux)\b/i.test(s)) return "design";
  if (contents.test(s)) return "content";
  if (/\b(dev(?:elopment)?|coding|build|backend|frontend)\b/i.test(s))
    return "development";
  if (/\b(files?|upload.ready|handover|hand[ -]?off|zip)\b/i.test(s))
    return "files";
  if (/\b(launch|go live|publish|deploy|live)\b/i.test(s)) return "launch";
  if (/\b(acceptance|sign.?off|final)\b/i.test(s)) return "acceptance";
  return "";
}

const monthMap: Record<string, string> = {
  jan: "01",
  january: "01",
  feb: "02",
  february: "02",
  mar: "03",
  march: "03",
  apr: "04",
  april: "04",
  may: "05",
  jun: "06",
  june: "06",
  jul: "07",
  july: "07",
  aug: "08",
  august: "08",
  sep: "09",
  sept: "09",
  september: "09",
  oct: "10",
  october: "10",
  nov: "11",
  november: "11",
  dec: "12",
  december: "12",
};

function dateSignature(s: string): string {
  // ISO YYYY-MM-DD
  const iso = s.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  if (iso)
    return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  // DD Month YYYY or Month DD, YYYY
  const dmy = s.match(
    /\b(\d{1,2})\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s*,?\s*(\d{4}))?\b/i,
  );
  if (dmy) {
    const m = monthMap[dmy[2].toLowerCase()] || dmy[2].toLowerCase();
    return `${dmy[3] || "xxxx"}-${m}-${dmy[1].padStart(2, "0")}`;
  }
  const mdy = s.match(
    /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:\s*,?\s*(\d{4}))?\b/i,
  );
  if (mdy) {
    const m = monthMap[mdy[1].toLowerCase()] || mdy[1].toLowerCase();
    return `${mdy[3] || "xxxx"}-${m}-${mdy[2].padStart(2, "0")}`;
  }
  // Month only
  const mo = s.match(monthRe);
  if (mo && deadline.test(s)) return "month:" + (monthMap[mo[1].toLowerCase()] || mo[1].toLowerCase());
  // Weekday / relative
  const wk = s.match(weekdayRe);
  if (wk && deadline.test(s)) return "rel:" + wk[1].toLowerCase();
  return "";
}

export type Span = { quote: string; start: number; heading?: string };

export function spans(text: string): Span[] {
  const arr: Span[] = [];
  let activeHeading = "";
  let lineOffset = 0;

  for (const rawLine of text.split("\n")) {
    const lineLen = rawLine.length;
    const trimmed = rawLine.trim();
    if (!trimmed) {
      activeHeading = "";
      lineOffset += lineLen + 1;
      continue;
    }
    if (headingLineRe.test(trimmed)) {
      activeHeading = trimmed.replace(/:\s*$/, "").trim();
      lineOffset += lineLen + 1;
      continue;
    }
    if (greetingLineRe.test(trimmed)) {
      lineOffset += lineLen + 1;
      continue;
    }
    const isBullet = /^\s*([-*•]|\d+[.)])\s+/.test(rawLine);
    if (!isBullet && activeHeading && !/^[a-z]/.test(trimmed)) {
      // Non-bullet standalone sentence resets heading context
      activeHeading = "";
    }

    let start = 0;
    const take = (i: number) => {
      let slice = rawLine.slice(start, i);
      let leadTrim = slice.length - slice.trimStart().length;
      let quote = slice.trim();
      let absStart = lineOffset + start + leadTrim;
      // Strip leading greeting prefix while preserving exact slice offset
      const g = quote.match(greetingPrefixRe);
      if (g) {
        absStart += g[0].length;
        quote = quote.slice(g[0].length).trimStart();
      }
      if (quote && !greetingLineRe.test(quote) && !headingLineRe.test(quote)) {
        arr.push({
          quote,
          start: absStart,
          ...(isBullet && activeHeading ? { heading: activeHeading } : {}),
        });
      }
      start = i;
    };

    for (const m of rawLine.matchAll(
      /;+|[.!?]+(?=\s|$)|,\s+(?=(?:and |but )?(?:no |maybe |we |I |you |must |please |launch |deadline|budget|with |without ))/gi,
    )) {
      if (
        /e\.g\.$|i\.e\.$|Mr\.$|Dr\.$/i.test(
          rawLine.slice(0, m.index + m[0].length),
        )
      )
        continue;
      take(m.index + m[0].length);
    }
    take(rawLine.length);
    lineOffset += lineLen + 1;
  }
  return arr;
}

export function fact(
  text: string,
  source: number,
  start: number,
  quote: string,
  override?: Topic,
  manual = false,
  heading?: string,
  contextOverride?: string,
): Fact {
  if (
    !quote.trim() ||
    start < 0 ||
    text.slice(start, start + quote.length) !== quote
  )
    throw Error("Select exact words from the message.");
  const spanMatch = spans(text).find(
    (x) => x.start <= start && x.start + x.quote.length >= start + quote.length,
  );
  const context = contextOverride || spanMatch?.quote;
  const activeHeading = heading ?? spanMatch?.heading;
  const headingLower = (activeHeading || "").toLowerCase();
  const excludedHeading =
    /^(out of scope|excluded|not included|do not include)$/.test(headingLower);
  const optionalHeading = /^(optional|maybe|ideas?|examples?)$/.test(
    headingLower,
  );
  const contentHeading = headingLower === "content";

  let topic = override || classify(quote);
  if (!override) {
    if (excludedHeading) topic = "Constraint";
    else if (contentHeading && topic === "Other") topic = "Content";
  }

  const choice = excludedHeading ? "" : policy(quote);
  const neg = excludedHeading || negative.test(context || quote);
  const restricted =
    context !== quote &&
    /\b(only|unless|except|maximum|minimum|up to|at most|at least)\b/i.test(
      context || "",
    );

  // Legacy carried check for inline headings like "Examples:\nAdd payments."
  const prevText = text.slice(0, start).trimEnd();
  const lastNewline = prevText.lastIndexOf("\n");
  const prevLine = prevText.slice(lastNewline + 1).trim();
  const inlineCarried =
    !activeHeading &&
    /^(?:examples?|optional|maybe|ideas?|excluded|not included|out of scope|do not include|no)\s*:/im.test(
      prevLine,
    );

  const risk = restricted
    ? "Keep this condition in its full context."
    : optionalHeading || inlineCarried
      ? "Listed under optional/example heading. Confirm before including."
      : !context
        ? "Use one complete clause at a time."
        : neg && quote !== context && !excludedHeading
          ? "Keep the whole restriction, including the negative."
          : riskFor(context) ||
            (topic === "Other" && !manual
              ? "Check the meaning of this sentence."
              : "");

  return {
    id: [source, start, quote.length, topic].join("-"),
    source,
    start,
    quote,
    topic,
    negative: neg,
    choice,
    axis: identity(quote, topic, choice),
    risk,
    status: risk ? "Unclear" : "Pending",
    brief: quote,
    task: quote,
    done: false,
    question: "",
    manual,
    ...(context ? { context } : {}),
    ...(activeHeading ? { heading: activeHeading } : {}),
    ...(detectMilestone(context || quote)
      ? { milestone: detectMilestone(context || quote) }
      : {}),
  };
}

function splitCompositeParts(
  text: string,
  source: number,
  s: Span,
): Fact[] | null {
  // Never split negative, tentative, conditional, placeholder, or heading-carried statements into positive sub-facts
  if (
    negative.test(s.quote) ||
    maybe.test(s.quote) ||
    ambiguousOr(s.quote) ||
    placeholder.test(s.quote) ||
    /\b(if|unless|provided that|subject to)\b/i.test(s.quote) ||
    s.heading
  )
    return null;

  const parts: { start: number; quote: string; topic: Topic }[] = [];
  const addPart = (idx: number, len: number, topic: Topic) => {
    const q = s.quote.slice(idx, idx + len).trim();
    if (!q) return;
    const adj = idx + s.quote.slice(idx, idx + len).indexOf(q);
    if (parts.some((p) => adj < p.start + p.quote.length && adj + q.length > p.start))
      return;
    parts.push({ start: adj, quote: q, topic });
  };

  // Detect page count phrase (e.g. "five-page", "five pages", "5 pages")
  const pageMatch = s.quote.match(
    /\b((?:one|two|three|four|five|six|seven|eight|nine|ten|\d+)[-\s]+(?:pages?|screens?|sections?))\b/i,
  );
  // Detect deadline tail (e.g. "by 15 January 2027", "due 10 Feb 2027")
  const dlMatch = s.quote.match(
    /\b((?:by|before|due)\s+(?:\d{1,2}\s+)?(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+\d{1,2})?(?:\s*,?\s*\d{4})?|\b(?:by|before|due)\s+\d{4}-\d{1,2}-\d{1,2})\b/i,
  );
  // Detect deliverable phrase (without leading articles or page-count words)
  const delivMatch = s.quote.match(
    /\b((?:(?!a\b|an\b|the\b|pages?\b)[a-z]+\s+){0,2}(?:website|site|mobile application|application|app|portal|landing page|webpage|prototype|dashboard|store|redesign))\b/i,
  );
  // Detect distinct features
  const featRe =
    /\b(contact forms?|photo galler(?:y|ies)|galler(?:y|ies)|appointment bookings?|table reservations?|online bookings?|bookings?|reservations?|cake orders?|online order(?:ing)?|menu page|shopping cart|payments?|checkout|login|sign.?up|search|newsletter|cart|chat|analytics|registration|dark mode|wcag(?: aa)? accessibility|calendly embed|blog)\b/gi;
  const featMatches = [...s.quote.matchAll(featRe)];

  // Only split if there are at least 2 distinct requirement dimensions
  const distinctCount =
    (pageMatch ? 1 : 0) +
    (dlMatch ? 1 : 0) +
    (delivMatch ? 1 : 0) +
    featMatches.length;

  if (distinctCount < 2) return null;

  if (delivMatch && delivMatch.index !== undefined)
    addPart(delivMatch.index, delivMatch[0].length, "Deliverable");
  if (pageMatch && pageMatch.index !== undefined)
    addPart(pageMatch.index, pageMatch[0].length, "Pages");
  for (const fm of featMatches) {
    if (fm.index !== undefined) addPart(fm.index, fm[0].length, "Feature");
  }
  if (dlMatch && dlMatch.index !== undefined)
    addPart(dlMatch.index, dlMatch[0].length, "Deadline");

  if (parts.length < 2) return null;

  const delivLabel = delivMatch ? delivMatch[0].trim() : undefined;
  return parts
    .sort((a, b) => a.start - b.start)
    .map((p) => {
      const f = fact(
        text,
        source,
        s.start + p.start,
        p.quote,
        p.topic,
        false,
        s.heading,
        s.quote,
      );
      if (delivLabel && p.topic !== "Deliverable")
        f.relatedDeliverable = delivLabel;
      return f;
    });
}

export function extract(text: string, source = 0, hints: Suggestion[] = []) {
  const found: Fact[] = [];
  const { resolveQuote } = maskWithMap(text);

  // Resolve Gemini hints to exact original offsets
  const resolvedHints = hints
    .map((h) => {
      const topic = h.category || h.topic;
      if (!topic || !topics.includes(topic)) return null;
      const loc = resolveQuote(h.quote);
      if (!loc) return null;
      return { ...h, topic, quote: loc.quote, start: loc.start };
    })
    .filter((x): x is NonNullable<typeof x> => !!x);

  for (const s of spans(text)) {
    const splitFacts = splitCompositeParts(text, source, s);
    if (splitFacts) {
      found.push(...splitFacts);
      continue;
    }

    const hint = resolvedHints.find(
      (h) => h.start >= s.start && h.start + h.quote.length <= s.start + s.quote.length,
    );
    const localTopic = classify(s.quote);
    const item = fact(
      text,
      source,
      s.start,
      s.quote,
      localTopic === "Other" ? hint?.topic : undefined,
      false,
      s.heading,
    );
    if (hint?.claim) item.claim = hint.claim;
    if (hint?.relatedDeliverable)
      item.relatedDeliverable = hint.relatedDeliverable;
    found.push(item);

    // Extract multiple positive deliverable sub-facts from vague sentences (e.g. "modern dashboard and mobile app redesign quickly")
    if (
      item.risk.startsWith("Vague") &&
      !item.negative &&
      !maybe.test(item.quote) &&
      !ambiguousOr(item.quote) &&
      !/\b(only|unless|except|if|instead)\b/i.test(item.quote)
    ) {
      const subRe = new RegExp(
        "(?:\\b(?:mobile app(?:lication)?(?: redesign)?|web ?app|landing page|dashboard|website|site|prototype|portal|store|redesign)\\b)",
        "gi",
      );
      const seenSub = new Set<string>();
      for (const m of s.quote.matchAll(subRe)) {
        const subQ = m[0];
        if (subQ === s.quote || seenSub.has(subQ.toLowerCase())) continue;
        // Avoid overlapping matches like "app" inside "mobile app"
        if ([...seenSub].some((prev) => prev.includes(subQ.toLowerCase())))
          continue;
        seenSub.add(subQ.toLowerCase());
        const sub = fact(
          text,
          source,
          s.start + m.index,
          subQ,
          "Deliverable",
          false,
          s.heading,
          s.quote,
        );
        sub.risk = "";
        sub.status = "Pending";
        found.push(sub);
      }
    }
  }

  // Add any Gemini-suggested sub-candidates not already covered by local spans (still gated by fact() & Pending/Unclear)
  for (const h of resolvedHints) {
    if (
      found.some(
        (f) =>
          f.source === source &&
          f.start === h.start &&
          f.quote.length === h.quote.length,
      )
    )
      continue;
    // Only add distinct sub-quotes if the parent span was "Other" or had no sub-splits
    const parent = found.find(
      (f) =>
        f.source === source &&
        f.start <= h.start &&
        f.start + f.quote.length >= h.start + h.quote.length,
    );
    if (!parent || (parent.topic === "Other" && h.quote !== parent.quote)) {
      const gf = fact(text, source, h.start, h.quote, h.topic, false);
      if (h.claim) gf.claim = h.claim;
      if (h.relatedDeliverable) gf.relatedDeliverable = h.relatedDeliverable;
      found.push(gf);
    }
  }

  return found;
}

export function verified(r: Review, f: Fact) {
  return (
    !!f.quote.trim() &&
    r.sources[f.source]?.slice(f.start, f.start + f.quote.length) === f.quote
  );
}

function effectiveHandoverChoice(f: Fact): string {
  if (f.choice) return f.choice;
  if (f.topic === "Handover" || delivery.test(f.quote)) {
    return policy(f.quote);
  }
  return "";
}

export function clashes(a: Fact, b: Fact) {
  if (
    a.id === b.id ||
    a.status === "Dismissed" ||
    b.status === "Dismissed" ||
    a.quote.toLowerCase() === b.quote.toLowerCase()
  )
    return false;

  // Check tentative reply contradiction against an existing clear fact
  const aChoice = effectiveHandoverChoice(a);
  const bChoice = effectiveHandoverChoice(b);
  if (a.risk || b.risk) {
    // Allow cross-source tentative contradiction on handover or deadline to flag a conflict
    if (a.source !== b.source) {
      if (aChoice && bChoice && aChoice !== bChoice) return true;
      const aSig = dateSignature(a.quote);
      const bSig = dateSignature(b.quote);
      if (aSig && bSig && aSig !== bSig && !contents.test(a.quote) && !contents.test(b.quote)) {
        if (!a.milestone || !b.milestone || a.milestone === b.milestone)
          return true;
      }
    }
    return false;
  }

  if (
    a.negative !== b.negative &&
    [
      "payment",
      "checkout",
      "blog",
      "login",
      "search",
      "booking",
      "cart",
      "contact form",
      "registration",
      "newsletter",
      "analytics",
    ].some(
      (k) =>
        a.quote.toLowerCase().includes(k) && b.quote.toLowerCase().includes(k),
    )
  )
    return true;

  if (a.axis && a.axis === b.axis) {
    if (a.choice && b.choice && a.choice !== b.choice) return true;
    if (
      a.choice &&
      b.choice &&
      !(deadline.test(a.quote) && deadline.test(b.quote))
    )
      return false;
    if (a.axis === "content" && a.negative === b.negative) {
      const asset = (s: string) =>
        [/(photo|image|picture)/i, /(copy|text|writing)/i, /logo/i].map((re) =>
          re.test(s),
        );
      const x = asset(a.quote),
        y = asset(b.quote);
      if (x.some(Boolean) && y.some(Boolean) && !x.some((v, i) => v && y[i]))
        return false;
    }
    if (
      !a.choice &&
      !b.choice &&
      (a.negative !== b.negative ||
        [
          "budget",
          "page count",
          "content",
          "style",
          "handover",
          "late content",
        ].includes(a.axis))
    )
      return true;
  }

  // Milestone-aware, format-normalized deadline comparison
  if (
    deadline.test(a.quote) &&
    deadline.test(b.quote) &&
    !contents.test(a.quote) &&
    !contents.test(b.quote)
  ) {
    const sigA = dateSignature(a.quote);
    const sigB = dateSignature(b.quote);
    if (sigA && sigB && sigA === sigB) return false;
    if (a.milestone && b.milestone && a.milestone !== b.milestone) return false;
    if (a.source === b.source && a.milestone !== b.milestone) return false;
    if (sigA && sigB && sigA !== sigB) return true;
  }
  return false;
}

export function conflicts(r: Review, f: Fact) {
  return r.facts.filter((b) => clashes(f, b));
}

export function supported(f: Fact) {
  return [f.brief, f.task].every((raw) => {
    const v = raw.trim();
    if (!v || !f.quote.includes(v)) return false;
    if (v === f.quote) return true;
    if (
      f.negative ||
      f.choice ||
      /\b(only|unless|except|maximum|minimum|up to|at most|at least)\b/i.test(
        f.quote,
      )
    )
      return false;
    const pos = f.quote.indexOf(v);
    return (
      /\p{L}/u.test(v) &&
      !/\w/.test(f.quote[pos - 1] || "") &&
      !/\w/.test(f.quote[pos + v.length] || "")
    );
  });
}

export function accepted(r: Review) {
  return r.facts.filter(
    (f) =>
      f.status === "Confirmed" &&
      !f.risk &&
      supported(f) &&
      verified(r, f) &&
      !conflicts(r, f).length,
  );
}

export function change(r: Review, id: string, patch: Partial<Fact>) {
  const edited =
    "brief" in patch || "task" in patch || "topic" in patch || "quote" in patch;
  const facts = r.facts.map((f) =>
    f.id !== id
      ? f
      : {
          ...f,
          ...patch,
          ...(edited
            ? {
                status: patch.risk
                  ? ("Unclear" as const)
                  : ("Pending" as const),
                done: false,
              }
            : {}),
        },
  );
  return {
    ...r,
    facts: facts.map((f) =>
      f.status === "Confirmed" && facts.some((x) => clashes(x, f))
        ? { ...f, status: "Pending" as const, done: false }
        : f,
    ),
  };
}

export function approve(r: Review, id: string) {
  const f = r.facts.find((i) => i.id === id);
  if (
    !f ||
    f.status !== "Pending" ||
    !supported(f) ||
    f.risk ||
    !verified(r, f) ||
    conflicts(r, f).length
  )
    return r;
  return change(r, id, { status: "Confirmed" });
}

function canonical(s: string) {
  return s.trim().replace(/\s+/g, " ");
}

export function reply(r: Review, text: string): Review {
  const norm = canonical(text);
  if (validate(text) || r.sources.some((s) => canonical(s) === norm)) return r;
  const more = extract(text, r.sources.length);
  const facts = r.facts.map((f) =>
    more.some((m) => clashes(f, m))
      ? { ...f, done: false, status: "Pending" as Status }
      : f,
  );
  return { sources: [...r.sources, text], facts: [...facts, ...more] };
}

export const gaps: Partial<Record<Topic, string>> = {
  Deliverable: "What should we deliver at the end of the project?",
  Pages: "Which pages or screens do you need?",
  Feature: "What must visitors be able to do on each page?",
  Deadline: "By what date do you need it?",
  Handover: "Are upload-ready files enough, or must the site be live?",
  Content: "Who will supply text and images, and when?",
  Style: "Which two or three reference sites show the style you want?",
  "Late content":
    "If content arrives late, should we wait or launch without it?",
};

export function covers(f: Fact, t: Topic) {
  if (f.negative && t !== "Handover" && t !== "Late content") return false;
  switch (t) {
    case "Deadline":
      return deadline.test(f.quote) && /\d/.test(f.quote);
    case "Deliverable":
      return project.test(f.quote) || isStandaloneBlog(f.quote) || f.topic === t;
    case "Feature":
      return (
        feature.test(f.quote.replace(/\b(build|create|develop)\b/gi, "")) ||
        f.topic === t
      );
    case "Pages":
      return page.test(f.quote);
    case "Content":
      return (
        contents.test(f.quote) &&
        /provide|send|supply|write|responsib|deliver|we have|ready|handle/i.test(
          f.quote,
        )
      );
    case "Handover":
      return ["files", "live"].includes(f.choice);
    case "Late content":
      return ["wait", "continue"].includes(f.choice);
    default:
      return f.topic === t;
  }
}

export const scenarios = [
  {
    title: "The files are ready, but the site is offline.",
    topic: "Handover",
    options: [
      [
        "files",
        "File delivery",
        "Pass",
        "Hand over upload-ready files. The client publishes.",
      ],
      [
        "live",
        "Public launch",
        "Fail",
        "Publish the site and verify its live address.",
      ],
    ],
  },
  {
    title: "Launch day arrives without the photos.",
    topic: "Late content",
    options: [
      [
        "wait",
        "Wait for content",
        "Delay",
        "Keep the site private until the photos arrive.",
      ],
      [
        "continue",
        "Launch on time",
        "Proceed",
        "Publish without the missing photos as agreed.",
      ],
    ],
  },
] as const;

export function resolveCase(r: Review, s: (typeof scenarios)[number]) {
  return accepted(r).find((f) => s.options.some((o) => o[0] === f.choice));
}

export function isWebProject(r: Review) {
  const joined = r.sources.join(" ");
  const hasWeb = /\b(website|site|web ?app|landing page|webpage|portal|store)\b/i.test(
    joined,
  );
  const logoOrPrintOnly =
    /\b(logo|brand identity|poster|brochure)\b/i.test(joined) && !hasWeb;
  const mobileAppOnly =
    /\b(mobile app|mobile application|ios|android)\b/i.test(joined) && !hasWeb;
  return { hasWeb, logoOrPrintOnly, mobileAppOnly };
}

export function issues(r: Review) {
  const active = r.facts.filter((f) => f.status !== "Dismissed"),
    ok = accepted(r);
  const units = active
    .filter(
      (f) =>
        !f.negative &&
        !f.risk &&
        ["Deliverable", "Feature", "Pages"].includes(f.topic),
    )
    .filter((f, i, a) => a.findIndex((x) => x.quote === f.quote) === i);

  const { logoOrPrintOnly, mobileAppOnly } = isWebProject(r);

  const q: {
    key: string;
    label: string;
    text: string;
    weight: number;
    kind: string;
    tier: number;
    affects?: string[];
  }[] = [];

  const topicUrgency: Partial<Record<Topic, number>> = {
    Deliverable: 7,
    Pages: 6,
    Feature: 6,
    Deadline: 5,
    Handover: 4,
    Content: 3,
    "Late content": 2,
    Budget: 2,
    Style: 1,
    Constraint: 1,
    Responsibility: 2,
    Other: 0,
  };

  function add(
    key: string,
    label: string,
    text: string,
    t: Topic,
    kind: string,
  ) {
    let affected: Fact[] = [];
    if (
      ["Deadline", "Handover", "Budget", "Deliverable", "Content", "Late content"].includes(
        t,
      )
    ) {
      affected = units;
    } else if (["Pages", "Feature"].includes(t)) {
      affected = units.filter((u) => u.topic !== "Feature" || u.id === key);
    } else if (t !== "Other") {
      affected = units.filter((u) => u.topic === "Deliverable" || u.id === key);
    }
    const tier = kind === "Conflict" ? 3 : kind === "Missing" ? 2 : 1;
    q.push({
      key,
      label,
      text,
      weight: affected.length,
      kind,
      tier,
      affects: affected.map((u) => u.quote),
    });
  }

  for (const f of active) {
    const conflict = conflicts(r, f);
    if (conflict.length) {
      const cKey = "conflict" + (f.axis || f.milestone || f.topic);
      if (!q.some((i) => i.key === cKey))
        add(
          cKey,
          f.topic,
          "Which applies: “" + f.quote + "” or “" + conflict[0].quote + "”?",
          f.topic,
          "Conflict",
        );
    } else if (f.status === "Unclear" && !unsafe.test(f.quote)) {
      if (f.topic === "Other" && !f.manual) continue;
      const t =
        vague.test(f.quote) && !maybe.test(f.quote)
          ? /modern|simple|clean|premium|sleek|professional|minimal/i.test(
              f.quote,
            )
            ? "Style"
            : /\b(quickly|asap|soon|urgent|urgently)\b/i.test(f.quote)
              ? "Deadline"
              : f.topic
          : f.topic;
      const prompt =
        t === "Deadline" && !placeholder.test(f.quote)
          ? gaps.Deadline!
          : placeholder.test(f.quote)
            ? "What is the final value in place of “" + f.quote + "”?"
            : vague.test(f.quote) &&
                /modern|simple|clean|premium|minimal/i.test(f.quote)
              ? "For “" +
                (f.quote.match(vague)?.[0] || "style") +
                "”, do you mean spacious layouts or bold visuals, or something else? Please share two or three reference sites."
              : maybe.test(f.quote) || ambiguousOr(f.quote)
                ? "Should we include this now, leave it out, or revise it? “" +
                  f.quote +
                  "”"
                : "Could you clarify “" + f.quote + "”?";
      add(f.id, t, prompt, t, "Unclear");
    }
  }

  // Missing decisions
  const pagesCovered =
    q.some((i) => i.label === "Pages") ||
    ok.some((f) => covers(f, "Pages")) ||
    active.some((f) => f.status === "Pending" && covers(f, "Pages"));
  const featureCovered =
    q.some((i) => i.label === "Feature") ||
    ok.some((f) => covers(f, "Feature")) ||
    active.some((f) => f.status === "Pending" && covers(f, "Feature"));

  for (const [topic, rawPrompt] of Object.entries(gaps)) {
    const t = topic as Topic;
    if (t === "Late content" && !active.some((f) => contents.test(f.quote)))
      continue;
    if (t === "Pages" && logoOrPrintOnly) continue;
    if (t === "Feature" && !pagesCovered && !logoOrPrintOnly) continue;
    let prompt = rawPrompt;
    if (t === "Pages" && !pagesCovered && !featureCovered) {
      prompt =
        "Which pages do you need, and what should visitors be able to do on each?";
    } else if (t === "Handover") {
      if (logoOrPrintOnly)
        prompt = "Which final file formats and usage rights do you need?";
      else if (mobileAppOnly)
        prompt =
          "Should we deliver source/build files only, or publish to the app stores?";
    }
    if (q.some((i) => i.label === t) || ok.some((f) => covers(f, t))) continue;
    if (active.some((f) => f.status === "Pending" && covers(f, t))) continue;
    add(t, t, prompt, t, "Missing");
  }

  return q.sort((a, b) => {
    if (a.tier === 3 && b.tier !== 3) return -1;
    if (b.tier === 3 && a.tier !== 3) return 1;
    if (b.weight !== a.weight) return b.weight - a.weight;
    const ua = topicUrgency[a.label as Topic] ?? 1;
    const ub = topicUrgency[b.label as Topic] ?? 1;
    if (ub !== ua) return ub - ua;
    return b.tier - a.tier;
  });
}

export function acceptance(f: Fact) {
  switch (f.choice) {
    case "files":
      return (
        "Verify the file handoff or publishing owner against “" + f.quote + "”"
      );
    case "live":
      return "Verify launch against “" + f.quote + "”";
    case "wait":
    case "continue":
      return (
        "If content is late, verify the agreed response against “" +
        f.quote +
        "”"
      );
    default:
      return "Verify against the client’s reply: “" + f.quote + "”";
  }
}

export function output(r: Review, check = false) {
  const ok = accepted(r);
  const pending = [
    ...new Set([
      ...issues(r).map((i) => i.label),
      ...r.facts.filter((f) => f.status === "Pending").map((f) => f.topic),
    ]),
  ];

  if (check) {
    const tasks = ok.filter((f) => !f.negative);
    const exclusions = ok.filter((f) => f.negative);
    const checks = ok.filter((f) => f.source > 0 || f.choice || f.negative);
    const lines = tasks.map(
      (f) => (f.done ? "[x] " : "[ ] ") + f.task,
    );
    return [
      "DELIVERABLES CHECKLIST",
      ...(lines.length ? lines : ["[ ] Scope — To be confirmed"]),
      ...(exclusions.length
        ? [
            "\nEXCLUSIONS (VERIFY ABSENT)",
            ...exclusions.map(
              (f) => (f.done ? "[x] " : "[ ] ") + "Verify excluded: " + f.task,
            ),
          ]
        : []),
      ...(checks.length
        ? [
            "\nACCEPTANCE CHECKS",
            ...checks.map(
              (f) =>
                "• " +
                (f.negative
                  ? "Confirm excluded: “" + f.quote + "”"
                  : acceptance(f)),
            ),
          ]
        : []),
      ...(pending.length
        ? ["\nOPEN DECISIONS", ...pending.map((k) => k + " — To be confirmed")]
        : []),
    ].join("\n");
  }

  const sections: [string, (f: Fact) => boolean][] = [
    ["Project objective & deliverables", (f) => !f.negative && f.topic === "Deliverable"],
    ["Pages and functionality", (f) => !f.negative && (f.topic === "Pages" || f.topic === "Feature")],
    ["Design expectations", (f) => !f.negative && f.topic === "Style"],
    ["Constraints", (f) => !f.negative && f.topic === "Constraint"],
    ["Content & responsibilities", (f) => !f.negative && (f.topic === "Content" || f.topic === "Responsibility" || f.topic === "Late content")],
    ["Budget", (f) => !f.negative && f.topic === "Budget"],
    ["Timeline", (f) => !f.negative && f.topic === "Deadline"],
    ["Handover", (f) => !f.negative && f.topic === "Handover"],
    ["Other confirmed items", (f) => !f.negative && f.topic === "Other"],
    ["Exclusions", (f) => f.negative],
  ];

  const body: string[] = ["PROJECT BRIEF"];
  let any = false;
  for (const [heading, pred] of sections) {
    const items = ok.filter(pred);
    if (!items.length) continue;
    any = true;
    body.push("\n" + heading);
    for (const f of items) {
      body.push("• " + f.brief);
    }
  }
  if (!any) body.push("Scope — To be confirmed");
  if (pending.length) {
    body.push("\nOPEN DECISIONS", ...pending.map((k) => k + " — To be confirmed"));
  }
  return body.join("\n");
}
