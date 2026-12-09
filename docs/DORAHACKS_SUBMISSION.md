# Exposure Guard: DoraHacks submission

Exposure Guard helps you see the assets and issuers behind RWA tokens and compare a new investment before changing your portfolio.

**Hackathon:** Build with CMC: API Hackathon

**Track:** Real World Assets (RWA)

**Submission status:** Complete, confirmed by the project owner.

## Project links

- [Live application](https://exposure-guard-flame.vercel.app/)
- [Demo video](https://www.youtube.com/watch?v=IfY7aHAR28g)
- [DoraHacks submission](https://dorahacks.io/build/53880)
- [X/Twitter post](https://x.com/Ramboo2525/status/2130715360404050226)
- [Public repository](https://github.com/trander-25/ExposureGuard)

## Problem and solution

Different tokens can track the same underlying asset. Two gold tokens still create gold concentration; another NVIDIA wrapper still adds NVIDIA exposure. Exposure Guard separates underlying, issuer and asset-class allocations so you can compare those effects before adding capital.

Saved quantities revalue against real individual token quotes. A local simulator previews new capital without changing saved holdings. DeepSeek explains the verified comparison; deterministic calculations remain available if AI is unavailable.

The hypothetical $10,000 example starts with 70% gold, 20% NVIDIA and 10% Circle. Adding $5,000 to NVIDIA bStocks brings gold and NVIDIA to 46.67% each and bStocks issuer exposure to 40%. Lower concentration does not establish investment safety.

## CoinMarketCap integration

The product uses two authenticated, server-side endpoints:

- GET `/v5/real-world-assets/map` resolves canonical reference identities.
- GET `/v5/real-world-assets/quotes/latest` supplies token relationships, issuer metadata and individual token market data.

CMC identities join wrappers to their reference assets. Individual token quotes value holdings; calculated exposures ground the AI interpretation. Missing data stays explicit, and no sample-price feed replaces unavailable CMC responses.

[Full submission record and product description](HACKATHON-SUBMISSION.md) · [API evidence and reproduction](API_INTEGRATION.md#judge-verification) · [API feedback](API_FEEDBACK.md) · [Engineering review](HACKATHON-REVIEW.md).
