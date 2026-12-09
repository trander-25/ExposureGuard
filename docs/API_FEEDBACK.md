# Feedback from the actual CMC integration

## What CMC made possible

Canonical rwa_id values revealed that PAX Gold and Tether Gold share gold exposure, and that NVIDIA tokens from different issuers share a reference asset. Nested issuer_id metadata supports a separate issuer-concentration dimension. Individual token prices let saved quantities revalue without substituting one underlying price.

## Limitations actually encountered

- Ranked discovery omitted Circle. A successful CRCL lookup found rwa_id 115 at a lower rank, so discovery combines ranking with bounded symbol resolution.
- Prices, market caps, volume and issuer metadata can be null. Some records lack names or symbols; incomplete labels are excluded and missing numbers stay unavailable.
- Quotes contain aggregate tokenized values beside individual tokens. Only token-level price values quantity holdings.
- Different crypto IDs can share symbols. Wrapped, derivative and security-linked products occur under the same reference. Shared rwa_id does not establish identical payoff or legal rights.
- Parent last_updated is available, but no independent per-token price-update timestamp is consumed.
- Fund constituent weights and chain/platform risks are absent. Primary ETF exposure remains at the fund reference rather than fabricated look-through.
- The overview states seven endpoints while the detailed reference lists eight. The implementation follows exact paths and validated fields.
- Live status error_code values required accepting both string and numeric representations.

## Useful improvements

Explicit payoff/leverage and unit metadata, token-specific update timestamps and missing-data reasons, and dated fund mappings would improve coverage. Clearer agreement between overview, examples and detailed schemas would reduce ambiguity.

## Observed availability and testing

Authenticated map and quote requests succeeded. Both paths are published as Basic-compatible; no actual account downgrade was performed. Missing-credential production tests are separate from service incidents. Isolated fixtures test transport failures; actual-provider browser verification uses real CMC and DeepSeek responses.

## Operating constraints, not observed provider incidents

RWA quotes publish on a 60-second cadence, so the product shares responses for one minute and displays their original age. A healthy shared response is not a stream. Request coalescing avoids one credit per visitor interaction. The Basic monthly allowance can still be exhausted under sustained traffic; this is a capacity risk, not a claimed outage or a paid-endpoint denial observed in this integration. No automatic plan purchase is enabled.

The fresh two-call submission capture is in `evidence/submission-api.json`; the map call used zero credits and the targeted quote call used one.

See [integration details](API_INTEGRATION.md) and /data for limited genuine evidence. No complaint is inferred solely from an example JSON response.
