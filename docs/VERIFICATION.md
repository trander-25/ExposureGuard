> Historical build record. Current product behavior and verification are documented in [RELEASE-REPORT.md](RELEASE-REPORT.md), [METHODOLOGY.md](METHODOLOGY.md) and [HACKATHON-SUBMISSION.md](HACKATHON-SUBMISSION.md). Earlier screenshots, figures, controls and video paths below are retained as history.

# Verification record

Run date: 2026-12-09. This file preserves actual checks from earlier application builds. The [engineering review](HACKATHON-REVIEW.md) records the later release, and the [submission record](HACKATHON-SUBMISSION.md) lists the completed hackathon entry.

Current bright frontend rebuild: **30 actual-provider frontend checks and 14 real-data E2E checks passed** on the production build. Six viewport captures include desktop fold assertions at 1440×900, 1366×768 and 1280×720. The full path includes actual CMC identity comparison, real DeepSeek reports, pending-request cancellation, evidence, storage, genuine missing-credential servers and selected axe checks. See [research, before/after and complete verification](frontend-redesign.md), `evidence/bright-frontend-verification.json` and `evidence/bright-e2e-verification.json`. Backend, financial engine and original portfolio persistence are unchanged.

## Historical verification

The sections below describe preceding versions. Their test counts, old visual gate outcomes and screenshots are retained as historical records, not current frontend acceptance results.

Previous final-product refinement: **12 product UX, 12 commercial UI and 15 real-system checks passed** on production with actual CMC/DeepSeek. The first visit initializes verified starter inputs; persisted edits, explicit empty portfolios, older storage and malformed stored content are protected. The main action is Analyze investment. Investor-facing copy, readable type, real AI pending/results/failure, source disclosures, five widths and a 200% zoom-equivalent layout were checked. See [Final product polish](FINAL_PRODUCT_POLISH.md). The financial engine and validation are unchanged; analyst prompt/repair instructions were tightened after an observed provider schema rejection.

Latest policy and audit: automatic demo fallback has been removed. **15 real-system checks passed** against actual CMC/DeepSeek and production browsers, including independently verified identities and genuine missing-credential failure servers. See [real-data verification](REAL_DATA_VERIFICATION.md) and evidence/real-system-verification.json. The older automated counts below are historical; mocked suites were not invoked as proof of the new real-provider audit.

The earlier guided-product update passed **eight actual-provider UX checks** and a repeat of all fifteen real-system checks on the new production build. It covers help/guide access, three-step navigation, all Undo actions, trade preview, stale-result handling, five responsive widths, desktop/mobile Axe checks and no automatic AI calls. See [product UX](PRODUCT_UX.md) and evidence/product-usability-verification.json.

## Financial/API tests

All **64 Vitest tests passed**: 40 financial/domain and 24 API/cache/transport checks. Coverage includes reference exposure, multiple issuers, duplicate underlyings, partial/unmapped/unknown ETF data, invalid values, stable identities, add-capital/replacement invariants, observed CMC parsing, null/missing fields, HTTP/status errors, bounded retries, a real AbortSignal timeout, caching and in-flight deduplication. Typecheck, ESLint and production build passed. Formatting is checked separately. npm audit reported zero vulnerabilities. Successful GitHub CI for the later published release is linked in [the engineering review](HACKATHON-REVIEW.md).

## Browser checks

Playwright with installed headless Google Chrome passed a final full run of **16 deterministic checks**, followed by **2 live local-backend checks**, across 1440px and 390px. It tested purchase/replacement results, amount changes, add/search/select/edit/remove, refresh persistence, allocation tabs/contribution expansion, evidence, malformed LocalStorage, API failure, export contents, keyboard navigation and touch target dimensions. The final scripts split deterministic browser tests from the explicitly named `test:e2e:live` checks, so ordinary test runs need no credentials or CMC credits. The production local server was used for the final browser runs.

Actual screenshot inspection covered the empty workspace, purchase/replacement report, evidence panel and narrow mobile page. Overflow checks at 1440, 1024, 768, 390 and 320 showed no page-level overflow or uncaught browser exceptions. Screenshot generation uses the application's backend, not the mocked browser fixture. A silent workflow recording was captured. The in-app Browser plugin could not bootstrap because it imported a prohibited node:process module; Playwright supplied the real-browser fallback.

## Design tools

