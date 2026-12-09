# Exposure Guard

**Different tokens. Same hidden risk.**

Track: **Real World Assets**

Short description: A portfolio-aware pre-trade analysis tool showing how tokenized RWA purchases and replacements affect underlying asset exposure and issuer allocation, including partial ETF look-through.

## Problem and insight

A portfolio can contain different tokens that reference the same stock. A tokenized ETF can add indirect exposure to a stock already held directly. Tokens referencing different assets can also share one issuer. Wrapper count, underlying exposure and issuer allocation describe different things.

Portfolio look-through is established in traditional financial analytics. Our contribution is applying it to verified CMC RWA/token/issuer relationships and hypothetical pre-trade decisions.

## Who it serves

People comparing tokenized stocks, straightforward ETFs and gold-linked tokens, and reviewers who need an explainable view of portfolio concentration. Demand for this specific tool remains a product hypothesis; no user adoption or interview claims are made.

## Implemented product

- Search a curated five-underlying catalog and choose a specific token/issuer.
- Add, edit and remove USD positions; persist portfolios in browser storage.
- Analyze token, underlying and issuer allocations independently.
- Look through a dated partial SPY snapshot; retain unresolved value.
- Simulate adding capital or replacing all/part of a position.
- Compare USD and percentage-point changes, with contribution evidence.
- Inspect live/cached/demo state, source timestamps and stable identifiers.
- Export a JSON impact report including assumptions and sources.

The main demonstration starts with $4,000 NVDAx, $4,000 SPYon and $2,000 PAXG. Buying $2,000 NVDAon moves estimated NVIDIA exposure from **42.028% to 51.69%**, although it adds no new underlying asset. Replacing $2,000 NVDAx with NVDAon instead preserves NVIDIA exposure and moves Ondo allocation from **40% to 60%**.

## Actual CMC API integration

- GET `/v5/real-world-assets/map`: stable underlying identities and fund-constituent mapping.
- GET `/v5/real-world-assets/quotes/latest`: token, issuer, reference price and underlying relationships.

Successful initial smoke: HTTP 200 / CMC status `"0"` on both, **0 + 1 reported credits**. Actual code and targeted sanitized responses are in `scripts/cmc-smoke-test.ts` and `evidence/`. API evidence records response and retrieval times separately. No API credentials are public. Both endpoints are documented Basic-compatible; no temporary Startup-only feature is required.

## What CMC made possible

The shared NVIDIA rwa_id exposes duplicate reference exposure across two issuers. Separate crypto_id and issuer_id fields let us compare the wrapper, asset and issuer dimensions without grouping by ticker text.

## Where integration needed care

Observed status codes were strings. Some token quotes were null. Multiple derivative/synthetic-style wrappers appeared under the same underlying, so we restrict proportional modeling to eight reviewed token identities. Fund holdings are not supplied by these endpoints; SPY uses an official State Street snapshot dated 2026-12-07. No live API error or plan restriction occurred during initial successful integration.

## Architecture and verification

Next.js App Router, strict TypeScript, React, Tailwind CSS, Recharts, Zod and Lucide. Server-only API client with bounded requests, cache/deduplication, timeouts and safe error handling. Pure deterministic financial engine, source-labelled ETF registry and LocalStorage persistence; no database, wallet or trade execution.

Automated financial and API-contract tests cover conservation, identity, overlap, replacement and failure paths. Playwright checks desktop/mobile actions, persistence, evidence and error fallback. The repository's implementation status and verification report record final counts and build results.

## Honest limitations

Five underlying assets and eight reviewed wrappers. SPY's top ten cover 35.79%; two constituents lack CMC mappings, leaving 31.91% resolved constituent coverage. No comprehensive legal, issuer-default, liquidity, correlation or redemption analysis. Manual USD values, no account synchronization. Serverless credit budgets are not globally distributed. No real-user validation yet.

## Future direction

More independently reviewed instruments, licensed complete ETF compositions, stronger share-class mapping, additional look-through sources and provider-independent distributed quotas. These are future work, not current capabilities.

Repository: [PUBLIC_GITHUB_REPOSITORY_URL]

Working demo: [VERIFIED_DEPLOYMENT_URL]

Demo video: [PUBLISHED_DEMO_VIDEO_URL]

Required X post: [X_POST_URL]

## Final form checklist

- Select only Real World Assets.
- Insert a public GitHub repository and working demonstration/video links.
- Link actual API evidence and API feedback.
- Publish X post with DoraHacks submission link, video and #BuildwithCMC; paste its URL into the form.
- Check DoraHacks-specific form requirements directly while signed in.
- Submit before **2026-12-09 23:59 UTC / 2026-12-10 06:59 Asia/Ho_Chi_Minh**.

Official rules reviewed: https://coinmarketcap.com/api/resources/api-hackathon-2026-11/ . The DoraHacks detail page was not accessible through the automated web reader, so the signed-in form still needs human verification. No ranking is claimed or guaranteed.
