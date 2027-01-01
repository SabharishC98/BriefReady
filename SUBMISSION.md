# MeetAndHack · Round 2 final checklist

Delulu · Sabharish C · solo leader · one submission only

The build window opened 31 December 2026 at 10:00 IST. Freeze code, documentation, deployment and commits by **2 January 2027 at 08:00 IST**. Reserve the remaining two hours for access checks and submitting before **10:00 IST**. Confirm any organiser updates. No Round 3 is scheduled.

| # | Requirement | Evidence or blocker |
|---|---|---|
| 1 | Working project link | [Open BriefReady](https://briefready-wheat-three.vercel.app) · Verified signed out on 31 December 2026. |
| 2 | Source repository | [Public repository](https://github.com/SabharishC98/BriefReady) checked anonymously. The deployed code is on main. |
| 3 | Final product PDF | [BriefReady_Final.pdf](BriefReady_Final.pdf) · Four pages. Attach this file manually. |
| 4 | Complete feature list | README.md · Feature list and implementation |
| 5 | Architecture and implementation | README.md · Architecture and Data, Gemini and deployment |
| 6 | Changes from the proposal | JUDGING_AUDIT.md · Proposal comparison and remaining gaps |
| 7 | Testing | TESTING.md and reports/. Add real participant observations separately if collected before freeze. |
| 8 | Roadmap | JUDGING_AUDIT.md · Roadmap with completion criteria |

## Leader checks

- [ ] Review the generated implementation. Explain exact quote verification, why matching words need review, and how conflicts and masking work. Verify AI disclosures, participant details and personal contributions.
- [ ] Preserve BUILD_LOG.md and timestamped reports. Do not backdate Git history or claim the automated checks as human feedback. Never include secrets or real client text in the repository.
- [x] Check signed-out access to the app and repository.
- [ ] Confirm on a physical phone if available. Automated mobile checks used emulation.
- [x] Run production sample and custom reviews, input validation, reply conflicts, exclusion checks, clipboard exports and recovery. See the results below.
- [ ] Check links again in the submission form and attach the PDF. Only Sabharish submits the form once. Save the receipt. No automatic submission took place.

[Judging audit and proposal comparison](JUDGING_AUDIT.md) · [Five-freelancer pilot protocol](PILOT.md)

## Latest verification · 1 January 2027 IST

[Open BriefReady](https://briefready-wheat-three.vercel.app) · [Deployed source 85e0317](https://github.com/SabharishC98/BriefReady/commit/85e03175997263ecb544c273bc932dee7ae88cb6)

Local review remains the default. The production site also offers Gemini and an optional Groq backup with separate consent. The latest suite passed 194 tests. A simulated Gemini HTTP 429 triggered a real Groq call with a masked synthetic request. Six returned quotes matched the source.

The AI endpoint shares a 12-request per minute allowance per public IP across both providers. A second in-memory safeguard limits sustained use to 60 valid requests per hour per IP per running server instance. People sharing Wi-Fi can share an allowance. If throttled, continue with local review immediately. Replies, exports and draft recovery use no AI quota.

### Earlier clipboard checks · 1 January 2027

All 185 unit tests and 30 scripted proposal journeys passed. Eight new synthetic requests and replies produced [32 clipboard exports](reports/client-replies.json) on the public site. All matched the portable build. Four additional conflict resolutions passed in both copies. The review now handles coordinated removals, retained deadlines, newsletter signup, full-text search and the distinction between launching and hosting.

### Earlier release · 31 December 2026

The public site returned HTTP 200 without sign-in. Chrome passed 14 workflow and 11 stress cases. Firefox passed 11 stress cases. Checks covered touch emulation at 320–390 px, real Chrome clipboard contents and Firefox’s manual copy dialog.

Both browsers passed encrypted recovery, wrong-passphrase, lock, competing-tab, deletion and storage-failure checks. Chrome reported no automated accessibility violations in nine views. At the time, the public site had no Gemini key. The entry screen explained local-only mode and hid the unavailable Gemini action. A separate synthetic API probe checked HTTP 503. Normal review requires no provider call.

### Separate local and offline results

| Check | Passed |
|---|---:|
| TypeScript, offline generation and production build | All three |
| Vitest | 177/177 |
| Scripted proposal audit | 30/30 |
| Existing Chrome browser suite, production and standalone | 15/15 and 12/12 |
| Stress suite on Chrome, Edge and Firefox, production and standalone | 12/12 and 11/11 per browser |

The 96 local browser cases include 51 on loopback and 45 offline with repeated scenarios. Mobile tests used emulation. Configured Gemini paths used mocks in this pass. Earlier live API evidence is recorded separately in [TESTING.md](TESTING.md).

For the pottery studio request, both exports retain online booking and the £2,400 project budget. The conditional £100 deposit threshold and launch date stay out of confirmed scope. The Questions tab still suggests missing details. The exported open decisions cover only unresolved review items.

ChatGPT and Claude assisted Round 1 planning. Codex assisted implementation, testing and documentation. Antigravity assisted subsequent improvements. Codex performed this latest regression pass. Codex merged and deployed the tested revision at the participant’s request. Nothing has been submitted.
