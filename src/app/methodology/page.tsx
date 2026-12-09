import type { Metadata } from 'next';
import Link from 'next/link';
import { DocumentNav } from '@/components/document-nav';
import { AppShell } from '@/components/app-shell';
export const metadata: Metadata = { title: 'Methodology — Exposure Guard' };
export default function Methodology() {
  return (
    <AppShell>
      <main id="main-content" className="documentation-shell">
        <header className="page-heading">
          <div>
            <h1>Calculation methodology</h1>
            <p>What the numbers measure, and what they leave unknown.</p>
          </div>
        </header>
        <div className="documentation-grid">
          <DocumentNav
            sections={[
              { id: 'dimensions', label: 'Exposure dimensions' },
              { id: 'valuation', label: 'Position valuation' },
              { id: 'simulation', label: 'Investment simulation' },
              { id: 'concentration', label: 'Concentration' },
              { id: 'coverage', label: 'Data coverage' },
              { id: 'initial', label: 'Initial portfolio' },
              { id: 'limitations', label: 'Limitations' },
            ]}
          />
          <article className="document-content">
            <section id="dimensions">
              <h2>What Exposure Guard measures</h2>
              <p>
                A portfolio can contain different tokens that track the same asset. Exposure Guard
                groups the value of those positions to show the concentration behind the token
                count.
              </p>
              <ul>
                <li>
                  <strong>Underlying asset:</strong> the canonical CMC <code>rwa_id</code>. PAX Gold
                  and Tether Gold share the gold reference asset.
                </li>
                <li>
                  <strong>Issuer:</strong> the token’s CMC <code>issuer_id</code>. The same issuer
                  may appear across different underlying assets. CMC issuer names are metadata, not
                  an independent legal-entity assessment.
                </li>
                <li>
                  <strong>Asset class:</strong> the reference <code>asset_type</code>, such as
                  equities, commodities or ETFs. A fund remains in the ETF class; its holdings are
                  not silently treated as equities.
                </li>
              </ul>
              <p>
                These are separate views of the same capital. Their amounts must not be added
                together. The primary dashboard groups ETFs by their reference fund, without
                constituent look-through. An ETF’s relationship to stocks you hold directly may
                therefore remain undiscovered.
              </p>
            </section>
            <section id="valuation">
              <h2>How position values are calculated</h2>
              <div className="formula">
                Position value = token quantity × individual token USD price
              </div>
              <p>
                The price belongs to the selected <code>crypto_id</code>. An aggregate underlying or
                tokenized market price is never substituted. Initial quantities and new USD-valued
                additions are calculated using the available individual quote and then saved.
                Refreshing a price changes the position value, not the saved quantity. Use displayed
                tradable units matching the quote; raw on-chain balances can require scaling that
                this application does not normalize.
              </p>
              <p>
                Existing portfolios that contain manually entered USD values remain supported and
                are labeled as entered values. The application does not silently replace saved data.
              </p>
              <div className="formula">
                Portfolio value = sum of valued positions
                <br />
                Group exposure (%) = group position value ÷ known portfolio value × 100
              </div>
              <p>
                Both the token’s update timestamp and catalog retrieval must be within fifteen
                minutes, with limited allowance for clock skew. A missing, nonpositive or stale
                price leaves a quantity holding unvalued. Known totals exclude it and the interface
                reports this explicitly.
              </p>
            </section>
            <section id="simulation">
              <h2>Adding a proposed investment</h2>
              <p>
                Simulation adds new capital to the portfolio. It assumes no sale of existing
                holdings, no trade execution, and no fees, taxes or slippage. Actual saved holdings
                stay unchanged.
              </p>
              <div className="formula">
                Projected total = current value + investment amount
                <br />
                Projected group value = current group value + investment amount, if the token
                belongs to that group
                <br />
                Projected weight = projected group value ÷ projected total
                <br />
                Change (pp) = projected percentage − current percentage
              </div>
              <h3>Worked example</h3>
              <p>
                Consider hypothetical allocations of $4,000 PAX Gold, $3,000 Tether Gold, $2,000
                NVIDIA and $1,000 in another equity. The two gold tokens share one underlying asset.
              </p>
              <div
                className="table-scroll"
                role="region"
                tabIndex={0}
                aria-label="Worked investment example"
              >
                <table>
                  <thead>
                    <tr>
                      <th>Measure</th>
                      <th>Before</th>
                      <th>Add $5,000 NVIDIA</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Portfolio value</td>
                      <td>$10,000</td>
                      <td>$15,000</td>
                    </tr>
                    <tr>
                      <td>Gold</td>
                      <td>70.00%</td>
                      <td>46.67%</td>
                    </tr>
                    <tr>
                      <td>NVIDIA</td>
                      <td>20.00%</td>
                      <td>46.67% (+26.67 pp)</td>
                    </tr>
                    <tr>
                      <td>Other equity</td>
                      <td>10.00%</td>
                      <td>6.67%</td>
                    </tr>
                    <tr>
                      <td>Equities</td>
                      <td>30.00%</td>
                      <td>53.33%</td>
                    </tr>
                    <tr>
                      <td>Largest underlying allocation</td>
                      <td>70.00%</td>
                      <td>46.67%</td>
                    </tr>
                    <tr>
                      <td>Underlying HHI</td>
                      <td>0.5400</td>
                      <td>0.4400</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p>
                NVIDIA exposure increases, while the largest underlying concentration decreases.
                Overlap is not automatically harmful. Adding $5,000 to gold instead would raise gold
                exposure to 80.00%. A zero investment leaves the weights unchanged.
              </p>
              <p>
                Internally, values keep full numerical precision. Rounding is applied for display
                only. A percentage-point change is not a relative percentage return.
              </p>
            </section>
            <section id="concentration">
              <h2>Largest exposure and HHI</h2>
              <p>
                Largest underlying exposure is the highest identified asset allocation in the
                current portfolio. The Herfindahl–Hirschman Index (HHI) describes how values are
                distributed within one dimension.
              </p>
              <div className="formula">
                HHI = sum of squared group weights, using weights from 0 to 1
              </div>
              <p>
                We calculate underlying, issuer and asset-class HHI separately. Unknown or
                unreviewed groups are excluded from known HHI without redistributing their weights.
                Coverage must accompany a partial HHI. A lower known HHI does not prove that overall
                financial risk has fallen.
              </p>
            </section>
            <section id="coverage">
              <h2>Unknown data remains visible</h2>
              <p>
                Unknown issuers and unclassified assets retain their position value in a labeled
                group. Unreviewed payoffs, including unsupported derivatives, remain unresolved in
                the underlying view. A shared ticker never proves shared identity, and duplicate or
                conflicting canonical IDs are rejected.
              </p>
              <p>
                Reviewed xStocks and Ondo stock families, the pinned NVIDIA/Circle bStocks and gold
                identities, and supported tokenized ETFs use an approximate proportional
                reference-sensitivity model. This does not establish identical units, redemption
                rights or legal backing. Funds are counted as reference assets rather than expanded
                into a fabricated constituent portfolio.
              </p>
              <p>
                Chain-specific contracts, bridges, custody and platform relationships are
                unavailable in the consumed response. They are not inferred. The application cannot
                identify all hidden relationships or complete look-through exposure.
              </p>
              <p>
                Recent CMC responses are reused from a server cache. A failed refresh can retain a
                still-valid, genuinely retrieved snapshot with its timestamp. Expired data is never
                marked live or used as a current quote.{' '}
                <Link href="/data">Inspect data sources and actual API evidence</Link>.
              </p>
            </section>
            <section id="initial">
              <h2>Initial portfolio and local storage</h2>
              <p>
                On a first visit, real CMC identities and available quotes initialize approximate
                allocations of $4,000 PAX Gold, $3,000 Tether Gold, $2,000 NVIDIA and $1,000 in
                another tokenized equity. Circle bStocks is preferred where a supported quote is
                available; another verified equity is used otherwise. NVIDIA bStocks, or a supported
                alternative, is preselected for the $5,000 simulation.
              </p>
              <p>
                These amounts are preconfigured hypothetical holdings, not imported or verified
                personal investments. The quantities are derived once and saved in this browser.
                Existing saved portfolios, including deliberately empty portfolios, are preserved.
                Reset is an explicit user action. No wallet or account is connected.
              </p>
            </section>
            <section id="limitations">
              <h2>What this analysis cannot verify</h2>
              <ul>
                <li>Legal ownership of underlying assets or proof of reserves.</li>
                <li>Issuer solvency, custodian safety or redemption guarantees.</li>
                <li>Complete fund holdings, chain-specific risks or cross-asset correlations.</li>
                <li>
                  Market liquidity, execution prices, regulatory compliance or investment
                  suitability.
                </li>
                <li>Future prices, returns, default probability or expected loss.</li>
              </ul>
              <p>
                Exposure insight is generated deterministically from the comparison. Selecting
                Simulate investment also requests additional DeepSeek interpretation using verified
                calculation outputs. The deterministic result remains usable if AI is unavailable;
                no canned AI report is substituted.
              </p>
              <p>
                For educational and informational use. Concentration analysis does not establish
                that an investment is safe, profitable, recommended or suitable.
              </p>
            </section>
          </article>
        </div>
      </main>
    </AppShell>
  );
}
