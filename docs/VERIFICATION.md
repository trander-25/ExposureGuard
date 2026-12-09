# Verification record

Run date: 2026-12-09. This file reports actual checks and distinguishes local readiness from external submission.

## Financial/API tests

All **64 Vitest tests passed**: 40 financial/domain and 24 API/cache/transport checks. Coverage includes reference exposure, multiple issuers, duplicate underlyings, partial/unmapped/unknown ETF data, invalid values, stable identities, add-capital/replacement invariants, observed CMC parsing, null/missing fields, HTTP/status errors, bounded retries, a real AbortSignal timeout, caching and in-flight deduplication. Typecheck, ESLint and production build passed. Formatting is checked separately. npm audit reported zero vulnerabilities. GitHub CI is configured but has not run remotely.

## Browser checks

Playwright with installed headless Google Chrome passed a final full run of **16 deterministic checks**, followed by **2 live local-backend checks**, across 1440px and 390px. It tested purchase/replacement results, amount changes, add/search/select/edit/remove, refresh persistence, allocation tabs/contribution expansion, evidence, malformed LocalStorage, API failure, export contents, keyboard navigation and touch target dimensions. The final scripts split deterministic browser tests from the explicitly named `test:e2e:live` checks, so ordinary test runs need no credentials or CMC credits. The production local server was used for the final browser runs.

Actual screenshot inspection covered the empty workspace, purchase/replacement report, evidence panel and narrow mobile page. Overflow checks at 1440, 1024, 768, 390 and 320 showed no page-level overflow or uncaught browser exceptions. Screenshot generation uses the application's backend, not the mocked browser fixture. A silent workflow recording was captured. The in-app Browser plugin could not bootstrap because it imported a prohibited node:process module; Playwright supplied the real-browser fallback.

## Design tools

Impeccable's mechanical detector returned an empty findings array for the changed interface files. The landing-page-oriented taste checker ran and returned **GATE: FAIL 41 (round 1 of 3)**. Most findings enforce marketing layouts—full-screen sections, a single heading per viewport, prescribed `.wrap` markup, promotional copy, and a closing CTA—which conflict with the explicitly requested working portfolio/simulator interface and supplied headings. These were not represented as passing or hidden via checker waivers.

The checker also reported focus visibility during an automated Tab walk and several undersized touch targets. Targets were enlarged and focus rings retained within clipped panels. Dedicated Axe checks then found a real mobile issue: the horizontally scrollable evidence table needed keyboard focus. Both evidence and impact tables now expose labelled focusable scroll regions. An initial keyboard test incorrectly checked :focus-visible after pointer-triggered programmatic focus; it now simulates actual keyboard navigation and verifies the ring. All four desktop/mobile accessibility/keyboard checks pass, with no Axe WCAG-tagged violations in the empty and analyzed/evidence-open states. This is not a claim of comprehensive accessibility certification. The marketing gate has not been marked passed or gamed with waivers.

A later fast production run sampled the opening during its opacity entrance and detected transient low contrast. The opacity fade was removed; the entrance retains only a small vertical translation. Contrast is preserved throughout the animation, rather than delaying or weakening the accessibility assertion.

## Security and reliability

Local key exists only in ignored .env. Server-only boundaries protect CMC transport and credentials. Actual credential bytes are scanned against source/build artifacts and Git history without printing the secret. Four public local HTML/API responses were also checked for credential leakage, including invalid input. Fixed upstream host/endpoints and validated bounded query parameters prevent an arbitrary proxy. Browser simulations make no upstream requests. Raw CMC error messages are not returned. React escapes displayed external names. External new-window links use noreferrer.

Credit budgets and caches are process-local; public multi-instance traffic needs platform-level limits. No distributed enforcement, complete legal risk review or full ETF coverage is claimed. External account authentication, publication and final form submission remain human steps.
