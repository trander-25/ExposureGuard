> Recorded release evidence: [release-verification.json](release-verification.json), [release-cmc-evidence.json](release-cmc-evidence.json), [release-deepseek-report.json](release-deepseek-report.json), and [historical recording evidence](release-demo-recording.json). The completed entry and published demo are linked in [the submission record](../docs/HACKATHON-SUBMISSION.md). [Engineering review](../docs/HACKATHON-REVIEW.md) identifies tested commits and check results.

# Actual API and browser evidence

An earlier real-data audit, [real-system-verification.json](real-system-verification.json), records fifteen successful checks without request interception or response fixtures. [real-system-ai.json](real-system-ai.json) and [real-system-apple.json](real-system-apple.json) contain genuine Flash reports from the production app. The audit includes independent live CMC identity comparison, real-token quantity valuation, desktop/mobile flows and genuinely absent-credential production failure servers. Runtime demo fallback has been removed. See [reproduction and limits](../docs/REAL_DATA_VERIFICATION.md).

These are actual successful targeted response excerpts captured on 9 December 2026, not invented schema examples. No authentication headers, API keys or account profile are included. Extra token wrappers, aggregate quotes and unrelated response fields are omitted. Eleven token rows across five requested assets are saved, not a complete market database. The event explicitly requests visible code/response evidence; no general redistribution license is asserted. Applicable [commercial API terms](https://coinmarketcap.com/legal/pro-api-terms-commercial/) and [personal terms](https://coinmarketcap.com/legal/pro-api-terms-personal/) govern account use. The request script and reproduction steps let judges verify the response with their own keys.

| Evidence | Endpoint and query | HTTP | CMC status | CMC timestamp | Reported credit_count |
|---|---|---:|---|---|---:|
| [cmc-map.json](cmc-map.json) | GET /v5/real-world-assets/map?symbol=NVDA,GOLD,SPY,AAPL,MSFT,AMZN,GOOGL,AVGO,META,GOOG,TSLA,LLY&limit=30 | 200 | string `"0"` | 2026-12-09T09:18:18.724Z | 0 |
| [cmc-quotes.json](cmc-quotes.json) | GET /v5/real-world-assets/quotes/latest?rwa_id=1,2,3,7,86&convert=USD | 200 | string `"0"` | 2026-12-09T09:18:19.017Z | 1 |

Each JSON records local retrieval timestamp separately from the CMC response timestamp. The clocks can differ slightly. Token update time is inherited from the parent RWA's `last_updated`, not claimed as a token-specific timestamp. The initial smoke used **1 reported credit total**. Subsequent application/browser verification can consume additional credits after cache expiry; that total is not measured from account billing.

Confirmed relationships include NVIDIA rwa_id 2 → NVDAx 36992 / Backed Assets issuer 6878977dcbbf471de3366e85 and NVDAon 38093 / Ondo Assets issuer 688ca4ccabae9b5b9fb3167a. SPYon 38067 → SPY rwa_id 86 / the same Ondo issuer. PAXG 4705 → Gold rwa_id 1 / Paxos issuer 68904c24abae9b5b9fb35815. All ten reviewed demo token relationships are machine-checked against the original quotes and the additional Tesla response.

Request code: [scripts/cmc-smoke-test.ts](../scripts/cmc-smoke-test.ts). App request code: [server client](../src/lib/cmc/client.ts) and [normalizer](../src/lib/cmc/normalizers.ts).

```
npm run cmc:smoke
npm run verify:evidence -- --update-integrity
npm run verify:evidence
```

Supply your own CMC_API_KEY in an ignored local environment file. Do not paste credentials into requests, screenshots or issue reports. [integrity.json](integrity.json) hashes the UTF-8 **sanitized evidence file bytes with canonical LF line endings**. It does not hash original HTTP response bytes and does not certify that financial data are correct.

The [official SPY page](https://www.ssga.com/us/en/individual/etfs/state-street-spdr-sp-500-etf-trust-spy) supplied the dated 2026-12-07 fund top holdings. The source-labelled [snapshot JSON](../src/data/etf/spy.json) is distinct from CMC market data. [browser-inspection.json](browser-inspection.json), when present, records actual viewport overflow checks and uncaught runtime errors, not API billing or browser automation fixtures.


## AI upgrade evidence

[cmc-tesla.json](cmc-tesla.json) records an additional successful GET /v5/real-world-assets/quotes/latest?rwa_id=14&convert=USD: HTTP 200, CMC status zero, one reported credit. It verifies TSLAX 37004 and TSLAon 38029 with their separate issuer IDs. That early integration requested six RWA IDs (1,2,3,7,14,86), expanding the original five. The submitted product uses broader map discovery and bounded quote batching, described in [CMC integration](../docs/API_INTEGRATION.md).

[deepseek-smoke.json](deepseek-smoke.json) records a real successful deepseek-flash JSON completion with thinking disabled: 106 prompt + 37 completion = 143 tokens. [ai-http-investigation.json](ai-http-investigation.json) records a successful real local analyst POST, four scoped read-only tool executions and a validated final report. [ai-ui-live.json](ai-ui-live.json) is captured from a real browser POST with no provider mocks, including the deterministic scenario, metric/evidence references and actual execution steps. Reported usage describes the final successful completion only; it excludes the optional planning request and any earlier retries, so it is not total account billing.

[deepseek-validation-attempt.json](deepseek-validation-attempt.json) deliberately retains a rejected attempt. The provider exceeded the per-block citation schema; this artifact is not a successful report. Explicit array bounds were added to the prompt and repair request while retaining strict validation.

[ai-browser-inspection.json](ai-browser-inspection.json) records actual widths, overflow and uncaught runtime errors for the AI interface. Browser fixture tests are separate from these real-provider captures. Neither citations nor sanitized-file hashes independently prove a model interpretation correct. No reasoning_content, keys or authorization headers are saved.
