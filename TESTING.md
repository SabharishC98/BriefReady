# Test evidence · BriefReady

[Judging audit and proposal comparison](JUDGING_AUDIT.md) · [Five-freelancer pilot protocol](PILOT.md)

## Latest verification · 1 January 2027 IST

[Open BriefReady](https://briefready-wheat-three.vercel.app) · [Deployed source 1eaa358](https://github.com/SabharishC98/BriefReady/commit/1eaa35802d97b2fec02359640921782045fb7e92)

Local review remains the default. The production site also offers Gemini and an optional Groq backup with separate consent. The latest suite passed 220 tests. A simulated Gemini HTTP 429 triggered a real Groq call with a masked synthetic request. Six returned quotes matched the source.

The AI endpoint shares a 12-request per minute allowance per public IP across both providers. A second in-memory safeguard limits sustained use to 60 valid requests per hour per IP per running server instance. People sharing Wi-Fi can share an allowance. If throttled, continue with local review immediately. Replies, exports and draft recovery use no AI quota.

### Quantities, removals and commercial terms

The previous release allowed an included course catalog to appear as an exclusion at the same time. It also accepted contradictory revision allowances. Fifteen of the first 19 new checks failed before the changes. The expanded suite includes 26 tests for these behaviours and related edge cases. Both exports use the same conflict filter, including when a previously confirmed review is loaded.

Run `node tests/client-replies.mjs --terms` to exercise the eight new cases alone. Omitting the flag runs all 16. This replaces the system clipboard with synthetic data. The [export report](reports/scope-exports.json) includes the original request, reply and actual brief and checklist from each stage. The first eight cases cover two stages and the next eight cover three, including resolution. Counts are 32 + 48 = 80 clipboard reads per build.

The local rules compare common English wording. They cannot settle every indirect reference, interpret every exception or audit a payment schedule for mathematical completeness. Check the original wording before sharing a quote. Separate complex obligations into distinct sentences where possible.

### Throttling checks

A live test sent 12 synthetic requests without consent. All returned 400 before provider access. The 13th returned 429 at the firewall. During the block a 375px emulated phone copied a brief with zero POSTs. Selecting the AI option with Groq backup received 429 and opened a usable local checklist. Unit tests cover rolling-window expiry, distinct visitors, parallel admissions and rejected requests reaching neither provider. The browser suite also mocks a 429 with Retry-After.

### Earlier clipboard checks · 1 January 2027

All 185 unit tests and 30 scripted proposal journeys passed. Eight new synthetic requests and replies produced [32 clipboard exports](reports/client-replies.json) on the public site. All matched the portable build. Four additional conflict resolutions passed in both copies. The review now handles coordinated removals, retained deadlines, newsletter signup, full-text search and the distinction between launching and hosting.

Run `node tests/client-replies.mjs` with URL and CHROMIUM_PATH set as described in the README. The test overwrites the clipboard with synthetic examples. Set COPY_REPORT to a new file path to save the results. It tests 360px touch emulation and 1280px desktop, compares both copies with the visible scope and checks specific required and disputed terms. The report covers the initial and unresolved stages. In separate live checks at 375px, dismissing obsolete claims and approving the revised wording produced the following results.

| Scenario | Confirmed after resolution |
|---|---|
| Cycling club | Search and £1,850 retained. Event registration and route maps both excluded. |
| Publisher | Cover design on 3 June retained once. Print proofs moved from 9 to 12 June. |
| Theatre | Newsletter signup retained once, analytics excluded and budget revised to £3,200. |
| Retreat | Launch confirmed while hosting remained excluded. |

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

### Conditional scope and exports

Three new unit cases failed before the change. Four new cases now cover two threshold examples, a disputed feature and a tentative instruction. Two new browser cases compare the copied brief and checklist against the visible scope and check the unresolved section. Public runs allow 15 seconds for browser operations. An initial sandbox loopback connection failed. The rerun on a reachable loopback server passed. Keyless tests probe the endpoint separately, while configured local builds exercise three mocked provider paths.

### Earlier recovery and accessibility pass

The previous judging build passed 138 Vitest cases. This pass adds 30 parsing and 5 encrypted-storage cases. Fifteen of the first 19 parsing probes failed before the fixes. Later probes added invalid neighbouring dates, budget exclusions, priced features, inline and unbulleted headings, and additional leading conditions. The final suite passed 173/173. The proposal audit was rerun independently.

The earlier 85 standard browser cases exclude these additional checks.

- The recovery workflow passed on Chrome, Edge and Firefox on loopback and over file URLs. Recovery verifies opt-in, ciphertext, passphrase failure, restored evidence and question edits, checklist completion, manual lock, competing tabs, deletion, quota failures, unavailable storage and no outbound POST during the synthetic workflow. Use one editing tab. The change detector is not a collaborative editing protocol.
- Chrome ran axe-core 4.14.1 on entry, guide, recovery, evidence, source dialog, reply, comparisons, questions and the reviewed document in both editions. The baseline flagged seven source labels. The final runs reported no violations under the selected WCAG A/AA tags. Keyboard checks covered skip navigation, Escape focus return, section focus and forced-colour reflow at 320 pixels. This is automated evidence only. It cannot establish full WCAG conformance or screen reader usability.
- A fresh live Gemini call with the synthetic museum request returned HTTP 200 and four exact quotes. Full-text search was retained, advertising was excluded, the tentative audio guides stayed out of both copied outputs and no late-content question appeared. The standard browser tests used an empty key and mocks.
- During concurrent verification Firefox timed out once loading the first standalone page. An isolated rerun passed. The initial two-tab test used an incompatible Playwright convenience context. Switching to an explicit browser context allowed the real second page to run.

With Node 24, npm ci, a loopback production server and a compatible browser, run the following commands. Set CHROMIUM_PATH for a system browser or install Playwright Chromium. Append --offline to each browser command for the file edition. The stress and recovery scripts also accept --firefox with Playwright Firefox installed.

    npm run typecheck
    npm test
    node tests/proposal-audit.mjs
    npm run offline
    npm run build
    node tests/browser.mjs
    node tests/stress-browser.mjs
    node tests/recovery.mjs
    node tests/accessibility.mjs

### Historical judging audit

The earlier stress build passed 128 Vitest checks and 79 browser cases. The current build adds ten engine checks in tests/judging.test.ts and three Chrome journeys in each edition. The tests verify a reply cannot disappear behind a status filter, disputes can be resolved from the brief, the private evidence record carries location references, and launch rules appear as acceptance decisions. Print and mobile handover cases cover agreement and contradiction. No new live call was made during this audit.

Run **node tests/proposal-audit.mjs** with Node 24. See [30 scripted journeys](reports/proposal-audit.txt). The script attempts every available approval, checks two labelled requirements and a seeded uncertainty, adds one reply, tries approval before reconciliation, dismisses the superseded item and approves the replacement. It checks both generated text formats. All 60 tracked items were present initially. Zero cases admitted an unverified quote or a seeded uncertain clause. Zero updates failed the scripted checks. These are narrow, deterministic assertions with overlapping examples, not an independent human accuracy estimate. The real copy controls are tested separately in Playwright.

### Stress pass

The 37 cases in tests/stress.test.ts include ten feature removal and restoration sequences. The first 20 cases exposed 18 failures on the previous implementation. Six further failures covered retention duplication, audience-specific changes, disabling sign-in, ambiguous rescheduling, mixed polarity and replacing then removing a feature. A live copy check exposed a final false dependency between full-text search and late content.

Chrome 156.0.8078.74 and Edge 159.0.4402.78 used native clipboard readback on loopback. Firefox 162.0.1 and all standalone runs exercised the manual copy dialog. The stress harness compares every copied scope item to the visible checklist, accounting for section order, exclusion prefixes and Windows line endings. It also checks expected and forbidden text, conflicting questions and overflow. Five small-screen journeys run twice per context at widths from 320 to 390 CSS pixels. No forced clicks or fixed waits. Headless desktop engines do not reproduce physical keyboards or every device-specific behaviour.

[Chrome clipboard transcript](reports/stress-chrome.txt) · [Edge clipboard transcript](reports/stress-edge.txt) · [Firefox copy transcript](reports/stress-firefox.txt) · [Chrome standalone transcript](reports/stress-offline.txt). Transcripts show the scope and acceptance sections. Assertions also inspect the full copied text.

The real no-key route returned 503. Mock responses cover provider failure and repeated-quote uncertainty. Separately, two live calls through the local consent UI returned HTTP 200 for the same synthetic museum request. One was a baseline and one followed the extraction fixes. Each returned four exact quotes. The second check verified both copy dialogs after approval. The portal and full-text search were included, advertising was excluded, and tentative audio guides stayed out. The final late-content question change was then verified locally and in the browser matrix. No further live call was required. Provider availability and future outputs may vary.

To repeat, start the production server on loopback with an empty Gemini key, set URL and CHROMIUM_PATH for Chrome or Edge, then run node tests/stress-browser.mjs and node tests/stress-browser.mjs --offline. Install the Playwright Firefox browser and append --firefox to each command for Firefox. These scripted runs do not send prompts to Gemini. Use a test desktop because the native clipboard checks overwrite clipboard contents.

## Historical regression pass · 31 December 2026 IST

The following historical checks predate the release. See the public verification above for current access and results.

| Check | Result |
|---|---|
| TypeScript, standalone generation and Next.js webpack production build | Passed |
| Vitest | 91/91 |
| Playwright, loopback production with empty Gemini key | 13/13 |
| Playwright, regenerated standalone file | 9/9 |

Chrome 156.0.8078.74 on Windows. These are automated synthetic checks. Gemini success and failure used mocked responses. The real missing-key route returned 503. No live inference was verified in this pass. Earlier runs follow below.

The initial production mouse and touch attempts at 320×568 timed out. Standalone transitioned but failed the added focus check. After the layout fix both editions passed immediate click and tap without forced actions or test sleeps. The browser suite also checks copied brief and checklist text after dismissing the original login decision and approving its removal.

The 19 cases in tests/decisions.test.ts include composite budgets, unfamiliar features, coordinated operations, independent milestones, uncertainty and polarity disagreement, exclusion context, canonical conflict pairs, and preservation of approved handover scenarios. The first baseline run had 14 failures among 15 new tests. Four further cases were added during development. The earlier reports directory remains historical.

## Historical cloud run

Cloud Linux, Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0. All messages were synthetic. Browser runs used fresh Playwright contexts, with no authentication or persistent storage. All counts below are from the final suite and exclude reruns.

| Target | Passed | Failed | Skipped within suite | Raw evidence |
|---|---:|---:|---:|---|
| Vitest, review rules and server API | 51 | 0 | 0 | reports/unit.txt |
| Next.js production over loopback | 10 | 0 | 0 | reports/browser.txt |
| Standalone HTML over file URL | 6 | 0 | 0 | reports/standalone.txt |
| Total checks | 67 | 0 | 0 | reports/build.txt also records typecheck, HTML generation and webpack |

**Historical baseline before deployment** — live Gemini inference (no API key) and signed-out public demo verification (no public deployment authorised). The repository has not been published or checked for judge access. No feedback from freelancers, independent human review, physical phone, screen reader or cross-browser results are claimed. Viewport testing uses headless Chromium.

## What was measured

- The first 30 rows in tests/engine.test.ts pair a synthetic message with explicit expected topic, state, negation and handover choice. Codex wrote these labels individually, independently of calling the parser. They have not been validated by a human annotator. All 30 first-candidate checks matched, including exact source and initial approval gating. Zero expected first clauses were missed and zero blocked first candidates entered scope through the tested approval attempt. This is a regression set, not a real-world precision, recall or unsupported-claim estimate. Additional clauses and meaning were not exhaustively scored.
- Fifteen further engine cases exercise supporting words, changes to source or wording, separate owners, negative conditions, conditional context, dates, counts, payment exclusions, scenario decisions, question order, duplicate replies, masking and restored conflicts.
- Six route tests cover missing consent and key, mock success including a fabricated quote, invalid schema, quota response and failed connection. The production browser used the real local endpoint for the missing-key 503 and intercepted two different responses for UI success/failure. No request was sent to Google.
- On each target a fresh desktop and 375px context each completed Studio website and a custom travel portal twice, using New review between attempts. The tests locate exclusions, approve, copy via a blocked-clipboard fallback, review replies and reopen conflicts. A 360px journey exercises a second scenario. The Next.js suite additionally wrote and read back the real headless Chromium clipboard with permissions granted. Keyboard coverage includes Ctrl+Enter and Escape. Other tests cover bad input, undo, question edits, invalid excerpts, stale approvals and instruction-like text.
- Production and standalone cover overlapping behavior. The total counts test cases, not unique users. See README.md for exact rerun commands. The cloud used an explicit loopback host and a temporary test browser because the stock Chromium wrapper lacked its binary.

## Failures and fixes

An early typecheck ran before Desk existed. The production server needed explicit loopback binding in this sandbox. An initial browser selector counted the introductory word “hypothetical” in addition to four rule labels. Two journeys stopped there (reports/initial-browser.txt). Exact label matching corrected the test. Later rule refinements addressed negated launches and separate content owners. Final results above supersede earlier attempts. See BUILD_LOG.md for chronology.

## Package reproduction

reports/reinstall.txt covers a separate extraction of the release candidate, npm ci using the cloud npm cache, typecheck, Vitest, generation and byte comparison of the standalone HTML, production build and standalone browser checks. These repeat checks are excluded from the totals. npm warnings about the environment proxy and esbuild install-script policy are retained. The ZIP does not contain dependencies. A new machine needs package access for a source build. The included standalone file works without an install.


## Historical Round 2 Bug-Fix & Live Verification · 31 December 2026 IST

Windows 11, Node v24.13.1, Chrome 156.0.8078.74. Historical counts above are preserved as-is; updated suite results after Phase 1–8 fixes:

| Target | Passed | Failed | Skipped | Notes |
|---|---:|---:|---:|---|
| Vitest (`engine.test.ts`, `regression.test.ts`, `api.test.ts`) | 72 | 0 | 0 | Includes 30 baseline cases (with `"Can we add a blog?"` updated to `Feature`), 21 regression/industry tests, 6 API tests |
| Next.js production (`tests/browser.mjs`) | 9 | 0 | 0 | Includes real Chromium clipboard, 375px mobile, and mock Gemini flows |
| Standalone HTML (`tests/browser.mjs --offline`) | 6 | 0 | 0 | Verified over `file://` URL |
| Responsive & UX checks (`360×740`–`1920×1080`) | 6 | 0 | 0 | 0 horizontal overflow, 0 404s (`/icon.svg` added), Edit-session Undo, repeated excerpts, and filters verified. (`320×568` timed out on Playwright pointer click after sample `#request` focus) |
| Live Gemini `/api/extract` (`gemini-3.1-flash-lite`) | 1 | 0 | 0 | Synthetic dental-clinic prompt: HTTP 200, 1,245–2,034 ms, 5/5 structured candidates verified against source |
