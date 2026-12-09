import { ExternalLink, FileCheck2 } from 'lucide-react';
import type { Catalog, ExposureReport } from '@/lib/exposure/types';
import { spySnapshot } from '@/lib/etf/registry';
import { dateTime, money, percent } from '@/lib/formatting';
export function EvidencePanel({ catalog, report }: { catalog: Catalog; report: ExposureReport }) {
  return (
    <section id="evidence" className="evidence-section">
      <details className="panel evidence-panel">
        <summary>
          <span>
            <FileCheck2 size={22} />
            <span>
              <strong>Evidence & methodology</strong>
              <small>Follow the identifiers, sources and assumptions behind the numbers.</small>
            </span>
          </span>
          <span className="badge neutral">
            {catalog.state === 'live' || catalog.state === 'cached'
              ? 'CMC source'
              : 'CMC unavailable'}
          </span>
        </summary>
        <div className="evidence-content">
          <div className="evidence-grid">
            <div>
              <h3>CoinMarketCap relationships</h3>
              <dl>
                <dt>Data state</dt>
                <dd>{catalog.state}</dd>
                <dt>Endpoint</dt>
                <dd>
                  <code>{catalog.endpoint}</code>
                </dd>
                <dt>Retrieved</dt>
                <dd>{dateTime(catalog.retrievedAt)}</dd>
                <dt>CMC response time</dt>
                <dd>{dateTime(catalog.responseTimestamp)}</dd>
                <dt>Credits for response</dt>
                <dd>{catalog.creditCount ?? 'Unavailable'}</dd>
              </dl>
              <p className="field-help">
                Discovery uses /v5/real-world-assets/map in the smoke test and asset search route.
                Quotes provide token → underlying → issuer relationships. Cached responses keep
                their original times.
              </p>
            </div>
            <div>
              <h3>SPY look-through snapshot</h3>
              <dl>
                <dt>Fund</dt>
                <dd>{spySnapshot.fund}</dd>
                <dt>Fund ISIN</dt>
                <dd>{spySnapshot.isin}</dd>
                <dt>As of</dt>
                <dd>{spySnapshot.asOfDate}</dd>
                <dt>Disclosed holdings</dt>
                <dd>{percent(spySnapshot.disclosedWeight * 100)} · partial top 10</dd>
                <dt>Undisclosed residual</dt>
                <dd>{percent(spySnapshot.unresolvedWeight * 100)}</dd>
              </dl>
              <a href={spySnapshot.sourceUrl} target="_blank" rel="noreferrer">
                State Street fund source <ExternalLink size={13} />
              </a>
              <p className="field-help">
                Alphabet Class C and Berkshire Class B are identified in the fund but have no
                verified CMC mapping here; their amounts also remain unresolved.
              </p>
            </div>
          </div>
          <div
            className="table-scroll"
            tabIndex={0}
            role="region"
            aria-label="Reviewed token identifiers, scroll horizontally for all fields"
          >
            <table>
              <caption>Reviewed instruments. CMC IDs are the grouping keys.</caption>
              <thead>
                <tr>
                  <th>Token</th>
                  <th>crypto_id</th>
                  <th>rwa_id</th>
                  <th>issuer_id</th>
                  <th>Source update (UTC)</th>
                </tr>
              </thead>
              <tbody>
                {catalog.tokens
                  .filter((t) => t.exposureSupportStatus !== 'unsupported')
                  .map((t) => (
                    <tr key={t.cryptoId}>
                      <td>
                        {t.symbol}
                        <small>{t.issuerName}</small>
                      </td>
                      <td>{t.cryptoId}</td>
                      <td>{t.rwaId}</td>
                      <td>
                        <code>{t.issuerId || 'Unknown'}</code>
                      </td>
                      <td>{dateTime(t.sourceTimestamp)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <div className="methodology-copy">
            <h3>How the estimate works</h3>
            <p>
              Direct exposure is the entered USD value of a supported token position. Indirect
              exposure is ETF position value × disclosed constituent weight. Combined exposure is
              direct + indirect. Issuer allocation uses the full token position value and is a
              separate dimension.
            </p>
            <p>
              Changes in weight are percentage points: after exposure ÷ after portfolio value −
              before exposure ÷ before portfolio value, multiplied by 100. Replacements reduce the
              source and add the same USD amount to the destination; fees, taxes and slippage are
              excluded.
            </p>
            <p>
              Resolved coverage is {percent(report.dataCoveragePercent)} of this portfolio.{' '}
              {money(report.unresolvedExposureUsd)} remains unresolved. Coverage measures data and
              model support, not investment quality. Unsupported instruments, unknown ETF
              compositions and missing mappings retain their full unresolved value.
            </p>
            <p>
              USD values avoid assumptions about token units. Supported products use an approximate
              linear, unleveraged reference sensitivity model. CMC relationships do not prove
              ownership rights, redemption terms, backing, or identical returns. Snapshot weights
              can change. Issuer concentration does not measure default probability.
            </p>
            <div className="source-links">
              <a
                href="https://coinmarketcap.com/api/documentation/pro-api-reference/real-world-assets/"
                target="_blank"
                rel="noreferrer"
              >
                CMC API reference <ExternalLink size={13} />
              </a>
              <a href="https://ondo.finance/ondo-stocks" target="_blank" rel="noreferrer">
                Ondo product source <ExternalLink size={13} />
              </a>
              <a href="/methodology">
                Read full methodology <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </div>
      </details>
    </section>
  );
}
