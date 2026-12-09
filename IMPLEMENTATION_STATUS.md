# Exposure Guard implementation status

## Current phase
Local implementation complete — final publication requires the user's external accounts.

## Completed
- Inspected empty workspace; existing local credential retained and ignored.
- Read official CMC event rules, endpoint documentation and Basic pricing.
- Successful real map (0 credits) and quotes (1 credit) on 2026-12-09; sanitized evidence recorded.
- Verified eight reviewed token IDs and issuer mappings. Other returned instruments remain unsupported.
- Built pure financial engine, partial ETF registry, add/replacement simulation, portfolio editor, local persistence, exposure charts, contribution breakdown, evidence and methodology page.
- Updated SPY to the official 2026-12-07 fund top holdings snapshot (NVIDIA 5.07%; total 35.79%).
- Typecheck, lint and production build passed on initial implementation.
- 64 unit/integration tests passed (40 financial/domain, 24 API/cache/transport).
- Final production browser verification passed: all 16 deterministic workflow/accessibility/export checks plus 2 separately invoked live-backend checks across desktop/mobile.
- Actual Chrome captures inspected at 1440, 1024, 768, 390 and 320px; no page overflow or uncaught runtime errors.
- Axe WCAG-tagged checks returned no violations in empty and analyzed/evidence-open states. Keyboard navigation, tab selection and 44px delete targets verified.
- Source/build and four public-response secret scans passed. No npm audit vulnerabilities observed.
- README, research, methodology, API integration/feedback, judge guide, demo script, submission draft, X post draft, deployment and verification docs completed.
- Real screenshots and a 143.8-second silent workflow recording (WebM and MP4) captured. Recording is local and ignored by Git; upload remains external.
- Git repository initialized and source prepared for a local delivery commit. No remote created or pushed.

## Remaining
- Publish a public GitHub repository and deploy with the server-side CMC key.
- Upload/review the demo video; add narration if desired using docs/DEMO_SCRIPT.md.
- Fill real repository/demo/video links, publish the required X post and submit the signed-in DoraHacks form.
- Optional future work: complete licensed ETF data, more reviewed instruments, distributed traffic quotas and user validation. No optional stress test was added.

## Decisions
- Next.js App Router, strict TypeScript, USD-valued hypothetical portfolios.
- Local implementation and Vercel preparation; no publishing without authorization.
- Explicit live / cached / demo / unavailable states; unresolved exposure conserved.
- Existing COINMARKETCAP_API_KEY accepted as a server-only migration alias for CMC_API_KEY.

## API integration
Real map and quotes verified. Status error_code is a string in observed responses. Null prices and derivative wrappers observed. No 401/403 or plan restriction observed with supplied key. Account tier has not been independently queried; both used RWA endpoints are documented Basic-compatible.

## Test results
64 Vitest tests passed; final full browser run passed all 16 deterministic UI/accessibility/export checks, followed by 2 explicit live-backend checks. Typecheck, lint, formatting and production build passed. Evidence identity/schema/hash verification passed. Live map and quotes routes succeeded against the production local server. CI is configured but has not run on GitHub.

## Known issues / external blockers
DoraHacks page is inaccessible to the web reader; official CMC rules available. Browser plugin bootstrap failed because its runtime imported a prohibited node:process module; standalone Playwright with installed Chrome completed browser verification instead. No product blocker.

The marketing-layout taste gate reported 41 failures on its initial run, largely for rules that conflict with the requested operational UI. It is not marked passed. Independent Axe testing found a real mobile scroll-region accessibility issue, which was fixed; all Axe and keyboard tests pass. See docs/VERIFICATION.md for the distinction. Instrument support remains limited, SPY is partial and process-level budgets are not globally distributed.

## Deployment readiness
Production build and local production server verified at http://localhost:3001 and left running for review. The temporary development server was stopped; `npm run dev` starts it on port 3000. Vercel instructions are complete. No external URL or public repository exists yet. External account publication remains a human action.

## Submission readiness
Local product, evidence, screenshots, recording and required drafts are ready for review. Final submission is not complete until public links, X post and DoraHacks form are published. Official deadline verified: 2026-12-09 23:59 UTC, equivalent to 2026-12-10 06:59 in Vietnam. No ranking is claimed.
