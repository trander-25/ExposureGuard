# Exposure calculation methodology

Inputs are USD position values, not token quantities. CMC market prices are separate references. All arithmetic uses full JavaScript double precision; rounding occurs only for display. This is an informational reference-sensitivity estimate.

For portfolio total V and supported underlying i:

```
D_i = sum of directly linked USD positions
I_i = sum of (supported ETF position USD × constituent weight_i)
E_i = D_i + I_i
W_i = E_i / V × 100
IssuerWeight_j = sum of position USD with issuer_id j / V × 100
ChangeUsd = E_after - E_before
ChangePp = W_after - W_before
```

`ChangePp` is a percentage-point difference, never described as a relative percentage change. Empty portfolios return empty allocations and zero coverage. Position inputs must be finite, nonnegative, at most $1 trillion per position, and have unique IDs; at most 100 positions are supported.

## Identity and support

Token grouping uses crypto_id, asset grouping uses rwa_id, and issuer grouping uses issuer_id. Names and symbols are presentation fields. Missing issuer information uses an explicit Unknown issuer category. A persisted token/RWA mismatch remains unresolved and loses its assumed issuer mapping.

Eight reviewed token IDs are allowlisted with their expected RWA and issuer IDs. A changed identity or unreviewed product remains unsupported even if its name resembles a supported token. No inferred leverage, inverse payoff or derivative relationship is calculated as ordinary proportional exposure. USD reference sensitivity is not a statement about token/share conversion, voting rights or ownership.

## SPY partial look-through

Source: [State Street SPY Fund Top Holdings](https://www.ssga.com/us/en/individual/etfs/state-street-spdr-sp-500-etf-trust-spy), as of **2026-12-07**, retrieved 2026-12-09. Fund ISIN US78462F1030; CMC rwa_id 86. The token relationship is independently listed on [Ondo SPYon](https://app.ondo.finance/assets/spyon).

| Constituent | Fund weight | CMC mapping |
|---|---:|---|
| Apple | 8.17% | rwa_id 3 |
| Microsoft | 5.46% | rwa_id 7 |
| NVIDIA | 5.07% | rwa_id 2 |
| Amazon | 4.01% | rwa_id 6 |
| Alphabet Class A | 2.71% | rwa_id 4 |
| Broadcom | 2.36% | rwa_id 13 |
| Meta Platforms | 2.30% | rwa_id 10 |
| Alphabet Class C | 2.16% | Unresolved; never merge with Class A |
| Eli Lilly | 1.83% | rwa_id 11 |
| Berkshire Hathaway Class B | 1.72% | Unresolved |
| Other undisclosed SPY holdings | 64.21% | Unresolved residual |

The disclosed top ten sum to 35.79%. Because two named constituents lack verified CMC mappings, resolved SPY look-through is 31.91%, not 35.79% or 100%. Both their amounts and the undisclosed residual remain in the allocation, but are excluded from resolved coverage. Unknown ETF compositions and unsupported instruments retain 100% of their USD values in unresolved buckets.

Coverage = resolved underlying USD / total USD × 100. Coverage is a completeness measure, not a risk or suitability score. All three allocation dimensions, including unresolved/unknown buckets, independently sum to V. ETF position value is distributed once; it is not counted again as direct ETF exposure.

## Demonstration calculations

Current portfolio: $4,000 NVDAx + $4,000 SPYon + $2,000 PAXG = $10,000.

- NVIDIA direct: $4,000. Indirect: $4,000 × 0.0507 = $202.80.
- Combined: $4,202.80 = 42.028%.
- Add $2,000 NVDAon: $6,202.80 / $12,000 = 51.69%; **+9.662 pp**.
- Ondo allocation: 40% → 50%.
- Replace $2,000 NVDAx with NVDAon: portfolio remains $10,000; NVIDIA remains $4,202.80, 42.028%; Ondo 40% → 60%.
- Initial unresolved exposure: $4,000 × (0.6421 + 0.0216 + 0.0172) = $2,723.60. Resolved portfolio coverage: **72.764%**.

Replacement subtracts the amount from the source and adds exactly the same USD amount to the destination, then recalculates the whole portfolio. Amounts exceeding the source are rejected. Same-token replacement has no material allocation effect. Fees, tax, slippage, currency moves and nonlinear tracking effects are omitted.

## Limits

No issuer default probabilities, liquidity stress, legal ownership, backing audit, total risk score or personalized investment advice is computed. CMC issuer groups are provider identities, not a verified map of every legal entity. Cross-constituent correlations and undisclosed overlaps remain unknown. Fresh market retrievals do not refresh the separately dated ETF snapshot.