Impeccable's mechanical detector returned an empty findings array for the changed interface files. The landing-page-oriented taste checker ran and returned **GATE: FAIL 41 (round 1 of 3)**. Most findings enforce marketing layouts—full-screen sections, a single heading per viewport, prescribed `.wrap` markup, promotional copy, and a closing CTA—which conflict with the explicitly requested working portfolio/simulator interface and supplied headings. These were not represented as passing or hidden via checker waivers.

The checker also reported focus visibility during an automated Tab walk and several undersized touch targets. Targets were enlarged and focus rings retained within clipped panels. Dedicated Axe checks then found a real mobile issue: the horizontally scrollable evidence table needed keyboard focus. Both evidence and impact tables now expose labelled focusable scroll regions. An initial keyboard test incorrectly checked :focus-visible after pointer-triggered programmatic focus; it now simulates actual keyboard navigation and verifies the ring. All four desktop/mobile accessibility/keyboard checks pass, with no Axe WCAG-tagged violations in the empty and analyzed/evidence-open states. This is not a claim of comprehensive accessibility certification. The marketing gate has not been marked passed or gamed with waivers.

A later fast production run sampled the opening during its opacity entrance and detected transient low contrast. The opacity fade was removed; the entrance retains only a small vertical translation. Contrast is preserved throughout the animation, rather than delaying or weakening the accessibility assertion.

## Security and reliability

Local key exists only in ignored .env. Server-only boundaries protect CMC transport and credentials. Actual credential bytes are scanned against source/build artifacts and Git history without printing the secret. Four public local HTML/API responses were also checked for credential leakage, including invalid input. Fixed upstream host/endpoints and validated bounded query parameters prevent an arbitrary proxy. Browser simulations make no upstream requests. Raw CMC error messages are not returned. React escapes displayed external names. External new-window links use noreferrer.

Credit budgets and caches are process-local; public multi-instance traffic needs platform-level limits. No distributed enforcement, complete legal risk review or full ETF coverage is claimed. The project owner has completed publication and hackathon submission; [public materials](HACKATHON-SUBMISSION.md).


## ExposureGuard AI upgrade

The upgrade passes **119 Vitest tests across six files**, including the preserved engine/API tests, both new golden scenarios, quantity validity and freshness, category/count/HHI semantics, request-owned citations, malformed or unsupported AI output, safe transport failures, bounded retries, readonly tool scope, origin handling, consent, private report caching and rate limits. Typecheck, ESLint, Prettier and the production build pass. Evidence verification now validates ten reviewed token identities against the recorded CMC responses, including Tesla.

The expanded deterministic browser suite passes **24 checks** on desktop and mobile. It adds the NVIDIA/Tesla/gold scenario, grounded report rendering and evidence, AI failure fallback, interactive identity/category views and missing-quote quantity handling. These tests mock external services; real-provider proof is recorded separately. The final fresh production run passed all 24 checks, followed by two separately invoked live local-backend checks. Both provider keys passed source/build/Git-history and four public-response scans.

Actual DeepSeek Flash requests succeeded with thinking disabled and JSON output. A native-tool investigation executed four scoped read-only tools before a validated report. The real browser workflow also succeeded with no provider mocks. Actual capture covered widths 1440, 1024, 768, 390 and 320 with no page overflow or uncaught client errors. See evidence/ai-ui-live.json and evidence/ai-browser-inspection.json for timestamps and final-completion usage, which excludes planner/retry costs.

The final production AI recording is 129.72 seconds (WebM and H.264 MP4), verified with ffprobe. It is silent, local and ignored by Git. The latest captured report used 8,200 prompt plus 755 completion tokens for the final completion, excluding its planner call.

Real integration exposed two defects beyond the mocked workflow. An early completion exceeded per-block metric limits and was correctly rejected; explicit prompt/repair bounds resolved the observed issue. A browser POST initially failed same-origin validation because Next's internal binding origin differed from the public Host; the route now validates against the actual Host and safe protocol, with a regression test. Foreign-origin requests remain rejected.

Both provider keys are server-only in ignored .env. The analyst accepts a bounded typed scenario, rebuilds all arithmetic on the backend and returns sanitized evidence/report data. Privacy caches are session-scoped; quotas remain in-process rather than distributed. Citation validation controls references and numerical rendering, not every possible semantic error. The earlier marketing-layout gate result remains as documented above; no new passing claim is made for that gate.
