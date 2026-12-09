# Hackathon submission record

Exposure Guard helps you understand the underlying assets and issuers behind RWA tokens before adding capital. This page records the completed hackathon submission and its product description.

**Hackathon:** Build with CMC: API Hackathon

**Track:** Real World Assets (RWA)

**Submission status:** Complete, confirmed by the project owner.

## Project links

- [Live application](https://exposure-guard-flame.vercel.app/)
- [Demo video](https://www.youtube.com/watch?v=IfY7aHAR28g)
- [DoraHacks submission](https://dorahacks.io/build/53880)
- [X/Twitter post](https://x.com/Ramboo2525/status/2130715360404050226)
- [Public repository](https://github.com/trander-25/ExposureGuard)

Official organizer page: [Build with CMC API Hackathon, Round 2](https://coinmarketcap.com/api/resources/api-hackathon-2026-11/). Submission portal: [DoraHacks](https://dorahacks.io/hackathon/coinmarketcap-api-202611).

The organizer listed submission close as **9 December 2026, 23:59 UTC**, equivalent to **10 December 2026, 06:59 in Asia/Saigon**.

## Submission materials

| Material | Status | Reference |
|---|---|---|
| Working product | Deployed | [Live application](https://exposure-guard-flame.vercel.app/) |
| Public source | Published | [GitHub repository](https://github.com/trander-25/ExposureGuard) |
| Demo video | Published | [English walkthrough](https://www.youtube.com/watch?v=IfY7aHAR28g) |
| Endpoint list | Documented | [CMC integration](API_INTEGRATION.md) |
| Actual API evidence | Recorded | [Authenticated call evidence](../evidence/submission-api.json) |
| API feedback | Documented | [Benefits, challenges and suggestions](API_FEEDBACK.md) |
| Track | Selected | Real World Assets (RWA) |
| X/Twitter post | Published | [Project post](https://x.com/Ramboo2525/status/2130715360404050226) |
| DoraHacks entry | Submitted | [Exposure Guard submission](https://dorahacks.io/build/53880) |

The project owner supplied the public links and confirmed that the submission is complete. Technical verification results are recorded separately in [the engineering review](HACKATHON-REVIEW.md).

## Judging priorities

The official organizer page assigns working product 30 points, usefulness 25, interesting API integration 20, code/documentation 15 and presentation 10. The demo illustrates the gold/NVIDIA concentration example, CMC provenance, automatic interpretation and portfolio editing.

## Project description

### Project name

Exposure Guard

### One-line description

See the assets and issuers behind RWA tokens and compare a new investment before changing your portfolio.

### Short description

Exposure Guard uses real CoinMarketCap RWA identities and individual token quotes to reveal shared underlying and issuer exposure. Enter holdings, compare hypothetical new capital, and inspect the calculations and original data timestamps. No wallet connection or trades are required.

### Detailed description

Exposure Guard helps RWA investors see the assets and issuers behind their token portfolio before committing new capital. Different tokens can track the same underlying asset, so a larger token count does not necessarily mean broader exposure.

The app uses actual CoinMarketCap RWA identities, issuer relationships and individual token quotes to value saved quantities and calculate underlying, issuer and asset-class concentration. A local simulator compares a proposed investment without changing the holdings. Its deterministic insight explains when overlap increases even as the largest concentration decreases. Additional DeepSeek interpretation is grounded in the same verified calculations and never blocks the core product.

The initial hypothetical example holds 70% gold, 20% NVIDIA and 10% another equity across four real token identities. Adding $5,000 to another NVIDIA token takes NVIDIA to 46.67% while reducing the largest allocation from 70% to 46.67%. The UI keeps inputs and results together, retains unknown data, and exposes actual CMC evidence and methodology.

### Problem statement

Different token names can conceal the same reference asset. An investor holding two gold tokens still has gold concentration; adding a NVIDIA token from another issuer still adds NVIDIA exposure. Token counts alone do not answer which assets or issuers new capital increases.

### Solution and target audience

For people comparing tokenized equities, commodities and fund references, Exposure Guard separates underlying, issuer and asset-class allocations. Saved quantities revalue against genuine individual token quotes. A local investment preview changes the proposed allocation without modifying saved holdings. This supports checking gold overlap, comparing NVIDIA wrappers and distinguishing issuer diversification from underlying diversification. It is an informational concentration tool, not a suitability assessment.

### Key features

- Quantity-based holdings with add, edit, remove, Undo, Reset and browser persistence.
- Underlying, issuer and asset-class exposure views, HHI and before/after comparisons.
- Real-token Explorer with filters, search and direct simulator handoff.
- Automatic grounded DeepSeek interpretation; deterministic calculations remain usable if AI fails.
- Original CMC timestamps, visible update delays, API evidence, methodology and unknown coverage.
- Responsive chooser, bounded holdings scrolling and an automatic startup waiting state.

### Technology stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Radix/shadcn, Recharts, Zod, Node.js 24, Vitest and Playwright. Vercel hosts the frontend; Render runs the Node backend. Holdings stay in browser storage. No database, wallet integration or trade execution is claimed.

### CMC integration and benefits

The backend authenticates to CMC with a server-only key, discovers canonical RWA references through map, and batches individual token quotes in USD. Schema validation and normalization retain missing fields explicitly. The browser values quantities and calculates exposures; the AI endpoint reconstructs the same calculation from a retained verified snapshot before validating model output.

CMC identities join different wrappers to the same reference asset, while issuer metadata supports a separate issuer view. Individual quotes avoid treating aggregate reference prices as tradable token prices. Without verified CMC data, discovery, current valuation and source-grounded AI become unavailable; no sample-price feed replaces them. Maps are retained for 24 hours; active pages check quotes each minute and show the age of the actual CMC response. The public Data & API page and [fresh authenticated call record](../evidence/submission-api.json) make this integration inspectable.

### API feedback

CMC's map and quotes endpoints enabled identity-aware exposure grouping and current token valuation with one bounded quote batch. Actual integration challenges included ranked-map discovery omitting Circle, quote fields without separate token-level timestamps, sparse issuer/platform metadata, and the need to distinguish wrapper prices from reference-asset prices. The implementation retains these gaps rather than inferring missing facts. Suggested improvements include explicit token-unit metadata, token-level timestamps, documented sparse-field semantics and consistent endpoint counts. [Observed evidence and detailed feedback](API_FEEDBACK.md).

### New contributions for the hackathon

The available repository history begins with `8fbc8c9` on 9 December 2026 and already includes the CMC client and exposure engine. Subsequent commits add grounded AI (`d14bc0e`), real-only production behavior (`b160313`), broader real-token coverage (`c6ace7b`), the quantity-based workspace and split deployment (`60f24ce`), and the current freshness/readiness improvements. No earlier non-CMC baseline or work outside this history is asserted. [Contribution details](../README.md#contributions-recorded-for-the-hackathon).

### Selected track

**Real World Assets (RWA).** Canonical RWA references, issuer relationships and token quotes drive the main workflow.

### Published demo walkthrough

1. Show the hypothetical $10,000 portfolio and explain why two gold tokens still mean 70% gold.
2. Select NVDAB and preview $5,000: Gold/NVIDIA tie at 46.7%; bStocks becomes 40%.
3. Show automatic AI interpretation and its actual source evidence.
4. Search gold in Explore to inspect real token candidates.
5. Open a holding's quantity editor and cancel without changing saved holdings.
6. Open Data & API to show timestamps, exact endpoints and actual response evidence.

Watch [the published demo](https://www.youtube.com/watch?v=IfY7aHAR28g) or follow [the walkthrough](DEMO_SCRIPT.md). The actual submission and social post are linked above.

## Exact product endpoints

- GET `/v5/real-world-assets/map`.
- GET `/v5/real-world-assets/quotes/latest`.

Both are documented on Basic and above. The implementation does not depend on premium market-pair or historical endpoints. A real account downgrade has not been performed.

## Published X post

The project announcement is available in [the published X/Twitter post](https://x.com/Ramboo2525/status/2130715360404050226). See [the social publication record](X_POST.md) for its associated project links.

## Technical scope

- Initial amounts are hypothetical allocations; token identities and market quotes are real.
- Primary ETF grouping is by the reference fund, without complete constituent look-through.
- The two pinned Circle/NVIDIA bStocks identities were reviewed against official issuer documentation; other unreviewed instruments remain unresolved.
- Concentration is not an overall risk, safety or suitability assessment.
- Cache and rate limits are per process. Basic endpoint availability is documented; the owner must retain valid account access.
