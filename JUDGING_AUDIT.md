# BriefReady · Judging audit

31 December 2026 · Team Delulu · Sabharish C

This is an engineering estimate using the five weights supplied by the participant. A judge must be able to open the tested revision for the product scores to be meaningful. An inaccessible demo may block assessment altogether. The public repository was checked earlier in the build window. The review branch keeps this revision separate from main.

## Current estimate · 90/100

| Criterion | Previous | Current | Evidence and remaining risk |
|---|---:|---:|---|
| Product completeness | 21/25 | 23/25 | Optional encrypted recovery covers reopening, editing, locking, deletion and expiry. The portable edition works without a key. No public app URL has been verified. |
| Progress against the proposal | 17/20 | 17/20 | All three differentiators and the 30-request evaluation are implemented. Neither a hosted demonstration nor the planned five-freelancer comparison is complete. |
| Reliability | 17/20 | 18/20 | Added tests for damaged and stale drafts, ambiguous dates, qualified lists, unrelated approvals and storage failures. English heuristics and device variability remain risks. |
| Usability and fit | 16/20 | 18/20 | Added keyboard skip links, visible focus, dialog focus return, source navigation, forced colours, reduced motion and recovery. No measured freelancer outcomes, screen reader test or physical phone result. |
| Documentation and roadmap | 14/15 | 14/15 | Updated the report, recovery instructions, release evidence and repeatable tests. A verified public demonstration is still missing. |

The previous score was 85. The five additional points reflect implemented, tested changes. A score of 95 would require stronger delivery and user evidence than the current record supports.

## Historical estimate before recovery and accessibility work

| Criterion | Before | After | Evidence and deductions |
|---|---:|---:|---|
| Product completeness | 19/25 | 21/25 | The keyless workflow covers intake, evidence, questions, decisions, reply review and separate copy actions. The evidence record now traces claims to exact locations. No working public app URL is verified. Closing a tab loses the review. |
| Progress against the proposal | 16/20 | 17/20 | All three proposed improvements work. The new 30-request audit measures changes through reconciliation. Deployment and the planned five-person trial remain outstanding. |
| Reliability under normal use | 15/20 | 17/20 | Refreshed tests cover filtered replies, late-content rules, unchanged approvals and conflict resolution. Limited English patterns can miss aliases, multi-project boundaries and complex exceptions. No physical-device result. |
| Usability and real-world fit | 14/20 | 16/20 | Replies now show what reopened, disputes link back to evidence, and print and app examples match their context. Human usefulness, time savings and accessibility with assistive technology remain unmeasured. |
| Documentation and roadmap | 11/15 | 14/15 | The four-page PDF, reproducible checks, roadmap and traceability table now match. The final public revision and demo links cannot yet be compared with the tested build. |
| **Total** | **75/100** | **85/100** | The sum is a review estimate. It does not predict eligibility or placement. |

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
| Hosted review and public code | Public base repository and separate review branch, no verified public app link | Follow SUBMISSION.md when publication is authorized. |

## Highest risks before judging

1. A judge opening the remote base may see older behaviour. Before any submission, compare the published revision, final report and deployed build. Verify the demo signed out. Development freeze is 2 January 2027 at 08:00 IST.
2. The benefit remains a hypothesis. A small consented pilot would establish whether scenarios actually help freelancers settle handover. Report all failures and partial results.
3. Use an unfamiliar request in the demo. Show exactly how to correct a missed phrase and leave an ambiguous item open. Never promise arbitrary-language understanding.
4. Review any private record before sharing it. The record quotes original text, including neighbouring conditions and potentially personal details. The ordinary brief and checklist omit this evidence appendix.

## Roadmap with completion criteria

- First run the matched pilot and publish consented aggregate counts. Use observed failures to choose the next improvement.
- Add revision limits and booking cancellations only after tests cover an explicit agreement, exception, contradictory reply, correct copied output and preservation of an unrelated approval.
- Have bilingual reviewers independently label Tamil-English requests. Track missed exclusions and unsupported approvals separately, resolve disagreements and publish the sample size before expanding language claims.
