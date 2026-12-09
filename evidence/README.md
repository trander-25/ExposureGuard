# Actual CoinMarketCap API evidence

These are actual successful targeted response excerpts captured on 9 December 2026, not invented schema examples. No authentication headers, API keys or account profile are included. Extra token wrappers, aggregate quotes and unrelated response fields are omitted. Eleven token rows across five requested assets are saved, not a complete market database. The event explicitly requests visible code/response evidence; no general redistribution license is asserted. Applicable [commercial API terms](https://coinmarketcap.com/legal/pro-api-terms-commercial/) and [personal terms](https://coinmarketcap.com/legal/pro-api-terms-personal/) govern account use. The request script and reproduction steps let judges verify the response with their own keys.

| Evidence | Endpoint and query | HTTP | CMC status | CMC timestamp | Reported credit_count |
|---|---|---:|---|---|---:|
| [cmc-map.json](cmc-map.json) | GET /v5/real-world-assets/map?symbol=NVDA,GOLD,SPY,AAPL,MSFT,AMZN,GOOGL,AVGO,META,GOOG,TSLA,LLY&limit=30 | 200 | string `"0"` | 2026-12-09T09:18:18.724Z | 0 |
| [cmc-quotes.json](cmc-quotes.json) | GET /v5/real-world-assets/quotes/latest?rwa_id=1,2,3,7,86&convert=USD | 200 | string `"0"` | 2026-12-09T09:18:19.017Z | 1 |

Each JSON records local retrieval timestamp separately from the CMC response timestamp. The clocks can differ slightly. Token update time is inherited from the parent RWA's `last_updated`, not claimed as a token-specific timestamp. The initial smoke used **1 reported credit total**. Subsequent application/browser verification can consume additional credits after cache expiry; that total is not measured from account billing.

Confirmed relationships include NVIDIA rwa_id 2 → NVDAx 36992 / Backed Assets issuer 6878977dcbbf471de3366e85 and NVDAon 38093 / Ondo Assets issuer 688ca4ccabae9b5b9fb3167a. SPYon 38067 → SPY rwa_id 86 / the same Ondo issuer. PAXG 4705 → Gold rwa_id 1 / Paxos issuer 68904c24abae9b5b9fb35815. All eight demo token relationships are machine-checked against the response.

Request code: [scripts/cmc-smoke-test.ts](../scripts/cmc-smoke-test.ts). App request code: [server client](../src/lib/cmc/client.ts) and [normalizer](../src/lib/cmc/normalizers.ts).

```
npm run cmc:smoke
npm run verify:evidence -- --update-integrity
npm run verify:evidence
```

Supply your own CMC_API_KEY in an ignored local environment file. Do not paste credentials into requests, screenshots or issue reports. [integrity.json](integrity.json) hashes the UTF-8 **sanitized evidence file bytes**. It does not hash original HTTP response bytes and does not certify that financial data are correct.

The [official SPY page](https://www.ssga.com/us/en/individual/etfs/state-street-spdr-sp-500-etf-trust-spy) supplied the dated 2026-12-07 fund top holdings. The source-labelled [snapshot JSON](../src/data/etf/spy.json) is distinct from CMC market data. [browser-inspection.json](browser-inspection.json), when present, records actual viewport overflow checks and uncaught runtime errors, not API billing or browser automation fixtures.
