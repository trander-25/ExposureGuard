# Exposure Guard

**Different tokens. Same hidden risk.**

Know how your next RWA trade changes your underlying exposure before you buy. Exposure Guard is an analytical app for hypothetical portfolios, built for the **Real World Assets** track of Build with CMC API Hackathon Round 2. It does not issue tokens or execute trades.

## The problem

Different issuers can tokenize the same stock. An ETF can contain stocks you already hold directly. Different assets can share the same token issuer. Counting tokens therefore tells only part of the diversification story.

[FINRA](https://syndication.finra.org/content/concentrate-concentration-risk-0) discusses overlapping individual and fund holdings. [Morningstar Stock Intersection](https://www.morningstar.com/help-center/portfolio/stock-intersection) already addresses traditional portfolio overlap. Exposure Guard applies established look-through concepts to tokenized asset identities and pre-trade issuer/underlying comparisons. See [research and validation gaps](docs/RESEARCH.md).

## Working features

- Build a USD-valued hypothetical portfolio; search five supported underlying assets and eight reviewed token wrappers.
- Edit/remove positions and persist them in this browser.
- Analyze token, issuer and underlying allocations independently.
- Inspect direct and partial SPY-derived contributions, including unresolved exposure.
- Simulate a new-capital purchase or partial/full position replacement.
- Compare before/after USD exposure and percentage-point changes.
- Open evidence, timestamps, stable CMC IDs, sources and methodology.
- Export the impact report as JSON.

Live/cached/demo/unavailable states are explicit. Unreviewed instruments remain unresolved instead of inheriting an unsupported payoff model. No login, wallet or database is needed.

![Actual before-and-after purchase analysis](docs/screenshots/purchase-impact.png)

## Main demonstration

Load the hypothetical **$10,000** example: $4,000 NVDAx + $4,000 SPYon + $2,000 PAXG. Analyze adding $2,000 NVDAon.

| Measure | Before | After adding $2,000 NVDAon |
|---|---:|---:|
| Total value | $10,000 | $12,000 |
| NVIDIA exposure | $4,202.80 | $6,202.80 |
| NVIDIA weight | 42.028% | 51.69% |
| Ondo issuer allocation | 40% | 50% |

NVIDIA increases **9.662 percentage points**. A different token did not add a different underlying. Replace $2,000 NVDAx with NVDAon instead: NVIDIA remains 42.028%, while Ondo moves from 40% to 60%.

Values consistently use State Street's **7 December 2026 Fund Top Holdings** snapshot, replacing the older snapshot in the project brief. NVIDIA is 5.07% of SPY. Only 35.79% is disclosed, and two constituents are unmapped here. Initial resolved portfolio coverage is 72.764%. [Full calculation](docs/METHODOLOGY.md).

## Run locally

Node.js 24 LTS:

```
npm ci
```

Create `.env` from `.env.example` if no local environment file exists. Set `CMC_API_KEY` to your own key and leave `CMC_BASE_URL=https://pro-api.coinmarketcap.com`. Never use a NEXT_PUBLIC key. The old server-only variable COINMARKETCAP_API_KEY is accepted as an alias.

```
npm run dev
```

Open http://localhost:3000. Without credentials the app offers an explicitly labelled identity fixture without current prices. A real successful API integration has already been captured in [evidence](evidence/README.md); a fixture is not represented as live data.

## Actual CMC API usage

| Endpoint | Actual purpose |
|---|---|
| GET /v5/real-world-assets/map | Resolve RWA IDs and verify constituent identity mappings |
| GET /v5/real-world-assets/quotes/latest | Get actual token/RWA/issuer relationships and reference prices |

Both endpoints are [documented Basic-compatible](https://coinmarketcap.com/api/documentation/pro-api-reference/real-world-assets/). Initial smoke succeeded with HTTP 200 / CMC status `"0"`; reported credits were 0 for map and 1 for the five-asset quote batch. No Startup-only endpoint is used. Current account tier was not queried. See [integration details](docs/API_INTEGRATION.md), [honest API feedback](docs/API_FEEDBACK.md) and [sanitized responses](evidence/README.md).

## Architecture

Next.js App Router + React + strict TypeScript + Tailwind + Recharts + Zod + Lucide. Self-hosted IBM Plex fonts. Server-only CMC transport → runtime validation → normalized domain catalog → pure deterministic financial engine → client workspace. LocalStorage holds only entered positions. ETF snapshots are source-labelled versioned JSON.

```
src/app/api/       fixed, validated server routes
src/lib/cmc/      transport, schemas, normalization, cache
src/lib/exposure/ deterministic accounting and simulation
src/lib/etf/      dated composition registry
src/data/         partial SPY snapshot and explicit demo identities
src/components/   portfolio workspace, impact, explorer, evidence
tests/            financial, API-contract and browser verification
scripts/          live smoke, evidence verification, secret scan, capture
```

Quotes cache for at least five minutes; metadata for 24 hours. Requests deduplicate, retry only transient failures and stay bounded. The process-local quota is not a distributed serverless limit. See [deployment and public-traffic limits](docs/DEPLOYMENT.md).

## Verification

```
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
npm run verify:evidence
npm run security:scan
```

Financial/API tests use deterministic recorded fixtures. Browser tests use installed Chrome (`channel: chrome`); on a machine without Chrome install it or adjust the Playwright channel to an installed browser. `npm run test:e2e` is credential-free; `npm run test:e2e:live` explicitly checks the real server and consumes credits when uncached. Run `npm run cmc:smoke` only when a fresh upstream check is needed, then inspect the new evidence and run `npm run verify:evidence -- --update-integrity`. Ordinary verification compares file bytes against the saved hashes. [Implementation status](IMPLEMENTATION_STATUS.md) records actual results. Capture screenshots/recording with `npm run capture:demo` against a running local server.

## Deployment and submission

`npm run build` then `npm start` runs locally in production. [Vercel instructions](docs/DEPLOYMENT.md) describe server environment setup and verification; no database is required. No deployed URL is fabricated.

Read the [60-second judge guide](docs/JUDGE_GUIDE.md), [English demo script](docs/DEMO_SCRIPT.md), [DoraHacks draft](docs/DORAHACKS_SUBMISSION.md) and [X post draft](docs/X_POST.md). Public repository, externally available demo/video, required X post URL and final submission need the user's accounts. Official [competition rules](https://coinmarketcap.com/api/resources/api-hackathon-2026-11/) were reviewed; final signed-in DoraHacks form needs human verification.

## Limits and disclaimer

Eight reviewed wrappers, five underlying assets, one partial ETF snapshot. USD-valued linear sensitivity assumptions; no quantity conversion, full fund coverage, legal ownership determination, issuer-default model, investment recommendation, on-chain sync or real trading. No user research has validated demand. Data and weights can become stale.

Exposure Guard provides informational estimates of economic exposure. It does not establish legal ownership, evaluate every investment risk, or provide personalized investment advice.
