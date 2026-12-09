# Exposure Guard

**See the assets and issuers behind your RWA tokens before adding another investment.**

Exposure Guard is a portfolio exposure workspace powered by real CoinMarketCap RWA identities and individual token quotes. It groups different tokens that track the same reference asset, separates issuer concentration from asset concentration, and compares a proposed investment without changing saved holdings.

Built for **Build with CMC: API Hackathon (Plushie), Round 2 — Real World Assets track**. [Official event](https://coinmarketcap.com/api/resources/api-hackathon-2026-11/) · [Submission checklist](docs/HACKATHON-SUBMISSION.md).

## Project Links

- [Live Application](https://exposure-guard-flame.vercel.app/)
- [Demo Video](https://www.youtube.com/watch?v=IfY7aHAR28g)
- [DoraHacks Submission](https://dorahacks.io/build/53880)
- [X/Twitter Post](https://x.com/Ramboo2525/status/2130715360404050226)

**Hackathon:** Build with CMC: API Hackathon

**Track:** Real World Assets (RWA)

[Render API health](https://exposure-guard-api.onrender.com/api/health) · [Public source](https://github.com/trander-25/ExposureGuard) · [Verified release report](docs/RELEASE-REPORT.md)

![Public Exposure Guard workspace using actual CMC data](docs/screenshots/deployment/portfolio-1440.png)

## Why this exists

Four token holdings can represent only three underlying assets. PAX Gold and Tether Gold both track gold. NVIDIA tokens from different issuers still reference NVIDIA. Counting tokens can conceal concentration; changing issuers does not necessarily add a new underlying asset.

Exposure Guard answers three separate questions:

- **Underlying asset:** what reference assets does this capital track?
- **Token issuer:** which CMC issuer identities are represented?
- **Asset class:** how is capital distributed across equities, commodities, ETFs and other reported classes?

These are separate views of the same capital. Their values must not be added together. Concentration is a measurement, not a safety rating or recommendation.

### Target users and supported use cases

The workspace is for people comparing tokenized stocks, gold and fund references before adding capital. It supports checking whether another gold token adds more gold exposure, comparing NVIDIA wrappers from different issuers, inspecting issuer concentration separately from asset concentration, and editing quantities before trying another hypothetical investment.

CMC supplies the reference identities, issuer relationships and individual token quotes that make those comparisons possible. Without verified CMC access, new token discovery, current quantity valuation and source-grounded AI become unavailable; the app preserves holdings and shows that state. It does not replace the market feed with example prices.

## Try the product in two minutes

1. Open **Portfolio**. On a first visit, available real quotes initialize a hypothetical $10,000 portfolio: $4,000 PAX Gold, $3,000 Tether Gold, $2,000 NVIDIA xStock and $1,000 Circle bStocks. Quantities are derived once and saved in your browser.
2. Switch **Underlying asset**, **Issuer** and **Asset class** to inspect different concentrations. The two gold tokens share a gold reference.
3. Select **NVIDIA Tokenized bStocks (NVDAB)** and enter **$5,000**. The four impact rows update locally as inputs change. Returning sessions may open with a different NVIDIA wrapper, so choose NVDAB explicitly for this walkthrough.
4. Select **Simulate investment** for automatic additional DeepSeek interpretation. The calculated comparison and deterministic insight remain available if AI fails.
5. Select **XAUt** with $5,000 to see gold concentration increase. Enter zero to see an unchanged portfolio.
6. Use **Add asset**, edit, remove or Undo to manage saved quantities. **Explore** searches real tokens and passes the selected identity directly into the simulator.
7. Open **Methodology** for formulas and **Data & API** for response timestamps, coverage and actual API evidence.

Saved holdings stay on this device; there is no wallet import, login, trading or execution. Existing saved portfolios, including intentionally empty portfolios, are preserved. Reset explicitly restores a fresh initial allocation. Available verified alternatives are used if a preferred initial token has no usable quote.

## A worked example

At the initial allocation:

| Measure | Before | Add $5,000 NVIDIA |
|---|---:|---:|
| Portfolio value | $10,000 | $15,000 |
| Gold | 70.00% | 46.67% |
| NVIDIA | 20.00% | 46.67% |
| Circle | 10.00% | 6.67% |
| Equities | 30.00% | 53.33% |
| Largest underlying allocation | 70.00% | 46.67% |
| Underlying HHI | 0.5400 | 0.4400 |

With the pinned Circle bStocks holding and NVIDIA bStocks candidate, bStocks issuer allocation changes from 10% to 40%. Adding $5,000 to gold instead raises gold to 80%. A zero investment changes nothing.

These are reproducible hypothetical allocation calculations, not market forecasts. Actual saved quantities revalue when token prices change. Small nonzero weights and deltas use threshold labels rather than misleading zero values.

Gold and NVIDIA tie at 46.7% in this initial example. After a quote refresh, saved quantities can produce slightly different values; reset before recording the example and explicitly select NVDAB.

## What is implemented

- Bright, responsive portfolio workspace with current-exposure donut, accessible dimension tabs and inline before/after comparisons.
- Quantity-based holdings, individual quote valuation, editing, removal, Undo, reset, export and bounded keyboard-scrollable lists.
- Real-token Explorer with search, asset-class/issuer filters, pagination and Add/Simulate handoff.
- Deterministic new-capital simulation and insight, plus automatically requested, source-grounded DeepSeek interpretation.
- Sticky navigation, active documentation sections, compact mobile section chooser and viewport-aware token search.
- Explicit unavailable, cached, stale, unresolved and unreviewed states.
- Public Methodology, Data & API and Help routes.

## CoinMarketCap integration

Only two CMC endpoints power the product:

| Method | Exact endpoint | Used for |
|---|---|---|
| GET | `/v5/real-world-assets/map` | Discover reference assets and resolve a bounded symbol shortlist |
| GET | `/v5/real-world-assets/quotes/latest` | Retrieve token/asset/issuer relationships and individual token prices |

Both endpoints are published as Basic-compatible. Successful authenticated calls have been verified; an actual account downgrade has not been performed. [Official RWA reference](https://coinmarketcap.com/api/documentation/pro-api-reference/real-world-assets) · [API pricing](https://coinmarketcap.com/api/pricing).

Discovery combines ranked assets, ETFs and bounded symbol resolution, including Circle. Up to 250 reference IDs share a USD quote batch. Recent verified responses have contained more than 200 assets and 700 named tokens; counts vary with CMC responses.

The implementation keeps `crypto_id`, `rwa_id` and `issuer_id` distinct. Duplicate symbols do not establish identity. Tokens with incomplete labels are excluded, missing prices stay null and unreviewed payoffs remain unresolved. Stock-like support is explicitly reviewed; a shared reference does not establish identical legal rights or payoff.

Maps cache for 24 hours; quotes are shared for 60 seconds, matching CMC's published RWA quote cadence. Open, visible tabs check every minute and recheck on return. Requests are deduplicated and use bounded retries, timeouts, cooldowns and a 64-operation/hour process budget. Searching, editing and previews do not request a new CMC quote for each interaction. The UI shows the actual response age rather than a cache implementation label. Failed refreshes retain a still-valid genuine snapshot with its original timestamp and a delay warning; expired data is not called live. Minute refreshes can use up to about 60 quote credits per active hour; account quotas still apply.

### Actual request and response evidence

- [Authenticated request implementation](src/lib/cmc/client.ts), [batching and provenance](src/lib/cmc/service.ts), [validated schemas](src/lib/cmc/schemas.ts).
- [Actual required-token/issuer evidence](evidence/release-cmc-evidence.json).
- [Executed real-provider release checks](evidence/release-verification.json).
- [Actual DeepSeek result](evidence/release-deepseek-report.json).
- The running **Data & API** page shows sanitized request parameters, upstream HTTP/error status, original response timestamps and a limited actual response excerpt.

No authentication headers or keys are included in evidence. Runtime does not import test fixtures or archived research responses. [API integration details](docs/API_INTEGRATION.md) · [Observed API feedback](docs/API_FEEDBACK.md) · [Evidence scope](evidence/README.md).

## Calculation and AI boundaries

Position value is quantity × the selected token's individual USD price. The engine groups valued positions independently by underlying reference, issuer and class. Simulation adds new capital, recomputes weights and reports percentage-point changes without editing saved positions.

Underlying, issuer and class HHI are separate concentration measures. Unknown groups are retained explicitly and excluded from known HHI without renormalizing their weights. Primary ETF grouping remains at the reference fund; the dashboard does not fabricate complete constituent look-through.

DeepSeek receives a bounded hypothetical scenario, server-calculated metrics and owned evidence references. The server revalidates the genuine market snapshot and recalculates the result. Unknown snapshots are rejected before a model request. Generated output must pass structural, citation and numerical checks; invalid or unavailable output is never replaced with a canned AI report.

[Full methodology](docs/METHODOLOGY.md) · [Architecture](docs/ARCHITECTURE.md).

## Contributions recorded for the hackathon

The available Git history starts on 9 December 2026. Its first commit, `8fbc8c9`, already contains the CMC client and exposure engine; there is no earlier non-CMC baseline in this repository.

- `d14bc0e`: grounded DeepSeek analysis and verified AI workflow.
- `b160313`: real-only CMC behavior and actual production-flow verification.
- `c6ace7b`: broader real-token coverage and simpler analysis controls.
- `60f24ce`: quantity-based portfolio workspace, Explorer, reference-mode comparisons and split deployment.
- This release: minute refreshes, source-age status, exact tie explanations and a portable evidence-integrity check.

These are repository-backed contribution records, not a claim about work outside the available history. Third-party component/font licenses are retained in `licenses/`.

## Architecture

```text
Browser: local holdings + deterministic previews
        │ same-origin /api requests
Vercel: Next.js frontend + fixed API rewrite
        │
Render: Next.js Node backend
        ├── validated/cached CoinMarketCap map + quotes
        └── grounded DeepSeek analysis
```

One codebase supports both the split deployment and local full-stack use. Vercel's `BACKEND_API_ORIGIN` is a fixed Render origin configured before building. Provider credentials belong only to Render. Exact allowed frontend origins are configured on the backend; CORS never uses a wildcard with credentials.

**Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/Radix, Recharts, Zod and self-hosted Inter.

| Route | Purpose |
|---|---|
| `/` | Portfolio and investment simulation |
| `/explore` | Real RWA token discovery |
| `/methodology` | Formulas, assumptions and limitations |
| `/data` | CMC integration and actual evidence |
| `/guide` | Product help |
| `/api/quotes`, `/api/assets` | Bounded validated market access |
| `/api/analyst` | Grounded automatic AI interpretation |
| `/api/health` | Process/configuration health; not an upstream-connectivity test |

### Project structure

```text
src/app/                 Product pages and API route handlers
src/components/          Workspace, Explorer, documentation and UI controls
src/hooks/               Browser holdings, valuation and simulation state
src/lib/cmc/             Authenticated transport, normalization, cache and snapshots
src/lib/exposure/        Valuation, grouping, simulation and deterministic insight
src/lib/ai/              Server evidence bundles, model requests and validation
tests/                   Fixed math fixtures, integration tests and real-browser checks
scripts/                 Reproduction, evidence capture, security and deployment tools
evidence/                Sanitized historical responses and executed verification
docs/                    Architecture, methodology, demo and submission material
```

## Run locally

Use **Node.js 24** and npm.

```bash
git clone https://github.com/trander-25/ExposureGuard.git
cd ExposureGuard
npm ci
# Create .env from .env.example on a fresh checkout and fill in your private keys.
npm run dev
```

Open [localhost:3000](http://localhost:3000). Preserve an existing environment file.

On the public free backend, the first request after inactivity can take a minute to start. The app shows “Preparing your workspace,” waits for genuine quotes and retries initial transient connection/502/503/504 failures automatically, up to three attempts. A lasting failure exposes a manual retry action; it never substitutes sample prices.

```dotenv
CMC_API_KEY=
CMC_BASE_URL=https://pro-api.coinmarketcap.com
DEEPSEEK_API_KEY=
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-flash
CMC_QUOTES_TTL_SECONDS=60
APP_ORIGINS=
BACKEND_API_ORIGIN=
```

Leave `BACKEND_API_ORIGIN` empty locally and on Render. No provider key should have a `NEXT_PUBLIC_` prefix. Missing CMC access prevents current valuation; missing DeepSeek access leaves calculated analytics usable. Provider requests can incur charges on the configured account.

## Test and reproduce

```bash
npm test
npm run typecheck
npm run lint
npm run format:check
npm run build
npm start -- --port 3001
```

In another terminal:

```powershell
$env:PLAYWRIGHT_BASE_URL='http://localhost:3001'
npm run test:e2e
npm run verify:release
$env:SECURITY_SCAN_URL='http://localhost:3001'
npm run security:scan
```

The suite includes 151 unit/integration tests, the A–E financial acceptance cases, snapshot validation, CORS and split-deployment configuration. All 26 ordinary browser cases passed locally and against production. Browser checks cover initialization, ordinary/gold/zero scenarios, edits, quantities, empty/malformed storage, Explorer, export, selected axe accessibility checks, mobile/short-height chooser, startup recovery, source freshness and all Methodology anchors. The separate real-provider minute-refresh case and GitHub CI also passed. See the dated audit for the exact executed results.

Browser tests use an installed Google Chrome browser (`channel: 'chrome'`). Unit tests and a production build can run without provider credentials; live browser and API checks require a configured key. To capture a fresh, sanitized two-endpoint response record using about one quote credit, run `node scripts/capture-cmc-evidence.mjs`. Output: [submission API evidence](evidence/submission-api.json). [Judge reproduction instructions](docs/API_INTEGRATION.md#judge-verification).

The real-provider release verifier uses actual CMC/DeepSeek responses, six viewport sizes, 80 genuine token identities with hypothetical quantities and genuinely unconfigured provider servers. Math fixtures are isolated reproducible tests; they are never runtime market data. [Executed results and review scope](docs/RELEASE-REPORT.md).

[Submission-readiness audit and estimated judging rubric](docs/HACKATHON-REVIEW.md) distinguish working features from remaining entry requirements.

## Deployment and demo

[Deployment instructions](docs/DEPLOYMENT.md) document the Render backend, Vercel frontend, environment placement, API rewrite, exact-origin CORS, PORT handling and post-deploy checks.

Both services are connected to the public GitHub repository's main branch. [Public verification](evidence/deployment/public-verification.json) records matching frontend/backend CMC snapshots, allowed/denied CORS requests, actual AI output, secure session-cookie flags and client credential scanning. Reproduce with `npx tsx scripts/verify-deployment.ts` using private local keys for the credential-absence check.

[Current screenshots](docs/screenshots/release/) · [English walkthrough](docs/DEMO_SCRIPT.md) · [UI review](docs/RELEASE-UI-REVIEW.md).

Watch the [demo video](https://www.youtube.com/watch?v=IfY7aHAR28g) for the product walkthrough. Earlier local recordings remain Git-ignored; [recording evidence](evidence/release-demo-recording.json) documents the historical baseline.

## Hackathon fit

The Real World Assets track is the closest fit: canonical RWA identities, issuer metadata and individual token quotes directly support a useful pre-investment workflow. The project demonstrates a working integration, rather than an endpoint catalog.

The organizer requires a public repository, working demo or recording, exact endpoints, visible real-call code/response, API feedback, one selected track and an X post linking the DoraHacks entry and demo video with `#BuildwithCMC`. The submission deadline is **9 December 2026, 23:59 UTC**. [Official requirements](https://coinmarketcap.com/api/resources/api-hackathon-2026-11/).

[Submission checklist and draft description/X post](docs/HACKATHON-SUBMISSION.md). The demo video, DoraHacks entry and X post URLs are listed under [Project Links](#project-links). The dated checklist records the earlier preparation and verification scope; submission acceptance and awards are not claimed.

## Limits

- Initial amounts are hypothetical allocations, not imported personal holdings.
- Price freshness and coverage vary. Missing/stale quantity quotes remain unvalued and outside known totals.
- CMC issuer labels are metadata, not independent legal-entity assessments.
- Unreviewed payoffs and unsupported chain/platform relationships remain unknown.
- Complete fund constituents, custody, reserves, solvency, redemption rights, liquidity, correlations and regulatory suitability are not verified.
- Enter displayed tradable token units. Raw chain scaling and corporate-action multipliers are not normalized.
- Cache, snapshot retention and quotas are process-local; replicas and restarts do not share state.
- Internal calculations use JavaScript number precision; display rounding does not alter exported calculations.
- No first-time-user study or complete accessibility certification is claimed.

Market data and CMC trademarks remain subject to [CMC API terms](https://coinmarketcap.com/legal/pro-api-terms-commercial/). Evidence is limited integration documentation, not a standalone redistribution service. Earlier design/verification records are marked historical; use the current release report.

## Future improvements

These are planned directions, not shipped features: validate the workflow with target users, share quotas/cache across replicas before scaling, expand reviewed token-unit/payoff metadata, and add fund constituents only when complete and properly sourced coverage is available. Physical-device accessibility and an additional browser matrix would strengthen the release evidence.
