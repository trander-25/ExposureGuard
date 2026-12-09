# Release implementation report

This report describes the current refactor. Final execution evidence is recorded in `evidence/release-verification.json`; a partial/failed record is not a release pass.

## Implemented

- Retained Next.js 16, React 19, TypeScript, shadcn/Radix, Recharts and Render. Removed four unused previous-workspace components and the unused `cn` dependency after checking imports.
- Rebuilt the home route as Portfolio overview: four computed metrics, current-exposure donut/tabs, bounded editable holdings and a right-hand new-capital simulator with inline before/after bars and deterministic insight.
- Added `/explore` with actual token search, class/issuer filters, local pagination and simulation/add handoff.
- Rebuilt `/methodology` and `/guide`; added `/data` with implemented endpoints and a limited actual response excerpt.
- Added first-visit quantity initialization for the four requested allocation targets, preferring Circle bStocks and NVIDIA bStocks after real CMC and official issuer-document verification. Existing saved data stays preserved.
- Added canonical reference mode without mixing ETF constituent look-through into the dashboard. Zero investments are unchanged; unknown values remain explicit.
- Preserved automatic, grounded DeepSeek interpretation as additional analysis. Deterministic comparison and insight do not depend on AI.
- Added actual source provenance, bounded cached-snapshot reuse after refresh failure and nullable class metadata handling. Tokens with incomplete labels are excluded rather than renamed.

## Routes and endpoints

Product routes: `/`, `/explore`, `/methodology`, `/data`, `/guide`.

Internal routes: `/api/quotes`, `/api/assets`, `/api/analyst`, `/api/health`.

CMC product dependencies: GET `/v5/real-world-assets/map` and GET `/v5/real-world-assets/quotes/latest`. Both have succeeded with actual authentication and are published as Basic-compatible. No premium-only endpoint powers the core.

## Calculation methods

Quantity × individual token price; independent crypto_id/rwa_id/issuer_id/asset_type grouping; full new-capital revaluation; before/after percentages and percentage-point deltas; largest known underlying allocation; separate underlying/issuer/class HHI with unknowns excluded without renormalization. Reference-mode ETFs remain funds. No execution, forecasting or overall-risk score is introduced.

## Verification record

- Mathematical/unit/integration suite: **147 tests passed**, including all A–E finance cases, quantity persistence, display precision, snapshot validation, split-deployment rewrites and exact-origin CORS. These fixtures are isolated tests, not runtime market data.
- Browser functional checks: **22 passed** on production desktop/mobile. Initialization, gold/zero previews, edits, Undo, quantity additions, empty/malformed storage, Explorer, export, all seven Methodology anchors and default token selection across five viewport sizes were exercised.
- Accessibility checks found and corrected tab-panel associations, definition-list structure, dialog focus return and inline-link identification. Selected axe checks are rerun on actual pages, forms and search.
- The release verifier passed **all 15 checks** with actual CMC evidence, independent identities, real DeepSeek output, six responsive sizes, nested 320px search, documentation, 80 holdings and genuine missing-provider production servers.
- Production build, TypeScript, ESLint and formatting passed. Credential scanning passed on source/build artifacts and seven Git commits; local environment files are ignored. The PORT-only production smoke test and all six direct routes passed. Public deployment checks are being recorded separately.

## Screenshots

Actual browser captures are stored under `docs/screenshots/release/`: portfolio 1440/1366/1024/768/390/320, exposure tabs, explorer, methodology, Data & API, guide, mobile nested search, large portfolios and provider-unavailable states. Draft captures are labeled draft; current captures are produced by the release verifier. These are browser captures, not generated mockups.

## Deployment and manual actions

The owner authorized GitHub push and deployment of the Vercel frontend/Render backend on 9 December 2026. Deployment is in progress; allocated domains are not yet claimed as verified live. Actual URLs and public verification results will be added after execution. Video uploads, social posts and hackathon submission remain separate actions. See HACKATHON-SUBMISSION.md.

## Limitations and blockers

- No wireframe image was attached. The written hierarchy is implemented; direct image matching remains blocked.
- DoraHacks returned a human-verification page to automated access. Portal-specific review and submission remain owner actions; the official CMC organizer requirements were verified.
- Basic endpoint compatibility is documented; a real account downgrade was not performed. Caches and rate limits are per process.
- Initial allocations are hypothetical, prices and token relationships are real. Missing/stale quotes stay unvalued. Raw/scaled chain balances and corporate-action multipliers are not normalized; enter displayed tradable units.
- Unknown payoffs, full fund constituents, custody, reserves, solvency, legal ownership, liquidity, correlations and regulatory compliance are outside verified scope.
- There is no first-time-user study or complete accessibility certification.
