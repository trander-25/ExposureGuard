# CoinMarketCap integration

## AI upgrade delta

The application now uses a fixed six-ID batch: 1,2,3,7,14,86, adding verified Tesla identities. The additional actual targeted request used rwa_id=14,convert=USD, returned HTTP 200 / status string zero and reported one credit; see evidence/cmc-tesla.json. The earlier five-asset evidence below is preserved as the original capture. Public quote requests accept at most six allowlisted IDs; supported wrappers expand to ten.

POST /api/analyst is a bounded application-specific endpoint, not a CMC or LLM proxy. It reuses the CMC catalog and recomputes every financial result before sending relevant evidence to DeepSeek. See AI_INTEGRATION.md for the separate provider integration. No issuer/list/info or historical CMC endpoint was added or claimed merely to increase an endpoint count.

Actual endpoints called:

| Endpoint | Purpose | Observed smoke HTTP / CMC status | Credits |
|---|---|---|---:|
| GET /v5/real-world-assets/map | Verify identifiers for demo assets and disclosed fund constituents | 200 / string `"0"` | 0 |
| GET /v5/real-world-assets/quotes/latest | Resolve token → RWA → issuer relationships and reference prices | 200 / string `"0"` | 1 |

See [actual request parameters, timestamps and sanitized responses](../evidence/README.md). Both endpoints are listed for Basic access in the [official RWA reference](https://coinmarketcap.com/api/documentation/pro-api-reference/real-world-assets/). The supplied account's plan was not independently queried. No plan restriction was encountered; availability on future accounts is not guaranteed by this test.

## Requests and authentication

Server-only `CMC_API_KEY`, sent as X-CMC_PRO_API_KEY. `COINMARKETCAP_API_KEY` is accepted as a migration alias. `CMC_BASE_URL` defaults to, and is restricted to, https://pro-api.coinmarketcap.com. Keys never enter URLs or client code. `.env.example` contains no credential.

Smoke map symbols: NVDA,GOLD,SPY,AAPL,MSFT,AMZN,GOOGL,AVGO,META,GOOG,TSLA,LLY; limit 30. GOOG was not returned. Quotes batch uses verified IDs `1,2,3,7,86`, convert USD. No market-pairs endpoint, plan-gated endpoint or generic proxy is used. Metadata/issuer/list endpoints were not called because quotes already supplied the relationships needed by the MVP.

Observed schema: `data.rwa_assets[]` with numeric rwa_id, name, symbol, slug, asset_type, last_updated and `tokens[]`; each token includes numeric crypto_id, symbol, name, nullable price, issuer_id/name, market_cap and volume_24h. `status` includes response timestamp, error_code (observed string), credit_count and elapsed. Zod accepts numeric or numeric-string status codes and rejects malformed identities/nonfinite values. Missing token arrays normalize to empty, not invented tokens. Normalization strips extra fields and rejects ambiguous duplicate identities.

## Public application routes

- `/api/quotes?ids=2,86`: zero to six allowlisted IDs; always shares a fixed six-asset upstream batch, then filters locally. Unknown IDs/parameters and duplicated query keys are rejected.
- `/api/assets?q=NVIDIA`: bounded 80-character search over a cached, fixed six-underlying map. No unrestricted user-controlled CMC parameters.
- `/api/health`: application/configuration presence only; it does not make a CMC request or assert connectivity.

Search in the UI filters the already loaded catalog, including issuer names, without network requests. Simulations, position edits and amount changes never call CMC. The initial eight reviewed wrappers covered five underlying assets; the upgraded catalog covers ten wrappers across six assets. Additional returned wrappers can be inspected as unreviewed and remain unresolved.

## Credits and resilience

Quote TTL: 300 seconds minimum and 900 seconds maximum; metadata TTL: 86,400 seconds by default. Configurable environment values are bounded. Identical in-flight requests are deduplicated. A warm process permits at most 16 upstream operations per hour. Errors activate a 60-second cooldown. Successful cached data retains its original timestamps; a failed refresh returns HTTP 503 instead of stale or demo data. Both the frontend and analyst route require real catalog provenance with response/retrieval times no older than fifteen minutes. The interface refreshes every five minutes and offers an explicit retry after failure.

Timeout is 8 seconds per attempt; at most three attempts with exponential backoff and jitter for network/transient server failures or per-minute limits. HTTP 400/401/403, malformed responses, credential errors, daily/monthly-credit exhaustion and plan restrictions are not retried. Raw upstream messages are not returned to users.

The in-memory cache and budget are process-local. Multiple cold serverless instances can each use their budget. Before high-traffic public use, configure platform rate limiting and an upstream account credit alert; see deployment instructions. This MVP does not claim distributed quota enforcement.

## Reproduce

Set your own server credential; run `npm run cmc:smoke`, inspect the recorded changes, then intentionally regenerate hashes with `npm run verify:evidence -- --update-integrity`. Ordinary `npm run verify:evidence` checks against the saved hashes. Smoke consumes one quote credit plus any provider-account-specific charges. Unit/integration tests use recorded fixtures; normal UI tests mock the browser response. `npm run test:e2e:live` verifies the real local server and may make a cached/fresh API request. No live account data is required for deterministic tests. Product attribution links to CoinMarketCap per its [API commercial terms](https://coinmarketcap.com/legal/pro-api-terms-commercial/).
