# Feedback from the actual integration

## AI upgrade observations

Tesla xStock (crypto_id 37004) and Tesla Ondo (38029) were verified by an additional successful CMC quotes request for rwa_id 14. The live AI scenario uses these relationships together with the previously verified NVIDIA and gold identities. The endpoint shape and string status code were consistent; the targeted response reported one credit. The application now batches six curated reference assets, not the complete RWA universe.

DeepSeek Flash also authenticated successfully. JSON Output produced JSON, but early reports exceeded the application's per-finding metric/citation limits. Those reports were rejected. Explicit maximums in the system/repair prompts fixed the observed issue, and real native read-only tools plus a validated final report succeeded. The context/model was not silently substituted. See AI_INTEGRATION.md and the actual AI evidence. Provider token counts shown are for particular responses, not total billing.

## What the API made possible

The map established stable underlying IDs. A single batched quote response connected NVDAx and NVDAon to the same NVIDIA RWA while giving each its own token and issuer identity. That relationship is the foundation of the pre-trade comparison. Issuer IDs also allow stocks and ETFs to share an issuer allocation without confusing it with asset allocation.

## Useful relationships

`rwa_id → tokens[].crypto_id → tokens[].issuer_id` directly supports the three portfolio dimensions. Prices are useful reference context, but the USD-valued engine intentionally does not require unit conversions.

## Missing fields actually observed

Some returned tokens, such as SPY.D in the recorded response, have null price, market cap and volume. Token rows do not include a separate per-token update timestamp; the application labels the parent asset's source-update time. There are no fund constituent weights in the used response, so SPY look-through requires a dated first-party fund snapshot.

## Ambiguities actually observed

The same asset response includes derivative/synthetic-style wrappers alongside security-linked tokens. Their presence under the same rwa_id does not establish the same payoff model. Repeated symbols also occur across different crypto IDs. `error_code` was a string in live output; robust parsers must allow that. The targeted map request returned Alphabet Class A but no GOOG entry; Class C was left unmapped rather than merged.

## Errors and plan restrictions

No CMC HTTP failure or plan restriction occurred in the successful initial map/quotes integration. Both endpoints returned HTTP 200 and CMC status `"0"`. Documentation marks them Basic-compatible; the current account tier was not queried. HTTP, status, rate-limit and timeout failure modes were tested using deterministic transport mocks, not represented as production incidents.

## Suggested improvements

- Document instrument-level payoff support, leverage/inverse status and token-unit semantics alongside relationships.
- Include token-specific update times and missing-data reasons.
- Provide dated fund constituent compositions with identifiers and coverage.
- Make share-class coverage and response status types explicit in examples.

## Reproduction

Run `npm run cmc:smoke` with your own credential. Inspect the two small sanitized evidence files, especially repeated token symbols, null fields, string error_code and the absent GOOG mapping. None of these observations asserts that a listed instrument is unsafe.
