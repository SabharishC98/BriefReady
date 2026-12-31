# MeetAndHack · Round 2 final checklist

Delulu · Sabharish C · solo leader · one submission only

The build window opened 31 December 2026 at 10:00 IST. Freeze code, documentation, deployment and commits by **2 January 2027 at 08:00 IST**. Reserve the remaining two hours for access checks and submitting before **10:00 IST**. Confirm any organiser updates. No Round 3 is scheduled.

| # | Requirement | Evidence or blocker |
|---|---|---|
| 1 | Working project link | **Blocked pending publication.** Deploy production, remove access protection and verify the signed-out URL. Local HTML alone does not fulfil the URL requirement. |
| 2 | Source repository | [Public repository](https://github.com/SabharishC98/BriefReady) checked anonymously. Ensure the reviewed fixes are present before submission. |
| 3 | Final product PDF | BriefReady_Final.pdf. Attach the reviewed version. |
| 4 | Complete feature list | README.md · Feature list and implementation |
| 5 | Architecture and implementation | README.md · Architecture and Data, Gemini and deployment |
| 6 | Changes from the proposal | JUDGING_AUDIT.md · Proposal comparison and remaining gaps |
| 7 | Testing | TESTING.md and reports/. Add real participant observations separately if collected before freeze. |
| 8 | Roadmap | JUDGING_AUDIT.md · Roadmap with completion criteria |

## Leader checks

- [ ] Review the generated implementation. Explain exact quote verification, why matching words need review, and how conflicts and masking work. Verify AI disclosures, participant details and personal contributions.
- [ ] Preserve BUILD_LOG.md and timestamped reports. Do not backdate Git history or claim the automated checks as human feedback. Never include secrets or real client text in the repository.
- [ ] Open both links in a clean, signed-out browser. Check the repository files and production app without a login, setup or key. Confirm production access on a phone.
- [ ] On production run a sample and a custom request twice, try empty and bad input, check an exclusion, approve a reply and contradict it. Verify the clipboard, new review, and error recovery. Record URL, time and outcomes truthfully.
- [ ] Check links again in the submission form and attach the PDF. Only Sabharish submits the form once. Save the receipt. No automatic submission took place.

[Judging audit and proposal comparison](JUDGING_AUDIT.md) · [Five-freelancer pilot protocol](PILOT.md)

## Latest verification · 31 December 2026 IST

[Review branch](https://github.com/SabharishC98/BriefReady/tree/review/briefready-recovery-accessibility) · This revision is separate from main. The production tests use a loopback server. A public demo URL remains unverified.

| Check | Passed |
|---|---:|
| TypeScript, offline generation and production build | All three |
| Vitest | 173/173 |
| Scripted proposal audit | 30/30 |
| Existing Chrome browser suite, production and standalone | 16/16 and 12/12 |
| Stress suite on Chrome, Edge and Firefox, production and standalone | 10/10 and 9/9 per browser |

The 85 passing browser cases include repeated scenarios on different browsers and editions. Mobile checks used emulation. No physical phone was available. Live Gemini returned four source-matched candidates on a synthetic museum request. See [test evidence](TESTING.md) for the scope and timing of the checks.

ChatGPT and Claude assisted Round 1 planning. Codex assisted implementation, testing and documentation. Antigravity assisted subsequent improvements. Codex performed this latest regression pass. No deployment, merge or submission was performed in this pass.
