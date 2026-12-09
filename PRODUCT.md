# Exposure Guard

RWA Portfolio Risk Intelligence for comparing the asset and issuer exposure behind a proposed investment.

## Product truth
- Token diversification does not necessarily mean risk diversification.
- CMC establishes canonical token, reference asset, issuer and asset-class relationships. A deterministic engine calculates values, exposure, percentage-point changes and concentration.
- Primary underlying grouping uses canonical rwa_id, with funds represented as funds. It does not claim complete fund constituent look-through.
- The first visit uses hypothetical $4,000 PAX Gold, $3,000 Tether Gold, $2,000 NVIDIA and $1,000 another equity, preferring Circle bStocks where supported. Quantities are derived once from individual token quotes and persist in this browser. Existing user data is preserved.
- Simulation adds new money and never edits actual holdings. The initial result is meaningful immediately. Zero leaves weights unchanged.
- Selecting Simulate investment also requests grounded DeepSeek Flash interpretation; deterministic insight is always available and does not depend on AI.
- All runtime market data comes from actual authenticated CMC responses. Missing quotes remain unavailable, unreviewed payoffs remain unresolved, and expired data is not marked live.
- There is no wallet, authentication, execution, price prediction, KYC, chatbot or independent verification of ownership, reserves or solvency.

## Surface and users
English interface for international users; Vietnamese implementation reports. Light financial dashboard with compact four-card summary and two-column workspace; Explorer and professional public documentation share the navigation. The written release brief controls layout. No wireframe image was attached, so direct image comparison remains unverified.

## Boundaries
RWA hackathon track. Core endpoints are documented Basic-compatible. Cache and quotas are process-local. No public repository, deployed URL, uploaded video, social post or submission is invented or published without owner authorization. Product usefulness and first-use comprehension have not been established by a user study.
