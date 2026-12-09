# Hackathon submission checklist

Track: **Real World Assets**. Product: **Exposure Guard — RWA Portfolio Exposure**.

Official organizer page: [Build with CMC API Hackathon, Round 2](https://coinmarketcap.com/api/resources/api-hackathon-2026-11/). Submission portal: [DoraHacks](https://dorahacks.io/hackathon/coinmarketcap-api-202611).

The organizer lists submission close as **9 December 2026, 23:59 UTC**, which is **10 December 2026, 06:59 in Asia/Saigon**. Check the live portal before submitting. Automated DoraHacks access encountered a human-verification page; no security check was bypassed and form-specific requirements remain for the owner to inspect.

## Readiness and remaining owner actions

| Deliverable | Local preparation | External/manual action |
|---|---|---|
| Working product | [Verified live Vercel frontend](https://exposure-guard-tranders-projects.vercel.app), [Render backend](https://exposure-guard-api.onrender.com/api/health) | Include the live app URL in the entry |
| Public source | [Published public GitHub repository](https://github.com/trander-25/ExposureGuard), complete English README, environment example and secret scanner | Include the repository URL |
| Demo | Actual screenshots, a 62.44-second silent recording and English narration script | Narrate/review if desired, upload and verify the actual video URL |
| Endpoint list | Exact map and quotes paths in README and Data & API | Include those two product endpoints in the submission |
| Actual API evidence | In-product limited excerpt and local selected-field evidence | Include limited relevant evidence; review licensing of archived research dumps before public redistribution |
| Feedback | API_FEEDBACK.md records observed benefits and limitations | Paste/link the actual feedback |
| Track | Real World Assets | Select it in DoraHacks |
| X/Twitter post | Draft below | Post using the actual DoraHacks and video URLs with #BuildwithCMC |
| X post URL | Not published | Paste the actual post URL into DoraHacks |
| Submission | Draft below | Review the portal, submit and verify acceptance |

The owner authorized and completed GitHub publication and the Vercel/Render deployments through the agent. The actual app and repository URLs above were verified. No social post, uploaded video or hackathon entry has been published; those remain separate owner actions.

## Judging priorities

The official organizer page assigns working product 30 points, usefulness 25, interesting API integration 20, code/documentation 15 and presentation 10. The demo should lead with the working gold/NVIDIA concentration example, then show CMC identity/provenance and editing/explorer behavior.

## Draft project description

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

### Recommended track

**Real World Assets.** Canonical RWA references, issuer relationships and token quotes directly drive the main workflow. The owner still needs to select this track in the actual submission form.

### Demo video outline

1. Show the hypothetical $10,000 portfolio and explain why two gold tokens still mean 70% gold.
2. Reset, explicitly select NVDAB and add $5,000: Gold/NVIDIA tie at 46.7%; bStocks becomes 40%.
3. Show automatic AI interpretation and its actual source evidence.
4. Change to gold, then zero; show that saved holdings remain unchanged.
5. Edit a quantity, Undo and use Explorer to choose a real token.
6. Open Data & API and Methodology to show timestamps, exact endpoints and limits.

Use [the English narration script](DEMO_SCRIPT.md). Video URL: **OWNER ACTION — upload and verify a public URL**. DoraHacks project URL: **OWNER ACTION — create the entry and copy its actual URL**. X post URL: **OWNER ACTION — publish the required post, then paste its actual URL into the form**. These are missing deliverables, not working links.

## Exact product endpoints

- GET `/v5/real-world-assets/map`.
- GET `/v5/real-world-assets/quotes/latest`.

Both are documented on Basic and above. The implementation does not depend on premium market-pair or historical endpoints. A real account downgrade has not been performed.

## Draft X post

Built Exposure Guard for #BuildwithCMC: see the asset and issuer concentration behind RWA tokens, and simulate an investment before committing capital.

DoraHacks: [insert the actual submitted project URL]

Demo video: [insert the actual uploaded video URL]

The bracketed text is a drafting instruction, not a published URL. Replace it before posting, then submit the resulting X post URL in DoraHacks.

## Known qualifications to disclose

- Initial amounts are hypothetical allocations; token identities and market quotes are real.
- Primary ETF grouping is by the reference fund, without complete constituent look-through.
- The two pinned Circle/NVIDIA bStocks identities were reviewed against official issuer documentation; other unreviewed instruments remain unresolved.
- Concentration is not an overall risk, safety or suitability assessment.
- Cache and rate limits are per process. Basic endpoint availability is documented; the owner must retain valid account access.
- No wireframe image was attached, so direct image comparison is unverified.
- App, backend and public repository URLs are verified. Uploaded video, X post and DoraHacks entry URLs remain owner actions until verified.
