# Financial methodology

The public `/methodology` route is the complete user-facing explanation. Source functions are in `src/lib/exposure/`.

## Valuation and grouping

Position value = saved quantity × that crypto_id’s individual USD price. Price and catalog timestamps must satisfy the fifteen-minute freshness rule. Missing/nonpositive/stale prices leave quantities unvalued, not zero. Existing entered-USD positions remain supported without silently converting stored data.

Portfolio value sums valued positions. Reference mode aggregates reviewed proportional products by canonical rwa_id, issuers by issuer_id and reference classes by asset_type. Unknown issuer/class groups retain their values. Unreviewed payoffs stay unresolved in the underlying view. Tickers are display/search fields, never primary keys. Conflicting canonical IDs are rejected.

An ETF is its own reference asset in the primary dashboard. This does not discover overlap with its constituents. The older explicit look-through engine retains a dated partial source and unresolved residual; it is not mixed into primary reference metrics.

## New-capital simulation

Projected total = current total + investment. A candidate’s full amount is added to its applicable group in each separate dimension. Percentage = group value / total × 100. Delta is after percentage minus before percentage, expressed in percentage points. Zero is unchanged. Negative, nonfinite and excessive inputs are rejected. Saved holdings are never mutated by simulation. Fees, taxes and slippage are excluded.

## Concentration

HHI = sum(weight²), using fractional weights. Underlying, issuer and asset-class HHI are separate. Known HHI excludes unknown/unresolved groups without renormalizing. Largest underlying exposure refers to the largest identified group. Partial coverage prevents conclusions about total concentration or overall financial risk.

## Required reproducible cases

Fixed fixtures use $4,000 and $3,000 in two real gold identities, $2,000 NVIDIA and $1,000 another equity. Total $10,000; four holdings; three reference assets; gold 70%, NVIDIA 20%, other equity 10%; equity 30%, commodity 70%; underlying HHI 0.54.

Adding $5,000 to another NVIDIA token gives $15,000 total; gold and NVIDIA each 46.6667%; other equity 6.6667%; NVIDIA +26.6667 pp; equity 53.3333%; largest exposure 46.6667%; HHI 0.44. Overlap increases while the largest concentration decreases. Issuer allocation uses the fixtures’ independently verified issuer IDs.

Adding $5,000 gold gives gold 80%, +10 pp. Zero gives no changes. Missing issuers remain Unknown. Additional tests cover invalid/empty inputs, repeated simulations, edits, missing quotes, duplicate symbols, conflicting IDs, persistence and API failures. Fixtures make mathematics reproducible and are not live market evidence.

## Boundaries

No independent verification of ownership, reserves, solvency, custody, redemption, liquidity, regulation, complete fund holdings, chain-specific risks, correlations or future prices. Calculations retain unrounded JavaScript number precision and round for display. The product is informational and cannot determine safety or suitability.
