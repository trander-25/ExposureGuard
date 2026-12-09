# ExposureGuard AI

**See the exposure behind every token.**

A portfolio-aware RWA pre-trade research application. CoinMarketCap establishes token → underlying → issuer relationships. A deterministic engine calculates exposure; DeepSeek Flash investigates and explains the actual scenario with traceable evidence. No wallet, account login or trade execution.

![ExposureGuard guided product workflow](docs/screenshots/product-home-1440.png)

## Start a comparison

Choose **Try a sample portfolio** or **Add my holdings**, enter a proposed purchase or switch, then select **Compare before & after**. Start with the plain-language asset/issuer summary; advanced figures and source details are expandable. The in-app **Help** link opens the three-step guide and glossary. A full English user guide is available at `/guide`. Example loads, edits, deletions and clearing all support **Undo**.

AI is optional: review the disclosure and choose **Explain this comparison** when useful. Changing trade inputs marks the comparison out of date and hides its AI panel until you update the results. Ordinary onboarding and edits never trigger an AI request.

## A focused problem

Different token wrappers can reference the same stock. Different assets can share one issuer. A tokenized ETF can contain a stock already held directly. Token count, underlying exposure and issuer allocation are distinct dimensions.

[FINRA](https://syndication.finra.org/content/concentrate-concentration-risk-0) discusses overlap between individual securities and fund holdings. [Morningstar Stock Intersection](https://www.morningstar.com/help-center/portfolio/stock-intersection) demonstrates established traditional look-through analysis. Our differentiation is applying it to tokenized identities and hypothetical pre-trade decisions, with evidence-grounded AI. Demand for this specific tool remains unvalidated. [Research](docs/RESEARCH.md).

## What works

- Search six reference assets and ten reviewed wrappers: NVIDIA, Tesla, Apple, Microsoft, SPY and gold.
- Add/edit/remove positions, load examples and persist positions locally.
- Explicit **USD notional** or **token quantity × a valid current individual token quote**. Missing/stale quotes never become fabricated prices.
- Independent token, underlying, issuer and CMC reference-category allocation, counts and documented known-exposure HHI.
- Partial SPY look-through; undisclosed and unmapped constituents retain unresolved value.
- Add new capital or replace part/all of a position; before/after USD and percentage-point comparisons.
- An interactive token/reference/issuer relationship map, contribution breakdown and JSON export.
- DeepSeek Flash reports with guided research objectives, trusted backend metrics, cited evidence and actual execution records.
- Optional bounded read-only tool investigation; no shell, arbitrary URLs, other sessions or trading.
- Real CMC responses only: live/cached/unavailable states, with no runtime demo fallback. AI failure leaves deterministic analytics available when real CMC data is available.

## Main AI demonstration

Click **Try a sample portfolio**, then analyze adding $2,000 NVDAon.

| Measure | Before | After |
|---|---:|---:|
| Hypothetical value | $10,000 | $12,000 |
| NVIDIA exposure | 30% | 41.6667% |
| Existing Backed issuer allocation | 50% | 41.6667% |
| Unique reference assets | 3 | 3 |
| Known issuers | 2 | 3 |

The initial positions are $3,000 NVDAx, $2,000 TSLAx and $5,000 PAXG. NVIDIA rises **11.6667 percentage points** while a new issuer is introduced. This is a trade-off, not a recommendation or proof of lower overall risk.

Check the provider disclosure, then select **Explain this comparison**. Figures are rendered from backend metric IDs; model prose is qualitative. Expand supporting evidence and the real execution record. Optional investigation allows one planning round and at most four read-only tool calls.

The original **Explore the ETF overlap example** preserves the ETF demonstration: $4,000 NVDAx + $4,000 SPYon + $2,000 PAXG. NVIDIA goes from 42.028% to 51.69% when adding $2,000 NVDAon. Replacing $2,000 NVDAx instead preserves NVIDIA exposure and moves Ondo allocation 40% → 60%.

## Run locally

Node.js 24 LTS:

```
npm ci
```

Create `.env` from `.env.example` only if no local environment file exists. Configure server-only `CMC_API_KEY` and `DEEPSEEK_API_KEY`. This workspace already has the user's credentials; do not overwrite or print them.

```dotenv
CMC_BASE_URL=https://pro-api.coinmarketcap.com
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-flash
```

```
npm run dev
```

Open http://localhost:3000. Missing AI credentials produce an honest unavailable state; missing CMC access blocks analysis and returns HTTP 503. The application never substitutes a demo catalog. Hypothetical portfolio examples are user inputs, not market-data fixtures. AI calls use an existing funded provider account and may incur usage charges; no service or credits were purchased by this implementation.

## Architecture and actual APIs

Next.js App Router, React, strict TypeScript, Tailwind CSS, Recharts, Zod and Lucide; self-hosted IBM Plex. Existing server routes are retained; no second backend or database is introduced.

```
CMC server client → validated normalized identities → deterministic valuations/snapshots
                                                        ↓
Browser workspace ← trusted comparison ← request-owned evidence/metric bundle
                                                        ↓
                 DeepSeek Flash → strict JSON + citation validation → report
```

Actual CMC endpoints:
- GET `/v5/real-world-assets/map`: stable reference identifiers.
- GET `/v5/real-world-assets/quotes/latest`: individual token prices, reference and issuer relationships.

Both are [documented Basic-compatible](https://coinmarketcap.com/api/documentation/pro-api-reference/real-world-assets/). Current account tier was not queried. No Startup-only endpoint is required. Initial map/quotes reported 0/1 credits; the targeted Tesla verification reported 1. Cached response credit counts describe the original request, not a fresh charge per viewer.

Actual DeepSeek endpoint: POST `https://api.deepseek.com/chat/completions`, **deepseek-flash only**, `thinking: {type: "disabled"}`, JSON Output and bounded optional native function calling. No provider or model substitution. [AI architecture](docs/AI_INTEGRATION.md), [CMC integration](docs/API_INTEGRATION.md), [real evidence](evidence/README.md), [feedback](docs/API_FEEDBACK.md).

## Verification

```
npm run typecheck
npm run lint
npm run format:check
npm test
npm run test:e2e
npm run build
npm run verify:evidence
npm run security:scan
```

Ordinary tests use deterministic fixtures, not paid provider calls. Browser tests use installed Chrome. `npm run test:e2e:live` explicitly tests the real CMC-backed server. `npm run deepseek:smoke` and `npm run ai:smoke` explicitly consume provider requests; the latter requires the local server. Append `-- --investigate` for optional tool investigation. See [verification](docs/VERIFICATION.md) and [current status](IMPLEMENTATION_STATUS.md) for actual results.

For the complete **real-provider production verification**, start the production app on port 3001 and run `npm run verify:live`. It uses no request interception, response fixtures or provider mocks. It independently contacts CMC, runs actual desktop/mobile browser workflows and DeepSeek reports, and starts isolated production servers with genuinely missing credentials to check failure handling. It consumes real provider requests. The latest run passed all **15 checks**; see [real-data verification](docs/REAL_DATA_VERIFICATION.md).

## Methodology and limits

Group keys are crypto_id, rwa_id and issuer_id, never ticker text. Allocation dimensions reconcile separately. HHI is the sum of squared fractional weights. Known underlying/issuer HHI exclude unresolved groups without redistributing them, so coverage must accompany interpretation.

SPY uses State Street's **2026-12-07 Fund Top Holdings** snapshot: 35.79% disclosed, 64.21% undisclosed. Another 3.88% has named constituents without verified CMC mappings here. SPY resolved constituent coverage is 31.91%. Quantity positions lacking a usable quote remain unvalued and outside known USD denominators. Chain/platform metadata are unavailable and explicitly unknown.

AI validation checks schema, bounds, current-snapshot ownership, metric/evidence relevance, citation presence and narrative constraints. A valid citation is not proof of every natural-language conclusion. No comprehensive legal, liquidity, issuer-default, backing or correlation analysis is performed. Quotas/caches are process-local, not a distributed traffic guarantee. [Full methodology](docs/METHODOLOGY.md).

## Deployment and submission

`npm run build` then `npm start` runs the monolithic app. Deploy the same Next.js app to Vercel, or use the supplied Render blueprint as an alternative host. [Deployment steps](docs/DEPLOYMENT.md). Public deployment/account authorization is still required; no external URL is claimed.

The [judge guide](docs/JUDGE_GUIDE.md), [English demo script](docs/DEMO_SCRIPT.md), [DoraHacks draft](docs/DORAHACKS_SUBMISSION.md) and [X post draft](docs/X_POST.md) are prepared. Public repository, deployed demo/video, X post URL and final submission remain external account actions. Selected track: **Real World Assets**.

ExposureGuard AI provides informational estimates of economic exposure. It does not establish legal ownership, evaluate every investment risk, or provide personalized investment advice.
