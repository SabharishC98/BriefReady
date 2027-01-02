# BriefReady · Receipts

MeetAndHack final round · Team Delulu · Sabharish C (solo)

A freelancer can paste a request, check what the client actually said and copy a brief, checklist and four priority questions before quoting. An exact quote proves that the words occur. The reviewer decides what they commit the team to.

**[Try BriefReady online](https://briefready-wheat-three.vercel.app)** without an account or API key. Choose **Studio website** and **Review request**. Approve “No online payments.” and open **Brief & checklist** to see the exclusion. [Read the four-page report](BriefReady_Final.pdf).

**Offline edition.** Extract the ZIP and open **BriefReady.html** in a current desktop browser. No account, API key, internet connection or install is needed. This portable edition uses the same review engine and editor as the Next.js site. The optional Gemini button is only in Next.js. By default the review clears on refresh. Copy your work or opt in to encrypted recovery before leaving.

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

Composite extraction checks the gaps between matches and keeps unfamiliar list items available for review. For example, a contact form, donor directory and wheelchair access map can be reviewed independently. After “Remove login.”, dismiss the superseded login decision and approve the removal. Search stays confirmed. Exclusions are listed separately in the checklist.

Local rules still rely on English wording. Check unfamiliar lists, nested exceptions, pronouns, synonyms and unnamed dates against the source. A verified quote establishes provenance only. Gemini certainty warnings and disagreements over polarity block approval. Ask for explicit wording in a reply and dismiss the obsolete interpretation. Claims and related labels are advisory and never substitute for source text.

## Resume a private review

1. Paste a request, select **Draft recovery**, enter and repeat a unique passphrase of at least 12 characters, then choose **Enable encrypted autosave**. Storage is off by default. One encrypted draft is available per browser storage location.
2. Wait for **Saved · encrypted**. Under **Manage draft**, choose **Lock draft** to remove the current review from the screen. Open the same address in the same browser and use **Saved draft → Restore draft**. The passphrase cannot be reset.
3. Choose **Delete saved draft** and confirm to stop saving while keeping the current work open. Clearing the active saved review also deletes its copy. Use one tab. If another tab changes the copy, saving stops and you should copy your current work before leaving.

The encrypted copy includes the original, replies, evidence and approval states, edits, checklist completion, question order and wording, and an unfinished reply. It omits undo history and credentials. Recovery expires 24 hours after the last save. Expired data is removed when the app next checks storage. The passphrase and derived key are not written to storage by BriefReady.

The browser uses [Web Crypto AES-GCM](https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams) with a fresh 96-bit IV per save and a non-exportable 256-bit key derived using PBKDF2-SHA-256, 600,000 iterations and a random 16-byte salt. Expiry is authenticated. This protects the saved payload, not an unlocked screen, malicious scripts, extensions, clipboard history or a compromised device. Avoid shared computers. Web Crypto requires a secure context. Local file storage varies by browser and path. Private browsing, clearing storage or lost passphrases may make recovery impossible. A failed save shows a warning. Keep a separate approved copy when needed.

## Run the website

Use Node.js 24 LTS and npm. These Windows PowerShell commands assume the ZIP is in the current folder. Choose a new empty destination.

```powershell
Expand-Archive .\BriefReady.zip -DestinationPath .\review
Set-Location .\review\BriefReady
npm.cmd ci
npm.cmd run dev -- --hostname 127.0.0.1
```

Open http://127.0.0.1:3000. Stop the development server with Ctrl+C before starting production. On macOS/Linux use npm in place of npm.cmd. The lockfile is included. No environment variables are required.

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run offline
npm.cmd run build
npm.cmd start -- --hostname 127.0.0.1
```

For browser checks, open another PowerShell in the project folder with that production server running. Leave Gemini unconfigured for the 503 check. Playwright downloads Chromium on first installation.

```powershell
npx.cmd playwright install chromium
$env:URL = "http://127.0.0.1:3000"
$env:CHECK_NO_KEY = "1"
npm.cmd run browser
npm.cmd run browser -- --offline
```

Use CHROMIUM_PATH only to select an existing compatible Chromium executable. Omit CHECK_NO_KEY for configured deployments. Run the browser tests on a private test deployment or loopback. Do not send real client data for testing.

## Judge journey

1. Choose **Studio website** and **Review request**. Ctrl+Enter or Cmd+Enter also starts review. Select a quote to locate the exact words. Approve “website” and “No online payments.” The tentative blog stays open. Use **Add exact excerpt** for a missed item and give it a category.
2. Compare the two hypothetical outcomes in **Done tests**. Copy a scenario or edit and copy the first four **Questions**. You decide whether to send them.
3. **Add reply → Try sample reply → Review reply**. Inspect and approve the file handoff. Open **Brief & checklist** to see its acceptance check. Edit wording using a supported excerpt and approve again. Tick an item and copy the checklist.
4. Paste “You must launch the site.” as a new reply. The old file-only decision reopens and disappears from confirmed scope. Check the source, dismiss superseded statements (including the earlier publishing owner when applicable) and approve the replacement. If the answer is insufficient, leave the conflict open. Use **Undo** for the last evidence or reply operation.
5. Start a new review with your own text. An alternative test is “Wait for the photos.” followed by “Launch without photos.” A plain “Yes” cannot select a rule.

## Feature list and implementation

- **Intake** — one pasted request, three synthetic examples, validation, new review, original editing with a destructive reset warning, keyboard shortcuts and an in-app guide.
- **Receipt Lock** — segment and classify deliverables, pages, features, constraints, dates, responsibilities, content, style, budget and handover. Each item stores its source index, exact quote and offset. Desktop highlights appear beside evidence. Narrow screens use a context dialog. Pending means reviewable. Unclear includes examples, placeholders, tentative wording, relative dates and suspected instructions. Missing decisions have no invented source.
- **Human review** — approve, mark unclear, reconsider, dismiss, restore, add an exact excerpt (with occurrence selection when repeated), change category, filter by status (`All`, `Pending`, `Confirmed`, `Unclear`, `Conflicts`), edit brief and checklist separately, and multi-step edit-session Undo. Editing revokes approval and checklist completion. Restrictions and handover decisions require the full wording. Other edits must remain contiguous excerpts. Copy uses only currently verified, approved, unblocked facts, with exclusions separated from deliverable tasks. Open decisions say “To be confirmed”.
- **Forks** — compare file delivery with public launch and waiting for photos with continuing. Logo and print requests compare final artwork with editable files. Mobile requests compare an installable build with an app store release. All comparisons remain hypothetical. A matching approved choice is highlighted. The client can give an alternative answer. A restriction such as “No hosting” alone leaves the publishing owner open.
- **Questions** — ask separately about deadline and launch. Rank by estimated affected distinct non-tentative positive deliverable, page and feature statements. Deadline, handover, budget and overall delivery affect all units. Other questions count project and page units plus directly matched features. Ties retain discovery order. Reword, reorder, hide, restore or add questions. Copy up to four with a manual fallback for blocked clipboard access. Hiding leaves the decision open.
- **Reply Diff** — show reopened decisions and the number of earlier approvals kept, link back to conflicts from the brief, keep original messages, review new claims first, show conflicts and affected quotes, invalidate incompatible approvals, add checks after approval. Duplicate exact messages are rejected. Unclear historical statements stay visible until the reviewer dismisses them. A message can contain several statements. Dismissing a combined statement removes all its details, so preserve independent excerpts first.
- **Accessible interactions** — labelled controls, native buttons and dialogs, visible focus, status text alongside colours, narrow layout, Escape to close and a manual copy field. Skip navigation, visible focus return, keyboard-scrollable source messages, live progress, reduced motion and forced colour styling are included. No formal accessibility certification.

**Private evidence record.** In Brief & checklist, expand the evidence record to copy approved quotes with message, line and column references. Surrounding text can include personal information and unapproved statements. Review it separately before sharing. The normal copies omit the record.

### Architecture

| File | Responsibility |
|---|---|
| app/page.tsx, app/layout.tsx, app/style.css, app/icon.svg | Next.js App Router, React shell, Tailwind utilities, responsive styling, local fonts and SVG favicon |
| app/Desk.tsx | Client state, source navigation, consent, editing, filters, occurrence picker and clipboard. The active state stays in this tab. |
| app/draft.ts and app/useRecovery.ts | Optional passphrase-based browser storage, expiry, recovery validation and deletion. |
| app/terms.ts | Identifies counts, durations, revision allowances, commercial conditions and indirect removals in exact source text |
| app/engine.ts | Pure TypeScript parsing, heading/list context, offset mapping, conflict rules, approval, dependency-based ranking, export |
| app/api/extract/route.ts | Optional POST endpoint. Zod request and structured candidate validation, server-side mask, Google Gemini REST call, exact/mapped quote filter, safe error responses |
| standalone.mjs | esbuild and PostCSS bundle the same client component, CSS and fonts into one offline file |
| tests and reports | Vitest examples and invariants, Playwright journeys, timestamped output |

### AI quota controls

The Vercel firewall rule **BriefReady AI quota** applies to POST paths starting with /api/extract. Vercel enforces a fixed 60-second window and returns HTTP 429 after 12 requests, including invalid requests. Recreate this rule if moving to a different project. An upstream Gemini quota response can trigger one consented Groq attempt. A BriefReady rate limit cannot trigger either provider.

The route also checks rolling minute and hour windows before calling Gemini. Each server process stores timestamps against keyed hashes of Vercel IPs in a bounded 4,096-entry map. Restarts, scaling and eviction can reset these counters. Self-hosted processes use one shared bucket unless deployed on Vercel. These controls cannot guarantee an account-wide spending ceiling. Set provider spending caps where available.

### Data, Gemini and deployment

Data consists of pasted request and reply text. Gemini and its optional Groq backup are the only external analysis services. No database, account, analytics, remote fonts or automatic messages. Local mode makes no analysis request. The app does not log request bodies. Hosting infrastructure, Google and Groq may process metadata or retain data under their own policies.

For optional assistance, copy .env.example to .env.local and set GEMINI_API_KEY privately. GEMINI_MODEL defaults to gemini-3.1-flash-lite. Rebuild and restart after changing key availability. The generated page receives only an availability flag. Never use a NEXT_PUBLIC_ key. Choosing **Use Gemini** and consenting sends the displayed email/phone-masked request to the server and then Google. Replies stay local. Masking is heuristic and can miss identifiers or obscure numbers. Remove sensitive details before sharing. See [Google terms](https://ai.google.dev/gemini-api/terms).

**Optional Groq backup.** Set GROQ_API_KEY alongside GEMINI_API_KEY on the server, then restart development or rebuild production. GROQ_MODEL defaults to openai/gpt-oss-20b and must support Groq strict structured outputs. Keep both keys private. Visitors can always use local review without a key.

Choose **Use Gemini** and review the masked preview. The Gemini-only option never calls Groq. **I agree · Use Gemini with Groq backup** authorizes one additional call with that masked preview if Gemini responds with HTTP 429 or 402. Other errors and failed backup requests return to local review. Both providers share a 14-second server deadline when backup is enabled. Masking is imperfect, so remove sensitive details first. Replies stay local.

The endpoint treats input as untrusted data. It rejects cross-site browser requests, checks consent, validates structured candidates (`category`, `claim`, `quote`, `context`, `polarity`, `certainty`, `relatedDeliverable`), and discards invented quotes. `maskWithMap` maps masked quotes back to exact unmasked source offsets. React renders text, never client HTML. Gemini can suggest structured candidates and categories, but it cannot approve a fact. On missing key, timeout, invalid output or upstream error the local editor remains usable. Consent is a UI control. Public callers can construct requests, so keep the key unset on a public demo unless spend caps and host rate controls are in place.

The Vercel release uses the Next.js production build from a clean Git archive. It excludes .env.local. To reproduce it, run npm ci and npm run build. See [release checks](SUBMISSION.md).

## Changes from Round 1 and known limits

The three improvements remain Receipt Lock, Forks and Reply Diff. Local rules run first to keep judging independent of keys and network. Gemini is an optional classifier. A separate Pending state prevents automatic confirmation. Scenario selection uses a small library of website, print and mobile handover examples, and evidence editing deliberately limits paraphrasing. Replacing the original clears the review. The portable HTML adds a recovery path. This event ends at Round 2.

English patterns can miss implicit conditions, list context, synonyms and combined clauses. Conflict detection uses topic, polarity, selected terms, dates and choices. It may flag compatible dates or miss a change. It cannot infer which previous question a bare answer refers to. Ranking is an estimate. Parent clauses and their excerpts may overlap. Review all words before sending. Limit each message to 8,000 characters, keep the request under 120 sentences and use up to 15 replies, subject to an overall item cap of 180. No cloud sync, uploads, pricing, live collaboration or client delivery.

## Impact and next three steps

Expected benefit is fewer unresolved handover decisions at quoting time. It has not been measured with real clients.

1. Run a consent-based pilot with five freelancers. Compare missed decisions and sendable questions before and after review, and turn errors into anonymised regression cases.
2. Extend revision and cancellation handling to nested exceptions, per-item allowances and partial refunds. Require source and export checks for each case.
3. Test mixed Tamil and English requests with bilingual reviewers. Measure unsupported confirmations and missed exclusions before expanding language support.

## Contributions and disclosure

Sabharish C is Delulu’s sole participant and leader, responsible for the proposal, design decisions, review, testing and submission. He supplied the scope, rules and acceptance criteria. ChatGPT and Claude assisted Round 1 planning. OpenAI Codex generated the implementation, synthetic labels, tests, documentation and PDF and ran cloud checks during the final window. These automated checks are not participant-run tests or interviews. Antigravity assisted with subsequent improvements. Codex implemented the latest regression fixes and ran the automated checks. TESTING.md distinguishes historical Gemini evidence from the latest live, mocked and no-key checks.

No prior product code, copied competition submissions or starter project template were used. Next.js generated type declarations. npm generated the lockfile. React, Next.js, Tailwind, Zod, Lucide, DM Sans, Newsreader, tooling and transitive licences are documented in THIRD_PARTY.md and notices/. The report was rendered in Chrome and finalized with pdf-lib. Temporary @sparticuz/chromium supplied a cloud test browser and is not shipped. See TESTING.md, BUILD_LOG.md and SUBMISSION.md.
