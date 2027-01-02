# BriefReady · Evidence for the five judging criteria

31 December 2026 · Team Delulu · Sabharish C

[Try the public app](https://briefready-wheat-three.vercel.app) · [Read the report](BriefReady_Final.pdf) · [Review test results](TESTING.md)

| Criterion | Evidence to inspect |
|---|---|
| Product completeness (25) | Paste a request, approve exact excerpts, compare acceptance scenarios, review a reply and copy both documents. Encrypted draft recovery is optional. |
| Progress against the original proposal (20) | The table below maps commitments to demonstrations and explicitly identifies the outstanding freelancer study. |
| Reliability under normal use (20) | Tests cover contradictions, preserved approvals, exact copied text, conditional thresholds, quota failures and concurrent tabs. Complex English still requires judgement. |
| Usability and real-world fit (20) | Keyboard navigation, touch emulation and automated accessibility checks cover the review flow. Sabharish confirmed that the workflow worked on a physical phone and with a screen reader. Automated checks used emulation. The real-world pilot remains pending. No time savings are claimed. |
| Documentation and roadmap (15) | The README covers setup, architecture, privacy and contributions. The report shows both exports. The roadmap below defines acceptance tests. |

## Try a conditional booking request

> Build a booking site for our pottery studio. Include online booking but no deposits unless the workshop costs over £100. We can spend £2,400 including VAT. Launch by 14 May only if photos arrive by 1 May.

Approve the site, booking and budget. Compare the two copies. The £100 threshold describes the deposit policy. The £2,400 figure is the project budget. The deposit rule and launch date stay open until clarified. Missing categories remain available in Questions.

## What changed against the actual proposal

Compared with BriefReady_Project_Brief_Review.pdf dated 29 December and BriefReady_Round_1_Form.txt. The original documents include participant details and are not republished here.

| Round 1 commitment | Current implementation | How to verify |
|---|---|---|
| Review exact wording, examples and exclusions | Receipt Lock verifies source offsets. Editing invalidates approval. A private record adds quote, line, column and context. | Try the Design handoff sample. The template number should remain unclear. Approve a supported quote and inspect Evidence record under Brief & checklist. |
| Ask whether the work counts as done | Website delivery and late photos, editable design files and app store release have paired outcomes. | Compare an offline site against files-only and launch obligations. A ban on hosting alone leaves publishing ownership open. |
| Replay an answer without overwriting unrelated scope | A reply resets the evidence filter and reports reopened items and retained approvals. Conflicts are excluded from copies. | Approve “Add search. Add registration. Budget £800.” Paste “Remove registration.” Verify one reopened item and two earlier approvals. Dismiss the old registration item and approve the exclusion. |
| Edit, rank and copy four questions | Estimated dependency ranking, manual ordering, hiding and separate copy controls | Use “Build a modern website quickly.” Pages, date, handover and content should lead. Style remains open. |
| Gemini, preview and human control | Local-first analysis, optional masked request, server-side validation, manual fallback and no automatic sending | See TESTING.md for the earlier live checks and current mocked and keyless journeys. |
| Thirty labelled synthetic requests | Existing single-message fixtures plus 30 multi-step scripts with two tracked items each | Run node tests/proposal-audit.mjs. See reports/proposal-audit.txt. |
| Five freelancer comparisons | Protocol prepared, zero participants tested | See PILOT.md. Do not present automated runs as user feedback. |
| Hosted review and public code | Public main and signed-out Vercel demo verified | See [release evidence](SUBMISSION.md). |

## Highest risks before judging

1. Recheck public links before submission. Use the application revision linked from the README.
2. The benefit remains a hypothesis. A small consented pilot would establish whether scenarios actually help freelancers settle handover. Report all failures and partial results.
3. Use an unfamiliar request in the demo. Show exactly how to correct a missed phrase and leave an ambiguous item open. Never promise arbitrary-language understanding.
4. Review any private record before sharing it. The record quotes original text, including neighbouring conditions and potentially personal details. The ordinary brief and checklist omit this evidence appendix.

## Roadmap with completion criteria

- First run the matched pilot and publish consented aggregate counts. Use observed failures to choose the next improvement.
- Extend the tested revision and cancellation cases to nested exceptions, partial refunds and allowances per deliverable. Check both copies and independent approvals for each new case.
- Have bilingual reviewers independently label Tamil-English requests. Track missed exclusions and unsupported approvals separately, resolve disagreements and publish the sample size before expanding language claims.
