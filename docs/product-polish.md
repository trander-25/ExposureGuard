> Historical build record. Current product behavior and verification are documented in [RELEASE-REPORT.md](RELEASE-REPORT.md), [METHODOLOGY.md](METHODOLOGY.md) and [HACKATHON-SUBMISSION.md](HACKATHON-SUBMISSION.md). Earlier screenshots, figures, controls and video paths below are retained as history.

# Product clarity, real data and responsive polish

The current interface compares a proposed investment in tokenized stocks, funds or gold with an entered portfolio. It identifies repeated reference assets and changes in token issuer exposure. Selecting **Analyze impact** calculates the comparison and automatically requests DeepSeek insights. Editing inputs updates the deterministic preview, removes old insights and aborts the old browser request. No AI checkbox or additional research settings remain in the product flow.

## First-use assessment

The previous opening, “Plan your next investment,” described a broad investing tool without explaining its distinctive purpose. A newcomer could also mistake the starter amounts for verified holdings, and interpret “more tokens” as “more diversification.” This was an editorial assessment of the rendered interface, not a user study.

The revised opening says “See what your next token adds,” names the supported instrument categories, and explains that different tokens can track the same asset. Starter and ETF examples explicitly say their amounts are examples. The initial answer panel describes comparing the proposed purchase with existing holdings, including assets and token providers. One Analyze impact action produces calculations and insights together. Detailed sources and definitions remain secondary.

Actual first-time comprehension still needs observation with people unfamiliar with the product. Browser checks establish readable, functional presentation; they do not prove comprehension or demand.

## Actual data and boundaries

Discovery uses the actual CMC RWA map: ranked assets, ETF discovery and commonly requested ETF symbols. Up to 250 RWA identifiers share one server-side bulk quote request. The latest saved verification records 231 assets, 744 named tokens and 208 supported exposure models; exact counts change with CMC responses. The default search includes over 200 supported exposure models, with other CMC tokens available under More instruments and explicitly marked as unreviewed.

Each labeled token’s ID, name, symbol, RWA ID and issuer ID was compared with an independent current CMC request. Missing prices remain null, and incomplete names/tickers are excluded. A token-specific market quote values quantity inputs. Entered USD amounts remain hypothetical inputs. There is no wallet import or verification of personal balances.

Support retains the original pinned identities and adds proportional reference sensitivity for reviewed xStocks and Ondo stock families, using the actual issuer and asset type. Wrapped, leveraged, inverse, perpetual and unknown products stay unreviewed. These are exposure estimates, not claims about legal ownership or guaranteed backing. Issuer-family references: [xStocks FAQ](https://docs.xstocks.fi/docs/frequently-asked-questions), [Ondo Stocks](https://ondo.finance/ondo-stocks).

CMC documentation: [RWA API](https://coinmarketcap.com/api/documentation/pro-api-reference/real-world-assets/). A process caches maps for 24 hours and quotes for five minutes; clients share the server cache. Quotes are not real-time streaming prices. Stale/unavailable quotes cannot value quantities. No archived evidence or test fixture is imported into the live catalog.

The SPY look-through remains the explicitly dated, partial 2026-12-07 snapshot from [State Street](https://www.ssga.com/us/en/individual/etfs/state-street-spdr-sp-500-etf-trust-spy). It is not represented as today’s complete holdings. Other ETFs without a sourced composition remain unresolved; the app never invents their constituents. The current issuer webpage has newer holdings, so a separately sourced refresh is still needed to advance this dated snapshot.

## Layout and interaction

Search popovers follow their trigger width and dialog collision boundaries. Search inputs remain inside their focus container. Matching is local, with 40 options per page; typing never makes additional CMC requests. Long genuine asset names wrap. Portfolio lists show all entered positions inside bounded native scroll regions, including keyboard scrolling to the last holding. Management lists scroll independently, while Add holding opens directly to its form. Amounts of one million dollars and above use compact notation with the exact value available on focus/hover. The allocation strip preserves actual proportions even for many tiny positions.

## Verification

Run the production server on port 3001, then `npm run verify:polish`. It uses actual CMC and DeepSeek services, independently checks every catalog identity, validates the generated report and its citations, inspects six viewport widths from 320 to 1440 pixels, checks 1280×720 controls, performs selected axe checks, and exercises nested mobile search, genuine long asset labels, source sheets, reflow and 80 real token identities with hypothetical amounts. The large-portfolio model context is checked against its bounded limit. A separate actual DeepSeek request with 100 genuine token identities also generated a validated report: [100-position evidence](../evidence/polish-100-holdings-insights.json). A new ETF without composition was verified to retain its full unresolved amount and receive no unrelated SPY citation. No fake quotes or canned AI responses are used.

Results: [verification JSON](../evidence/polish-verification.json), [real DeepSeek response](../evidence/polish-real-insights.json), screenshots under `docs/screenshots/polish/`. Fourteen existing desktop/mobile E2E checks passed with actual CMC data and automatic insights. Production build, TypeScript, ESLint and formatting checks are also run. These checks do not certify all devices, all accessibility requirements or future upstream availability.

These checks used a local production build. The submitted application is publicly deployed; see [the submission record](HACKATHON-SUBMISSION.md). Credentials remain server-only in ignored environment files. Caches and rate limits are process-local.
