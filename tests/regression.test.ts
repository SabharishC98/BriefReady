import { describe, it, expect } from "vitest";
import {
  accepted,
  approve,
  change,
  clashes,
  conflicts,
  extract,
  fact,
  issues,
  mask,
  maskWithMap,
  output,
  reply,
  resolveCase,
  scenarios,
  verified,
} from "../app/engine";

function start(text: string) {
  return { sources: [text], facts: extract(text) };
}

describe("Phase 1-7 Regression Suite (35 required categories)", () => {
  it("1-3. Greeting & signature removal while preserving following requirements", () => {
    const r = start(
      "Hi team, we need a restaurant website with online booking.\nHello,\nGood morning,\nThanks,\nLooking forward to hearing from you.",
    );
    const quotes = r.facts.map((f) => f.quote);
    expect(quotes.some((q) => /hi team|hello|good morning|thanks|looking forward/i.test(q))).toBe(
      false,
    );
    expect(quotes).toContain("restaurant website");
    expect(quotes).toContain("online booking");
    expect(r.facts.every((f) => verified(r, f))).toBe(true);
    expect(issues(r).some((q) => /hi team/i.test(q.text))).toBe(false);
  });

  it("4-5. Negative disjunctions vs genuine alternative choices", () => {
    for (const neg of [
      "We don't want any blog or newsletter signup.",
      "No e-commerce or Stripe checkout needed right now.",
      "Do not include login or registration.",
    ]) {
      const r = start(neg);
      expect(r.facts[0]).toMatchObject({
        topic: "Constraint",
        negative: true,
        status: "Pending",
      });
      expect(accepted(approve(r, r.facts[0].id))).toHaveLength(1);
    }

    for (const amb of [
      "Use Stripe or Razorpay.",
      "Either three or five pages.",
      "Should we launch it or just deliver files?",
      "Maybe use React or Vue.",
    ]) {
      const r = start(amb);
      expect(r.facts[0].status).toBe("Unclear");
      expect(accepted(approve(r, r.facts[0].id))).toHaveLength(0);
    }
  });

  it("6-7. Multiple deliverables and features in one sentence", () => {
    const r1 = start(
      "We need a five-page restaurant website with a contact form, photo gallery and appointment booking by 15 January 2027.",
    );
    const quotes = r1.facts.map((f) => f.quote);
    expect(quotes).toEqual(
      expect.arrayContaining([
        "restaurant website",
        "five-page",
        "contact form",
        "photo gallery",
        "appointment booking",
        "by 15 January 2027",
      ]),
    );
    expect(new Set(r1.facts.map((f) => f.id)).size).toBe(r1.facts.length);

    const r2 = start("We need a modern dashboard and mobile app redesign quickly.");
    expect(r2.facts.some((f) => f.quote === "dashboard" && f.status === "Pending")).toBe(true);
    expect(
      r2.facts.some((f) => f.quote === "mobile app redesign" && f.status === "Pending"),
    ).toBe(true);
    expect(r2.facts[0].status).toBe("Unclear");

    const r3 = start("We might build a dashboard and mobile app later.");
    expect(r3.facts).toHaveLength(1);
    expect(r3.facts[0].status).toBe("Unclear");
  });

  it("8-10. Headings, optional lists, and exclusion bullet lists", () => {
    const r = start(
      "Required:\n- Restaurant website\n- Contact form\n\nOptional:\n- Online ordering\n- Newsletter\n\nOut of scope:\n- Mobile application\n- Payment integration\n\nContent:\n- We will provide photographs",
    );
    const byQuote = (q: string) => r.facts.find((f) => f.quote.includes(q))!;
    expect(byQuote("Restaurant website").status).toBe("Pending");
    expect(byQuote("Online ordering").status).toBe("Unclear");
    expect(byQuote("Mobile application")).toMatchObject({
      negative: true,
      topic: "Constraint",
      heading: "Out of scope",
    });
    expect(byQuote("We will provide photographs").topic).toBe("Content");
    expect(r.facts.some((f) => /^(Required|Optional|Out of scope|Content):?$/.test(f.quote))).toBe(
      false,
    );
  });

  it("11-13. Independent milestones, equivalent dates, and month-only changes", () => {
    const r1 = start(
      "Design prototype due 10 January 2027. Final website launch by 15 February 2027.",
    );
    expect(conflicts(r1, r1.facts[0])).toHaveLength(0);
    expect(conflicts(r1, r1.facts[1])).toHaveLength(0);

    const r2 = reply(approve(start("Launch by 10 February 2027."), start("Launch by 10 February 2027.").facts[0].id), "Launch by 10 Feb 2027.");
    expect(conflicts(r2, r2.facts[0])).toHaveLength(0);

    let r3 = start("Launch by 10 February 2027.");
    r3 = approve(r3, r3.facts[0].id);
    r3 = reply(r3, "Actually, push the deadline to March.");
    expect(accepted(r3)).toHaveLength(0);
    expect(r3.facts[1].status).toBe("Unclear");
  });

  it("14-16. Tentative contradictions, partial updates, and whitespace duplicates", () => {
    let r1 = start("Deliver upload-ready files only.");
    r1 = approve(r1, r1.facts[0].id);
    r1 = reply(r1, "Maybe you should launch the site instead?");
    expect(accepted(r1)).toHaveLength(0);

    let rUnrelated = start("Launch by 10 Feb 2027.");
    rUnrelated = approve(rUnrelated, rUnrelated.facts[0].id);
    rUnrelated = reply(rUnrelated, "We might add a blog later.");
    expect(accepted(rUnrelated)).toHaveLength(1);

    let r2 = start("Build five pages with a contact form and gallery.");
    for (const f of r2.facts) r2 = approve(r2, f.id);
    r2 = reply(r2, "Actually, make it seven pages.");
    const okQuotes = accepted(r2).map((f) => f.quote);
    expect(okQuotes).toContain("contact form");
    expect(okQuotes).toContain("gallery");
    expect(okQuotes).not.toContain("five pages");

    const rDup = reply(start("Deliver files only."), "  Deliver files only. ");
    expect(rDup.sources).toHaveLength(1);
  });

  it("17-18. Phone masking without corrupting budgets or dates", () => {
    const input =
      "Email demo@example.com or john.doe+work@example.co.uk. Call +91 9876543210, 9876543210, +1 (415) 555-0132, (415) 555-0132, 555-0199, +44 7700 900123. Budget ₹25,000 due 8 January 2027 (2027-01-08) for 5 pages. Ref #40540205.";
    const m = mask(input);
    expect(m).not.toContain("demo@example.com");
    expect(m).not.toContain("john.doe+work@example.co.uk");
    expect(m).not.toContain("9876543210");
    expect(m).not.toContain("555-0132");
    expect(m).not.toContain("555-0199");
    expect(m).not.toContain("([phone]");
    expect(m).toContain("₹25,000");
    expect(m).toContain("8 January 2027");
    expect(m).toContain("2027-01-08");
    expect(m).toContain("40540205");
  });

  it("26. Exact evidence offset mapping after PII masking", () => {
    const raw =
      "Reach me at founder@startup.io or +1 (415) 555-0132. Include a contact form by 10 Feb 2027.";
    const { masked, resolveQuote } = maskWithMap(raw);
    expect(masked).toContain("[email]");
    expect(masked).toContain("[phone]");
    const loc1 = resolveQuote("Include a contact form by 10 Feb 2027.");
    expect(loc1).toEqual({
      quote: "Include a contact form by 10 Feb 2027.",
      start: raw.indexOf("Include a contact form by 10 Feb 2027."),
    });
    const loc2 = resolveQuote("Reach me at [email] or [phone].");
    expect(loc2?.quote).toBe("Reach me at founder@startup.io or +1 (415) 555-0132.");
  });

  it("27-30. Scenarios, question ranking, and professional copied output", () => {
    const rChallenge = start("Build a modern website quickly.");
    const top4 = issues(rChallenge).slice(0, 4).map((q) => q.label);
    expect(top4).toEqual(["Pages", "Deadline", "Handover", "Content"]);
    expect(issues(rChallenge)[4]?.label).toBe("Style");

    // Logo design should not prioritize website hosting over file formats
    const rLogo = start("Design a minimalist logo for our coffee brand.");
    const handoverQ = issues(rLogo).find((q) => q.label === "Handover");
    expect(handoverQ?.text).toContain("file formats");

    // Output separates exclusions from tasks
    let rOut = start("Build a website. No online payments.");
    for (const f of rOut.facts) rOut = approve(rOut, f.id);
    const brief = output(rOut, false);
    const checklist = output(rOut, true);
    expect(brief).toContain("Exclusions\n• No online payments.");
    expect(checklist).toContain("EXCLUSIONS (VERIFY ABSENT)");
    expect(checklist).toContain("Verify excluded: No online payments.");

    // Scenario resolution & reopening
    let rScen = start("Upload-ready files are enough. Launch even if the photographs arrive late.");
    for (const f of rScen.facts) rScen = approve(rScen, f.id);
    expect(resolveCase(rScen, scenarios[0])?.choice).toBe("files");
    expect(resolveCase(rScen, scenarios[1])?.choice).toBe("continue");
    rScen = reply(rScen, "You must deploy the website.");
    expect(resolveCase(rScen, scenarios[0])).toBeUndefined();
  });
});

