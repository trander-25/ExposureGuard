> Historical build record. Current product behavior and verification are documented in [RELEASE-REPORT.md](RELEASE-REPORT.md), [METHODOLOGY.md](METHODOLOGY.md) and [HACKATHON-SUBMISSION.md](HACKATHON-SUBMISSION.md). Earlier screenshots, figures, controls and video paths below are retained as history.

# Research and evidence

The AI upgrade adds Tesla xStock 37004 and Tesla Ondo 38029, both referencing CMC rwa_id 14. A real additional quotes request confirmed the Backed and Ondo issuer IDs; the golden scenario combines NVIDIA/Tesla xStocks with PAXG, then proposes NVDAon. Evidence is in evidence/cmc-tesla.json. This expands reviewed wrappers from eight to ten and the reference catalog from five to six. All earlier ETF and validation caveats remain.

Research checked 9 December 2026. Facts, modeling choices and hypotheses are separate below.

## Documented problem

Portfolio diversification can be overstated when individual holdings overlap with fund constituents. [FINRA's concentration-risk guidance](https://syndication.finra.org/content/concentrate-concentration-risk-0) explicitly asks investors to examine fund holdings alongside individually held securities. This supports showing direct and ETF-derived contributions together. It does not validate a particular token's economic or legal structure.

[Morningstar Stock Intersection](https://www.morningstar.com/help-center/portfolio/stock-intersection) identifies overlapping stock holdings across funds and direct positions. [Portfolio X-Ray](https://www.morningstar.com/help-center/portfolio/xray) and its [holdings breakdown](https://www.morningstar.com/whats-new/x-ray-holdings-breakdown) provide established portfolio analysis. Direct retrieval of the two help pages initially failed; the official Stock Intersection page was accessible through search, and the holdings-breakdown page provided additional first-party context. Exposure Guard does not claim to have invented look-through analysis.

The [Financial Stability Board's 22 October 2024 tokenisation report](https://www.fsb.org/2024/10/the-financial-stability-implications-of-tokenisation/) discusses financial-system vulnerabilities, including interconnectedness and operational issues. It is background for separating asset and issuer dimensions, not evidence of customer demand for this product.

Caccioli, Fabio; Farmer, J. Doyne; Foti, Nick; Rockmore, Daniel (2015). *Overlapping portfolios, contagion, and financial stability*. Journal of Economic Dynamics and Control, **51**, 50–63. [DOI 10.1016/j.jedc.2014.09.041](https://www.sciencedirect.com/science/article/pii/S0165188914002632). Bibliographic details were verified against the publisher's record. This is research about interacting channels of financial contagion; the application does not implement that paper's contagion model or infer issuer losses from it.

## Real instruments and observed identities

[Ondo Stocks](https://ondo.finance/ondo-stocks) describes security-linked tokens and lists SPYon. The [specific SPYon page](https://app.ondo.finance/assets/spyon) identifies SPDR S&P 500 ETF Trust, ticker SPY, as its reference. It displays 1.0095 SPY shares per SPYon at review time, illustrating why token quantities and ETF share quantities must not be equated. Calculations use entered USD value instead.

[State Street's SPY page](https://www.ssga.com/us/en/individual/etfs/state-street-spdr-sp-500-etf-trust-spy) identifies ISIN US78462F1030, NYSE Arca ticker SPY, and the unleveraged S&P 500 tracking objective. The **Fund Top Holdings** table dated 7 December 2026 was used consistently, rather than the separate index-holdings table. This supersedes the 4 December snapshot supplied in the implementation brief. The top ten sum to 35.79%; 64.21% is undisclosed in this snapshot.

[Backed's NVIDIA xStock page](https://assets.backed.fi/products/nvidia-xstock) identifies NVDAx as a tracker certificate. [Paxos PAXG](https://www.paxos.com/assets/paxg) describes gold backing. These support a deliberately narrow, approximate reference-sensitivity model. They do not eliminate tracking, legal, custody or redemption differences. Apple and Microsoft xStocks/Ondo tokens use the same reviewed product families; this is a product-family modeling assumption, not a security-by-security legal review.

Actual CMC responses establish that NVDAx crypto_id 36992 and NVDAon crypto_id 38093 share rwa_id 2, but have distinct issuer IDs. SPYon crypto_id 38067 references rwa_id 86. See [recorded evidence](../evidence/README.md). The response also includes derivative/synthetic wrappers and null prices; those cannot automatically inherit proportional support.

## Existing solutions and differentiation

Traditional portfolio tools already aggregate underlying stock exposure. Exposure Guard applies that concept to CMC token identities, separately groups token issuers, and compares hypothetical purchases or replacements before any trade. The novel product hypothesis is that this combination helps RWA holders detect wrapper-level diversification that does not change reference-asset exposure.

## Analytical assumptions

- Reviewed straightforward tokens have approximately proportional unleveraged reference sensitivity to their entered USD values.
- One dated ETF composition applies to the supported SPYon position; holdings can subsequently change.
- Share classes remain separate. GOOG and BRK.B have named fund holdings but no verified CMC mapping here; their contributions stay unresolved.
- All portfolio amounts are hypothetical or manually entered. No account balances are fetched.

## Validation gaps

No user interviews, adoption, saved-loss estimates, or willingness-to-pay evidence have been collected. This project does not establish demand, regulatory suitability or comprehensive investment risk. Full ETF compositions, broader instrument-level payoff verification and independent issuer due diligence are outside the MVP. CMC mapping coverage is not proof of legal ownership or identical returns.
