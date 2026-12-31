# Test evidence · 31 December 2026 UTC

Cloud Linux, Node 24.24.0, npm 11.21.3, Chromium 158.0.8127.0. All messages were synthetic. Browser runs used fresh Playwright contexts, with no authentication or persistent storage. All counts below are from the final suite and exclude reruns.

| Target | Passed | Failed | Skipped within suite | Raw evidence |
|---|---:|---:|---:|---|
| Vitest, review rules and server API | 51 | 0 | 0 | reports/unit.txt |
| Next.js production over loopback | 10 | 0 | 0 | reports/browser.txt |
| Standalone HTML over file URL | 6 | 0 | 0 | reports/standalone.txt |
| Total checks | 67 | 0 | 0 | reports/build.txt also records typecheck, HTML generation and webpack |

**Two external checks not run** — live Gemini inference (no API key) and signed-out public demo verification (no public deployment authorised). The repository has not been published or checked for judge access. No feedback from freelancers, independent human review, physical phone, screen reader or cross-browser results are claimed. Viewport testing uses headless Chromium.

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


## Round 2 Bug-Fix & Live Verification · 31 December 2026 IST

Windows 11, Node v24.13.1, Chrome 156.0.8078.74. Historical counts above are preserved as-is; updated suite results after Phase 1–8 fixes:

| Target | Passed | Failed | Skipped | Notes |
|---|---:|---:|---:|---|
| Vitest (`engine.test.ts`, `regression.test.ts`, `api.test.ts`) | 72 | 0 | 0 | Includes 30 baseline cases (with `"Can we add a blog?"` updated to `Feature`), 21 regression/industry tests, 6 API tests |
| Next.js production (`tests/browser.mjs`) | 9 | 0 | 0 | Includes real Chromium clipboard, 375px mobile, and mock Gemini flows |
| Standalone HTML (`tests/browser.mjs --offline`) | 6 | 0 | 0 | Verified over `file://` URL |
| Responsive & UX checks (`360×740`–`1920×1080`) | 6 | 0 | 0 | 0 horizontal overflow, 0 404s (`/icon.svg` added), Edit-session Undo, repeated excerpts, and filters verified. (`320×568` timed out on Playwright pointer click after sample `#request` focus) |
| Live Gemini `/api/extract` (`gemini-3.1-flash-lite`) | 1 | 0 | 0 | Synthetic dental-clinic prompt: HTTP 200, 1,245–2,034 ms, 5/5 structured candidates verified against source |
