# ExposureGuard AI implementation status

## Current phase
Local AI upgrade and production verification complete. External publication remains outstanding.

Final product refinement: automatic CMC-verified Starter portfolio on first visit, preserved saved portfolios (including empty), Analyze investment, concise Investment insights, secondary Data sources and no public development/hackathon language. **12 product UX + 12 commercial UI + 15 real-system checks pass** against production with real providers. See docs/FINAL_PRODUCT_POLISH.md. Financial calculations and evidence validation were preserved; analyst prompt/repair instructions now enforce a more concise report after an observed provider schema rejection.

Latest audit: **15 real-system checks passed** with actual CMC/DeepSeek requests and production browsers; no response mocking or request interception. Automatic demo fallback was removed from both frontend and analyst API. See docs/REAL_DATA_VERIFICATION.md and evidence/real-system-verification.json. Historical automated counts below describe the prior AI upgrade, not this live audit.

Earlier product UX update: English guided workflow, contextual forms, reversible portfolio changes, plain-language takeaways, expandable advanced details and /guide implemented. **Eight actual-provider UX checks pass**, followed by another successful full fifteen-check real-system run. See docs/PRODUCT_UX.md and evidence/product-usability-verification.json.

## Completed
- Upgrade baseline: existing 64 tests passed before changes; prior production build was verified.
- DeepSeek key saved server-side in ignored .env; Flash-only, thinking disabled, JSON mode verified through a real HTTP 200 request.
- Tesla token/underlying/issuer identities verified through real CMC quotes (one reported credit).
- Real DeepSeek reports and optional native tools succeeded for the NVIDIA/Tesla/gold scenario. A prior production browser report recorded 9,127 final-completion tokens, excluding the planner call. Earlier invalid output was rejected honestly.
- Implemented backend evidence bundles, strict citations/metric validation, private cache, bounded provider retries, consent and rate limits; real desktop/mobile UI verification completed.
- Added quantity valuation with quote freshness, reference categories, counts, known HHI and an interactive token/reference/issuer map. Optional investigation is limited to four scoped read-only calls.
- Inspected empty workspace; existing local credential retained and ignored.
- Read official CMC event rules, endpoint documentation and Basic pricing.
- Successful real map (0 credits) and quotes (1 credit) on 2026-12-09; sanitized evidence recorded.
- Verified ten reviewed token IDs and issuer mappings across six assets. Other returned instruments remain unsupported.
- Built pure financial engine, partial ETF registry, add/replacement simulation, portfolio editor, local persistence, exposure charts, contribution breakdown, evidence and methodology page.
- Updated SPY to the official 2026-12-07 fund top holdings snapshot (NVIDIA 5.07%; total 35.79%).
- Typecheck, lint and production build passed on initial implementation.
- 119 unit/integration tests passed across six files, including the preserved baseline and new valuation, AI, tool-scope, privacy and route checks.
- Final production browser verification passed: all 24 deterministic workflow/accessibility/export checks plus 2 separately invoked live-backend checks across desktop/mobile.
- Actual Chrome captures inspected at 1440, 1024, 768, 390 and 320px; no page overflow or uncaught runtime errors.
- Axe WCAG-tagged checks returned no violations in empty and analyzed/evidence-open states. Keyboard navigation, tab selection and 44px delete targets verified.
- Both provider keys passed source/build/Git-history and four public-response secret scans. No npm audit vulnerabilities were observed in the base dependency audit.
- README, research, methodology, API integration/feedback, judge guide, demo script, submission draft, X post draft, deployment and verification docs completed.
- Real AI screenshots and a 129.72-second silent production AI workflow recording captured in WebM/H.264 MP4. The original 143.8-second deterministic recording is preserved. Videos are local and ignored by Git; upload remains external.
- Base implementation and AI upgrade recorded as local delivery commits. No remote created or pushed.

## Remaining
- Publish a public GitHub repository and deploy with both provider keys server-side.
- Upload/review the demo video; add narration if desired using docs/DEMO_SCRIPT.md.
- Fill real repository/demo/video links, publish the required X post and submit the signed-in DoraHacks form.
- Optional future work: complete licensed ETF data, more reviewed instruments, distributed traffic quotas and user validation. No optional stress test was added.

## Decisions
- Next.js App Router, strict TypeScript, explicit USD notionals or individually quoted quantities.
- DeepSeek Flash only, thinking disabled, structured JSON; displayed numbers resolve backend metric IDs. AI failures leave deterministic analysis usable.
- Local implementation and Vercel preparation; no publishing without authorization.
- Runtime policy: real CMC live/cached/unavailable only; no demo substitution or expired-cache recovery. Fixture catalog is confined to tests/fixtures. Retrieval and response age must be within fifteen minutes; UI refreshes every five minutes.
- Existing COINMARKETCAP_API_KEY accepted as a server-only migration alias for CMC_API_KEY.

## API integration
Real map and quotes verified. Status error_code is a string in observed responses. Null prices and derivative wrappers observed. No 401/403 or plan restriction observed with supplied key. Account tier has not been independently queried; both used RWA endpoints are documented Basic-compatible.

## Test results
Prior AI upgrade: 119 Vitest tests, 24 deterministic UI/accessibility/export checks and 2 live-backend checks passed. Latest strict real-data audit: all 15 actual-provider production checks passed, including two genuine Flash reports and two isolated missing-credential server configurations. No mocked provider suite was invoked as evidence for this audit. Typecheck, lint, formatting, evidence verification and production build pass. CI has not run on GitHub.

## Known issues / external blockers
DoraHacks page is inaccessible to the web reader; official CMC rules available. Browser plugin bootstrap failed because its runtime imported a prohibited node:process module; standalone Playwright with installed Chrome completed browser verification instead. No product blocker.

The marketing-layout taste gate reported 41 failures on its initial run, largely for rules that conflict with the requested operational UI. It is not marked passed. Independent Axe testing found a real mobile scroll-region accessibility issue, which was fixed; all Axe and keyboard tests pass. See docs/VERIFICATION.md for the distinction. Instrument support remains limited, SPY is partial and process-level budgets are not globally distributed. Citation validation proves lineage/relevance, not complete semantic correctness. Real testing exposed oversized AI citation arrays and a Next internal-origin mismatch; prompt bounds and Host-aware validation fixed the observed issues.

## Deployment readiness
Fresh AI production build and server verified at http://localhost:3001 and left running for review. The development server was stopped; `npm run dev` starts it on port 3000. Vercel instructions and an alternative Render blueprint are complete. No external URL or public repository exists yet. External publication needs the intended accounts and real public links.

## Submission readiness
Local product, evidence, screenshots, recording and required drafts are ready for review. Final submission is not complete until public links, X post and DoraHacks form are published. Official deadline verified: 2026-12-09 23:59 UTC, equivalent to 2026-12-10 06:59 in Vietnam. No ranking is claimed.
