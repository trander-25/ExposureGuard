# CoinMarketCap integration

## Implemented endpoints

| Method | Exact path | Purpose | Availability |
|---|---|---|---|
| GET | `/v5/real-world-assets/map` | Ranked assets, ETFs, canonical IDs and a bounded symbol lookup including CRCL | Documented Basic and above; zero map credits |
| GET | `/v5/real-world-assets/quotes/latest` | Token/asset/issuer relationships and individual token market data | Documented Basic and above; one USD credit per 250 returned assets |

No historical, issuer-list/detail, assets/list or premium market-pair endpoint is required by the product.

Official references: [RWA reference](https://coinmarketcap.com/api/documentation/pro-api-reference/real-world-assets), [overview](https://coinmarketcap.com/api/real-world-assets-api/), [API docs](https://coinmarketcap.com/api/documentation/v1), [pricing](https://coinmarketcap.com/api/pricing), [FAQ](https://coinmarketcap.com/api/documentation/faq/).

## Actual mapping and discovery

A ranked map page of 250 assets is combined with an ETF page and selected symbols. Circle was found by CRCL at actual rwa_id 115 after ranked discovery omitted it. Up to 250 tokenized reference IDs share one quote batch with convert=USD and skip_invalid=true. Search and simulations use the retrieved catalog locally.

Consumed quote fields: data.rwa_assets[].rwa_id, asset_type, last_updated, tokens[].crypto_id, name, symbol, issuer_id, issuer_name, price, market_cap and volume_24h. Individual token prices are separate from aggregate tokenized/reference prices. The consumed response lacks a separate token-level quote timestamp; the parent asset’s last_updated is retained as source time.

Actual responses include PAX Gold 4705 and Tether Gold 5176 sharing gold rwa_id 1; NVIDIA xStock 36992 and Ondo 38093 sharing rwa_id 2; and Circle xStock 37005 under rwa_id 115. Circle bStocks 40213 and NVIDIA bStocks 40215 were found and reviewed for proportional reference sensitivity, using [official bStocks documentation](https://docs.bstocker.finance/docs/introduction). They power the preferred starter/proposal when quotes are available. CMC’s Tether issuer metadata is preserved rather than replaced with an inferred legal entity.

Normalization retains null numerical fields, excludes incomplete labels, rejects conflicting IDs and makes unknown issuer/class metadata explicit. Reviewed xStocks/Ondo families and pinned gold identities use approximate proportional reference sensitivity. Sources: [xStocks FAQ](https://docs.xstocks.fi/docs/frequently-asked-questions), [Ondo Stocks](https://ondo.finance/ondo-stocks), [official Tether Gold description](https://support.wallet.tether.io/hc/en-us/articles/26232335411996-XAU). This is not independent verification of ownership or reserves.

## Security and reliability

Source: src/lib/cmc/client.ts, service.ts, schemas.ts, normalizers.ts and cache.ts. Only the official CMC host and two paths are accepted. Credentials stay in ignored server environment files. Eight-second timeouts, up to three transient attempts, status validation, a cooldown and a 64-operation/hour process budget bound requests.

Maps cache for 24 hours and quotes for 60 seconds, matching the published RWA quote cadence. Concurrent loaders deduplicate work. A failed refresh may retain a successful response only while it passes the fifteen-minute catalog rule, with original timestamps and a delay warning. Header labels describe response age rather than transport cache state. Missing credentials and expired data fail closed; fixtures never become current data.

## Judge verification

1. Open the deployed `/data` route and inspect the response timestamp, HTTP/error status, request code and relevant response fields. The response age is visible; no live-stream claim is made.
2. For an independent call, configure your own private CMC key from `.env.example` and run `node scripts/capture-cmc-evidence.mjs`. It calls map for GOLD/NVDA/CRCL, then quotes for the returned IDs in USD. Map consumes zero credits; the bounded quote call normally consumes one.
3. Inspect `evidence/submission-api.json`: actual request parameters, HTTP status, local duration, upstream status/timestamp/credits and selected actual fields. No headers or account data are saved. Source references point to the product transport, batching and normalization files.
4. Run `npm run verify:evidence` to validate the archived baseline response schemas, token relationships and canonical LF-normalized evidence hashes. These are sanitized-file hashes, not original HTTP-response hashes. CRLF/LF normalization does not change JSON values.
5. Run `npm run test:e2e:live` against the local app for actual model/snapshot checks. `tests/e2e/market-freshness.spec.ts` contains a live minute-refresh case that checks newer CMC timestamps and unchanged saved quantities.

The configured key's map/quote permissions have succeeded in actual requests. Endpoint documentation includes Basic; an actual downgrade and post-deadline account status remain unverified. The [published Basic allowance](https://coinmarketcap.com/api/pricing/) is 15,000 monthly credits. At one successful one-credit batch per minute, that is about 250 active hours before retries/other usage. Quotas still apply; no paid plan or overage purchase is enabled by the implementation.

## Evidence, licensing and entitlement

The /data viewer shows actual upstream HTTP status, CMC error code, timestamps, sanitized parameters and an excerpt of at most three assets/two tokens each. It is read-only and not an arbitrary proxy. evidence/release-cmc-evidence.json records an independent authenticated check with selected relevant fields, not complete raw response bytes.

[CMC commercial API terms](https://coinmarketcap.com/legal/pro-api-terms-commercial/) and current account terms govern publication. Public excerpts should stay limited to relevant product evidence. Archived research responses need redistribution review before publishing a repository.

Both implemented paths have succeeded with the supplied credential. Basic compatibility follows the official endpoint reference; an actual account downgrade after temporary hackathon access has not been performed.
