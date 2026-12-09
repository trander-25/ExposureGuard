# ExposureGuard AI

**See the exposure behind every token.**

A portfolio-aware RWA pre-trade research application. CoinMarketCap establishes token → underlying → issuer relationships. A deterministic engine calculates exposure; DeepSeek Flash investigates and explains the actual scenario with traceable evidence. No wallet, account login or trade execution.

![ExposureGuard focused analysis workspace](docs/screenshots/bright-result-1440.png)

## Start a comparison

On the first visit, current CMC data verifies the editable **Starter portfolio**: $3,000 NVIDIA xStock, $2,000 Tesla xStock and $5,000 PAX Gold. The proposed investment is already NVDAon for $2,000. Select **Analyze impact** to see its effect. Existing saved portfolios, including deliberately cleared empty portfolios, are never initialized again.

Use **Add holding** or **Edit** to manage positions, clear or **Reset portfolio** in the management dialog. Changes are saved in this browser; **Undo** restores the previous holdings and portfolio name. Starter positions are hypothetical inputs, not verified personal investments or imported wallet balances.

**Analyze impact** calculates exposure and automatically requests investment insights from DeepSeek. No opt-in checkbox or second generation action is needed. Calculations appear immediately while DeepSeek works. The concise explanation covers what changes, why it matters and what remains unknown. Edits and reloads never silently make a paid AI request.

Inputs and results share a bright split workspace. Changing inputs updates the deterministic preview immediately; previous insights are removed until explicitly requested again. **By asset** and **By issuer** switch the same comparison chart. **Data sources** opens a sheet with formulas, identities, allocation, relationships and export. **Help** remains separate.

The complete replacement frontend uses official shadcn/ui registry source, Radix, Recharts, Inter and Lucide. [Redesign research and verification](docs/frontend-redesign.md) records the sources, actual browser results, before/after screenshots and limits. The previous dark version remains recoverable at `backup/frontend-before-bright-rebuild` / `0cdcde1`.

## A focused problem

Different token wrappers can reference the same stock. Different assets can share one issuer. A tokenized ETF can contain a stock already held directly. Token count, underlying exposure and issuer allocation are distinct dimensions.

[FINRA](https://syndication.finra.org/content/concentrate-concentration-risk-0) discusses overlap between individual securities and fund holdings. [Morningstar Stock Intersection](https://www.morningstar.com/help-center/portfolio/stock-intersection) demonstrates established traditional look-through analysis. Our differentiation is applying it to tokenized identities and hypothetical pre-trade decisions, with evidence-grounded AI. Demand for this specific tool remains unvalidated. [Research](docs/RESEARCH.md).

## What works

- Search a discovery-backed CMC catalog with more than 200 reference assets and 700 named tokens in the latest verification. Over 200 tokens have supported exposure models. Counts vary with actual upstream responses. Search paginates locally in groups of 40; unreviewed exposure is clearly labeled.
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

On a first visit, analyze the preselected $2,000 NVDAon investment. Use **Reset portfolio** to restore the starter inputs when needed.

| Measure | Before | After |
|---|---:|---:|
| Hypothetical value | $10,000 | $12,000 |
| NVIDIA exposure | 30% | 41.6667% |
| Existing Backed issuer allocation | 50% | 41.6667% |
| Unique reference assets | 3 | 3 |
| Known issuers | 2 | 3 |

The initial positions are $3,000 NVDAx, $2,000 TSLAx and $5,000 PAXG. NVIDIA rises **11.6667 percentage points** while a new issuer is introduced. This is a trade-off, not a recommendation or proof of lower overall risk.

Select **Analyze impact**; insights are generated automatically. Figures are rendered from backend metric IDs; model prose is qualitative. Expand supporting evidence and the real execution record. Optional investigation allows one planning round and at most four read-only tool calls.

The original **Load ETF portfolio** preserves the ETF demonstration: $4,000 NVDAx + $4,000 SPYon + $2,000 PAXG. NVIDIA goes from 42.028% to 51.69% when adding $2,000 NVDAon. Replacing $2,000 NVDAx instead preserves NVIDIA exposure and moves Ondo allocation 40% → 60%.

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

Next.js App Router, React, strict TypeScript, Tailwind CSS, shadcn/ui/Radix, Recharts, Zod and Lucide; self-hosted Inter. Existing server routes are retained; no second backend or database is introduced.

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

The current browser E2E suite uses the actual CMC-backed app and installed Chrome. The `@live` AI test is separate because it consumes provider requests. Isolated engine/transport unit fixtures remain under tests; they are not used by the application or presented as real-provider proof.

For complete production verification, start the built app on port 3001 and run `npm run verify:polish` for current responsive, large-portfolio and real-provider checks. `npm run verify:frontend` independently contacts CMC, tests the six viewport layouts, runs real DeepSeek scenarios and starts genuine missing-credential production servers. The earlier rebuild passed 30 checks. Current polish verification is documented in [the real-data and usability report](docs/product-polish.md), alongside 14 actual-data E2E checks. `verify:live` and `verify:commercial` run the same full verifier; `verify:ux` skips extended AI scenarios; the normal interface still automatically requests insights when Analyze impact is selected. See [research and current verification](docs/frontend-redesign.md). Full checks consume real provider requests.

## Methodology and limits

Group keys are crypto_id, rwa_id and issuer_id, never ticker text. Allocation dimensions reconcile separately. HHI is the sum of squared fractional weights. Known underlying/issuer HHI exclude unresolved groups without redistributing them, so coverage must accompany interpretation.

SPY uses State Street's **2026-12-07 Fund Top Holdings** snapshot: 35.79% disclosed, 64.21% undisclosed. Another 3.88% has named constituents without verified CMC mappings here. SPY resolved constituent coverage is 31.91%. Quantity positions lacking a usable quote remain unvalued and outside known USD denominators. Chain/platform metadata are unavailable and explicitly unknown.

AI validation checks schema, bounds, current-snapshot ownership, metric/evidence relevance, citation presence and narrative constraints. A valid citation is not proof of every natural-language conclusion. No comprehensive legal, liquidity, issuer-default, backing or correlation analysis is performed. Quotas/caches are process-local, not a distributed traffic guarantee. [Full methodology](docs/METHODOLOGY.md).

## Deployment and submission

`npm run build` then `npm start` runs the monolithic app. Deploy the same Next.js app to Vercel, or use the supplied Render blueprint as an alternative host. [Deployment steps](docs/DEPLOYMENT.md). Public deployment/account authorization is still required; no external URL is claimed.

The [judge guide](docs/JUDGE_GUIDE.md), [English demo script](docs/DEMO_SCRIPT.md), [DoraHacks draft](docs/DORAHACKS_SUBMISSION.md) and [X post draft](docs/X_POST.md) are prepared. Public repository, deployed demo/video, X post URL and final submission remain external account actions. Selected track: **Real World Assets**.

ExposureGuard AI provides informational estimates of economic exposure. It does not establish legal ownership, evaluate every investment risk, or provide personalized investment advice.