describe("12 Unseen Industry Requests (Synthetic Benchmark)", () => {
  const industries = [
    {
      name: "Bakery",
      text: "We need a 4-page bakery website with custom cake order form and photo gallery by 20 March 2027. No online payments.",
      expectedQuotes: ["bakery website", "4-page", "cake order", "photo gallery", "No online payments."],
    },
    {
      name: "Restaurant",
      text: "Hi team, build a restaurant website with table reservations and menu page. We will provide all photos.",
      expectedQuotes: ["restaurant website", "table reservations", "menu page"],
    },
    {
      name: "Dental clinic",
      text: "Create a dental clinic website with appointment booking and doctor profiles. Launch by 1 April 2027.",
      expectedQuotes: ["dental clinic website", "appointment booking"],
    },
    {
      name: "Wedding photography",
      text: "Portfolio website for wedding photography with a gallery and contact form. Deliver upload-ready files only.",
      expectedQuotes: ["gallery", "contact form", "Deliver upload-ready files only."],
    },
    {
      name: "Freelance portfolio",
      text: "Build a developer portfolio site. Budget is $1,200. Do not include a blog.",
      expectedQuotes: ["developer portfolio site", "Budget is $1,200.", "Do not include a blog."],
    },
    {
      name: "Ecommerce",
      text: "Build an online store with shopping cart and Stripe checkout. Wait for the product photos if they are late.",
      expectedQuotes: ["online store", "shopping cart", "checkout", "Wait for the product photos if they are late."],
    },
    {
      name: "Travel booking",
      text: "Travel booking portal with search and registration. You must launch the site on our domain.",
      expectedQuotes: ["Travel booking portal", "search", "registration", "You must launch the site on our domain."],
    },
    {
      name: "SaaS marketing website",
      text: "B2B SaaS marketing website with pricing page and Calendly embed. No e-commerce or checkout.",
      expectedQuotes: ["marketing website", "Calendly embed", "No e-commerce or checkout."],
    },
    {
      name: "Mobile application",
      text: "Build a mobile application for iOS and Android with push notifications and login.",
      expectedQuotes: ["mobile application"],
    },
    {
      name: "Logo design",
      text: "Design a logo for our studio. Budget is ₹15,000. Deliver source files by 12 February 2027.",
      expectedQuotes: ["Design a logo for our studio.", "Budget is ₹15,000."],
    },
    {
      name: "School website",
      text: "School website with 6 pages, newsletter signup, and event calendar. We will supply all text.",
      expectedQuotes: ["School website", "6 pages", "newsletter", "We will supply all text."],
    },
    {
      name: "NGO website",
      text: "NGO website with donation form and volunteer registration. Launch without photos if delayed.",
      expectedQuotes: ["NGO website", "registration", "Launch without photos if delayed."],
    },
  ];

  it.each(industries)("$name extracts expected scope without unsupported confirmations", ({ text, expectedQuotes }) => {
    const r = start(text);
    // Zero unsupported confirmations before human review
    expect(accepted(r)).toHaveLength(0);
    expect(r.facts.every((f) => verified(r, f))).toBe(true);
    const joined = r.facts.map((f) => f.quote).join(" | ");
    for (const q of expectedQuotes) {
      expect(joined.toLowerCase()).toContain(q.toLowerCase().replace(/\.$/, ""));
    }
  });
});
