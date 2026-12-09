'use client';
import Link from 'next/link';
import { RefreshCw, ArrowUpRight } from 'lucide-react';
import { DocumentNav } from './document-nav';
import { AppShell, MarketNotice } from './app-shell';
import { useMarketCatalog } from './market-provider';
import { Button } from './ui/button';
import { dateTime } from '@/lib/formatting';
import { marketFreshness } from '@/lib/cmc/freshness';
const sampleCode = `const params = new URLSearchParams({ rwa_id: verifiedIds.join(','), convert: 'USD', skip_invalid: 'true' });
const response = await fetch('https://pro-api.coinmarketcap.com/v5/real-world-assets/quotes/latest?' + params, {
  headers: { 'X-CMC_PRO_API_KEY': process.env.CMC_API_KEY },
  signal: AbortSignal.timeout(8000), cache: 'no-store'
});
// Server only. Validate data.rwa_assets before returning allowed fields.`;
export function DataDocumentation() {
  const m = useMarketCatalog();
  const p = m.catalog.provenance;
  const freshness = marketFreshness(m.catalog, m.clock);
  const delayed = freshness.delayed || !!m.error || !!m.catalog.message?.includes('refresh failed');
  return (
    <AppShell>
      <main id="main-content" className="documentation-shell">
        <header className="page-heading">
          <div>
            <h1>Data &amp; API</h1>
            <p>How CoinMarketCap data powers Exposure Guard.</p>
          </div>
          <Button variant="outline" onClick={m.refresh} disabled={m.loading}>
            <RefreshCw size={15} aria-hidden="true" />
            Refresh data
          </Button>
        </header>
        <MarketNotice />
        <div className="documentation-grid">
          <DocumentNav
            sections={[
              { id: 'provider', label: 'Data provider' },
              { id: 'endpoints', label: 'Implemented endpoints' },
              { id: 'mapping', label: 'Relationship mapping' },
              { id: 'evidence', label: 'Actual API evidence' },
              { id: 'feedback', label: 'API feedback' },
              { id: 'references', label: 'References' },
            ]}
          />
          <article className="document-content">
            <section id="provider">
              <h2>CoinMarketCap RWA API</h2>
              <p>
                CMC supplies canonical asset and token identities, issuer relationships, asset
                classes and available individual token quotes. Your holdings supply the quantities;
                the Exposure Engine values and groups them. The application does not independently
                verify ownership, reserves or issuer solvency.
              </p>
              <dl className="data-metrics">
                <div>
                  <dt>Data status</dt>
                  <dd>
                    {m.marketReady
                      ? delayed
                        ? 'Update delayed'
                        : `Available · ${freshness.label}`
                      : 'Unavailable / expired'}
                  </dd>
                </div>
                <div>
                  <dt>Last successful retrieval</dt>
                  <dd>{dateTime(m.catalog.retrievedAt)}</dd>
                </div>
                <div>
                  <dt>CMC response timestamp</dt>
                  <dd>{dateTime(m.catalog.responseTimestamp)}</dd>
                </div>
                <div>
                  <dt>Current catalog</dt>
                  <dd>
                    {m.catalog.assets.length} reference assets · {m.catalog.tokens.length} named
                    tokens
                  </dd>
                </div>
              </dl>
              <p>
                Market quotes are checked every minute while the app is open. CMC publishes this
                endpoint on a 60-second cadence; prices can remain unchanged between responses.
                Reference mappings refresh daily. A failed update retains the last successful
                response with its original timestamp and a delay warning. Catalogs expire after
                fifteen minutes. Quantity valuation also requires an individual token quote no older
                than fifteen minutes.
              </p>
            </section>
            <section id="endpoints">
              <h2>Implemented CMC endpoints</h2>
              <div
                className="table-scroll"
                tabIndex={0}
                role="region"
                aria-label="Implemented CMC endpoint inventory"
              >
                <table>
                  <thead>
                    <tr>
                      <th>Method and path</th>
                      <th>Purpose and consumed fields</th>
                      <th>Availability</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <code>GET /v5/real-world-assets/map</code>
                      </td>
                      <td>
                        Resolve and discover assets:{' '}
                        <code>rwa_id, name, symbol, asset_type, has_tokens</code>. Ranked page, ETF
                        page and a short symbol query.
                      </td>
                      <td>Documented on Basic and above. No call credits.</td>
                    </tr>
                    <tr>
                      <td>
                        <code>GET /v5/real-world-assets/quotes/latest</code>
                      </td>
                      <td>
                        Token relationships and individual market data:{' '}
                        <code>
                          data.rwa_assets, tokens.crypto_id, issuer_id, issuer_name, price,
                          market_cap, volume_24h
                        </code>
                        .
                      </td>
                      <td>
                        Documented on Basic and above. One credit per 250 returned assets for USD.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p>
                Source locations: <code>src/lib/cmc/client.ts</code>, <code>service.ts</code>,{' '}
                <code>schemas.ts</code> and <code>normalizers.ts</code>. These are the only CMC
                endpoints required by the product. The supplied credential has successfully accessed
                both; its post-hackathon account entitlement is controlled by CMC.
              </p>
              <p>
                Timeouts, response validation, deduplicated requests, bounded retries and a
                per-process request budget protect the integration. Searching and simulations use
                the already retrieved catalog; neither makes an upstream call on each interaction.
              </p>
            </section>
            <section id="mapping">
              <h2>From token to exposure</h2>
              <ol className="mapping-flow">
                <li>
                  <strong>crypto_id</strong>
                  <span>The individual token and its own price.</span>
                </li>
                <li>
                  <strong>rwa_id</strong>
                  <span>The reference asset, shared across tokens that track it.</span>
                </li>
                <li>
                  <strong>issuer_id</strong>
                  <span>The CMC issuer identity; missing values stay Unknown.</span>
                </li>
                <li>
                  <strong>asset_type</strong>
                  <span>The reference asset class, such as stock or commodity.</span>
                </li>
              </ol>
              <p>
                Identifiers are separate keys. Ticker text never establishes identity, and identical
                token symbols are not merged automatically. Reviewed proportional reference
                sensitivity uses quantity × token price; unreviewed payoffs remain unresolved. ETF
                reference exposure groups by the fund itself.{' '}
                <Link href="/methodology">Read the calculation methodology</Link>.
              </p>
            </section>
            <section id="evidence">
              <h2>Actual API request evidence</h2>
              <p>
                This read-only view shows selected fields from the latest successfully retrieved CMC
                response. It is an in-product excerpt, not a downloadable standalone market dataset
                or an unrestricted API proxy.
              </p>
              {p ? (
                <>
                  <dl className="data-metrics">
                    <div>
                      <dt>Endpoint</dt>
                      <dd>
                        <code>{m.catalog.endpoint}</code>
                      </dd>
                    </div>
                    <div>
                      <dt>Upstream HTTP status</dt>
                      <dd>{p.httpStatus}</dd>
                    </div>
                    <div>
                      <dt>CMC error_code</dt>
                      <dd>{p.errorCode}</dd>
                    </div>
                    <div>
                      <dt>Response source</dt>
                      <dd>
                        Authenticated CMC response
                        {!m.marketReady ? ' · Expired' : delayed ? ' · Update delayed' : ''}
                      </dd>
                    </div>
                    <div>
                      <dt>Response timestamp</dt>
                      <dd>{m.catalog.responseTimestamp}</dd>
                    </div>
                  </dl>
                  <details>
                    <summary>Sanitized request parameters</summary>
                    <pre>{JSON.stringify(p.params, null, 2)}</pre>
                  </details>
                  <details open>
                    <summary>Relevant response fields</summary>
                    <p className="secondary-copy">
                      At most three reference assets and two tokens per asset are shown. Omitted
                      fields and records are not reproduced.
                    </p>
                    <pre
                      data-testid="actual-cmc-evidence"
                      tabIndex={0}
                      aria-label="Actual CMC response excerpt"
                    >
                      {JSON.stringify(p.excerpt, null, 2)}
                    </pre>
                  </details>
                </>
              ) : (
                <p className="empty-result">
                  No authenticated response evidence is available in this session. Retry market
                  data; no documentation example is substituted.
                </p>
              )}
              <details>
                <summary>Sanitized server-side request code</summary>
                <pre>{sampleCode}</pre>
              </details>
              <p>
                Credentials stay in server environment variables and never appear in this viewer.{' '}
                <a
                  href="https://coinmarketcap.com/legal/pro-api-terms-commercial/"
                  target="_blank"
                  rel="noreferrer"
                >
                  CMC API terms
                </a>{' '}
                govern use and redistribution. Excerpts are limited to the relationships used by
                this product.
              </p>
            </section>
            <section id="feedback">
              <h2>What the API made possible</h2>
              <p>
                Canonical reference identifiers reveal when different tokens track the same asset.
                Issuer IDs provide a separate concentration dimension, while individual token quotes
                let saved quantities update in value without changing those quantities.
              </p>
              <h3>Limitations encountered</h3>
              <ul>
                <li>
                  Some token prices, names, symbols and issuer fields are absent. Missing names or
                  symbols are excluded; missing prices stay unavailable.
                </li>
                <li>
                  The quotes response contains both aggregate asset data and individual tokens. Only
                  token-level prices are used for holdings.
                </li>
                <li>
                  Some tokens have duplicate symbols, wrapped payoffs or derivatives. Canonical IDs
                  and reviewed support rules avoid treating these as equivalent.
                </li>
                <li>
                  Ranked discovery alone omitted Circle. A bounded symbol lookup was needed to
                  include it.
                </li>
                <li>
                  The overview and detailed reference list different endpoint counts. The
                  integration follows the exact implemented endpoint paths.
                </li>
              </ul>
              {m.catalog.message && (
                <p className="source-note">Current response note: {m.catalog.message}</p>
              )}
            </section>
            <section id="references">
              <h2>Official references</h2>
              <ul className="reference-links">
                {[
                  [
                    'https://coinmarketcap.com/api/documentation/pro-api-reference/real-world-assets',
                    'RWA endpoint reference',
                  ],
                  ['https://coinmarketcap.com/api/real-world-assets-api/', 'RWA API overview'],
                  ['https://coinmarketcap.com/api/documentation/v1', 'API documentation'],
                  ['https://coinmarketcap.com/api/pricing', 'API pricing and tiers'],
                  ['https://coinmarketcap.com/api/documentation/faq/', 'API FAQ'],
                ].map(([href, label]) => (
                  <li key={href}>
                    <a href={href} target="_blank" rel="noreferrer">
                      {label}
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </article>
        </div>
      </main>
    </AppShell>
  );
}
