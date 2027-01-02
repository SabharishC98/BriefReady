# MeetAndHack · Round 2 final checklist

Delulu · Sabharish C · solo leader · one submission only

The build window opened 31 December 2026 at 10:00 IST. Freeze code, documentation, deployment and commits by **2 January 2027 at 08:00 IST**. Reserve the remaining two hours for access checks and submitting before **10:00 IST**. Confirm any organiser updates. No Round 3 is scheduled.

| # | Requirement | Evidence or blocker |
|---|---|---|
| 1 | Working project link | [Open BriefReady](https://briefready-wheat-three.vercel.app) · Verified signed out on 1 January 2027. |
| 2 | Source repository | [Public repository](https://github.com/SabharishC98/BriefReady) checked anonymously. The deployed code is on main. |
| 3 | Final product PDF | [BriefReady_Final.pdf](BriefReady_Final.pdf) · Four pages. Attach this file manually. |
| 4 | Complete feature list | [Feature list and implementation](README.md#feature-list-and-implementation) |
| 5 | Architecture and implementation | [Architecture](README.md#architecture) · [AI quota controls](README.md#ai-quota-controls) · [Data and deployment](README.md#data-gemini-and-deployment) |
| 6 | Changes from the proposal | [Proposal comparison and remaining gaps](JUDGING_AUDIT.md#what-changed-against-the-actual-proposal) |
| 7 | Testing | [Test evidence](TESTING.md) and [reports](reports/). Add real participant observations separately if collected before freeze. |
| 8 | Roadmap | [Roadmap with completion criteria](JUDGING_AUDIT.md#roadmap-with-completion-criteria) |

## Leader checks

- [ ] Review the generated implementation. Explain exact quote verification, why matching words need review, and how conflicts and masking work. Verify AI disclosures, participant details and personal contributions.
- [ ] Preserve BUILD_LOG.md and timestamped reports. Do not backdate Git history or claim the automated checks as human feedback. Never include secrets or real client text in the repository.
- [x] Check signed-out access to the app and repository.
- [x] Physical phone and screen reader checks confirmed by Sabharish.
- [x] Run production sample and custom reviews, input validation, reply conflicts, exclusion checks, clipboard exports and recovery. See the results below.
- [ ] Check links again in the submission form and attach the PDF. Only Sabharish submits the form once. Save the receipt. No automatic submission took place.

[Judging audit and proposal comparison](JUDGING_AUDIT.md) · [Five-freelancer pilot protocol](PILOT.md)

## Latest verification · 2 January 2027 IST

[Open BriefReady](https://briefready-wheat-three.vercel.app) · [Deployed source 4a88c1f](https://github.com/SabharishC98/BriefReady/commit/4a88c1f9f301d8c1c3712442cb1f1e232c22f88b)

**Start with Review request.** This runs locally without an account, API key or analysis request. In the Studio website example, approve “No online payments.” Both copied documents list the exclusion and omit the tentative blog.

**Optional AI.** Use Gemini opens a masked preview. Gemini alone never sends it to Groq. The separate backup option allows one Groq attempt if Gemini reports a quota or credit error (HTTP 429 or 402). Both providers must return source-matched quotes. Review sensitive text before sharing. Replies stay local.

**Limits.** Vercel allows 12 extraction requests per public IP per minute. Each running server instance also limits valid requests to 60 per IP per hour. Visitors on the same Wi-Fi may share that allowance. A BriefReady limit opens local review immediately without calling either provider. Draft recovery, replies and exports remain available.

| Check | Verified result |
|---|---|
| Unit tests and TypeScript | 226/226 passed and type checking passed |
| Scripted proposal audit | 30/30 synthetic journeys passed |
| Public and portable clipboard comparison | All 80 live Chrome copies matched the archived portable exports across 16 client exchanges. Eight included a final check after resolving changes. |
| Firefox release checks | 12/12 stress cases passed and encrypted recovery worked. |
| Signed-out Chrome on Vercel | 16/16 workflows passed, including emulated mobile and clipboard checks. Provider success and failure scenarios in this suite used mocks. |
| Recovery and console | Encrypted restore, lock, competing tabs, deletion and storage failures passed. No console errors at 360px and 1280px. |
| Groq fallback | A simulated Gemini 429 in the local route triggered a real Groq request. Six quotes matched the masked synthetic input. |
| Production firewall | Request 13 received HTTP 429. Local copies worked during the block. After expiry, live Gemini returned six matching quotes. |

[Testing notes](TESTING.md) · [80 synthetic clipboard exports](reports/scope-exports.json) · [Build log](BUILD_LOG.md)

**Check exclusions.** Approve “Add a course catalog. Add search.” Then add “We no longer need the course catalog.” Search stays approved. Dismiss the original catalog request and approve the exclusion before copying.

**Quantity and payment checks.** A change from six lesson plans to ten now reopens the count. After dismissing an old 30% deposit, a new 50% deposit alongside 70% on delivery raises a 120% warning. Both copies withhold those payments until the conflict clears. Review unfamiliar units, partial schedules and percentages based on different amounts manually. These checks assume one project total. See [34 clipboard samples](reports/schedules.json) and the [device and pilot checklist](PILOT.md). The final live check covered 34 matching clipboard copies and four more from a combined request.

**Try a changed agreement.** Approve “Edit six podcast episodes. Include two rounds of revisions. Budget £1,200.” Add “Make that eight episodes instead of six. Only one round of revisions is included.” Both copies keep the budget while the episode count and revision allowance reopen. Dismiss each old instruction and approve its replacement. The new figures appear in both copies.

Sabharish confirmed that the workflow worked on a physical phone and with a screen reader. Automated checks used emulation. The real-world pilot remains pending. No time savings are claimed.

For the pottery studio request, both exports retain online booking and the £2,400 project budget. The conditional £100 deposit threshold and launch date stay out of confirmed scope. The Questions tab still suggests missing details. The exported open decisions cover only unresolved review items.

ChatGPT and Claude assisted Round 1 planning. Codex assisted implementation, testing and documentation. Antigravity assisted subsequent improvements. Codex performed this latest regression pass. Codex merged and deployed the tested revision at the participant’s request. Nothing has been submitted.

## Submission form answers

### The list of features you completed

```
Review pasted client requests locally without an account or API key
Trace each proposed requirement to its exact source quote
Approve, edit, dismiss or flag unclear requirements
Compare alternative definitions of done using concrete scenarios
Select, edit and copy up to four priority clarification questions
Add client replies and reopen conflicting approvals while preserving unrelated decisions
Check changes to quantities, revision allowances, durations and payment milestones
Withhold recognized payment schedules above 100% from confirmed scope
Copy a project brief with exclusions and open decisions
Copy a separate deliverables checklist with acceptance checks
Copy a private evidence record with source locations
Save, lock, restore and delete an optional encrypted browser draft
Use optional Gemini analysis with separately authorized Groq fallback
Navigate by keyboard and review on mobile with screen-reader support
```

### Technology and implementation details

I built BriefReady with Next.js, React, TypeScript and Tailwind CSS and deployed it on Vercel. The web app and portable HTML edition share a browser-based review engine. It stores the original text and character positions for each quote, so the reviewer can trace every approved item back to the client.

The optional /api/extract route sends a masked preview to Gemini (gemini-3.1-flash-lite) with consent. If Gemini reports a quota or credit error, a separately authorized Groq request uses openai/gpt-oss-20b. Zod validates the response structure and the app checks quotes against the source. Keys stay server-side. Vercel and application rate limits protect both providers. Local review remains available during outages.

The hardest part was updating an agreement without losing valid approvals. Reply Diff compares decisions across messages. Both exports recheck conflicts and payment totals, so a revised deposit cannot silently produce a 120% schedule. I tested the engine with Vitest and verified actual clipboard contents with Playwright.

### What changed from your original proposal, and why?

I kept the three Round 1 ideas — Receipt Lock, Forks and Reply Diff. Testing showed that a quote can be accurate while the commitment is still unclear. I added a pending state and explicit approval, narrowed scenarios to concrete handover decisions and separated discovery questions from unresolved scope in the exports.

I made local review the default and added a portable edition so freelancers can work privately without an API key. I added encrypted recovery for interrupted reviews and an optional Groq fallback for Gemini quota failures. Client reply tests also led me to add quantity, revision and payment checks.

### What does NOT work yet?

BriefReady can miss implied changes, unfamiliar wording and several conditions combined in one sentence. A bare reply such as “make it ten” may need the client to name the item. Payment checks assume percentages refer to one project total. Review separate fee bases manually. Masking can miss personal details, so check the preview before enabling AI.

Draft recovery is optional, local to the browser and expires 24 hours after the last save. The real-world pilot with freelancers and startup users is pending, so I have no measured time savings to report.
