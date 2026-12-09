'use client';
import { ArrowDownToLine, ArrowRight, ArrowUpRight, GitBranch, Info } from 'lucide-react';
import type { AllocationChange, Catalog, SimulationResult } from '@/lib/exposure/types';
import { money, percent, pp } from '@/lib/formatting';
export function Comparison({ result, catalog }: { result: SimulationResult; catalog: Catalog }) {
  const known = result.underlyingChanges.filter((r) => !r.unresolved);
  const main = known[0];
  function exportReport() {
    const report = {
      generatedAt: new Date().toISOString(),
      type: 'Hypothetical exposure estimate',
      ...result,
      sources: {
        cmcEndpoint: catalog.endpoint,
        dataState: catalog.state,
        retrievedAt: catalog.retrievedAt,
        responseTimestamp: catalog.responseTimestamp,
        tokens: catalog.tokens.filter((t) =>
          result.positions.some((p) => p.cryptoId === t.cryptoId),
        ),
        etfSource:
          'https://www.ssga.com/us/en/individual/etfs/state-street-spdr-sp-500-etf-trust-spy',
        etfAsOf: '2026-12-07',
      },
      assumptions: [
        'Entered USD position values',
        'Linear unleveraged reference sensitivity',
        'No fees, tax, slippage or currency changes',
        'Partial SPY fund snapshot as of 2026-12-07; unresolved residual retained',
      ],
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'exposure-guard-impact.json';
    link.click();
    URL.revokeObjectURL(url);
  }
  return (
    <section id="impact" className="impact-section" aria-labelledby="impact-title">
      <div className="section-heading">
        <div>
          <h2 id="impact-title">What changes?</h2>
          <p>The same portfolio, seen through your proposed trade.</p>
        </div>
        <button className="button quiet" onClick={exportReport}>
          <ArrowDownToLine size={16} /> Export report
        </button>
      </div>
      <div className="insight" role="status">
        <div className="insight-icon">
          <GitBranch size={25} />
        </div>
        <div>
          <h3>
            {main && main.changePp > 0
              ? `${main.symbol} exposure increases. Your token count tells only part of the story.`
              : 'A change in tokens. See what changes underneath.'}
          </h3>
          <p>{result.explanation}</p>
        </div>
        <span className="badge amber">Hypothetical analysis</span>
      </div>
      <div className="comparison-grid">
        <div className="panel comparison-panel">
          <div className="panel-heading">
            <h3>Underlying exposure</h3>
            <div className="legend">
              <span>
                <i className="before-dot" />
                Before
              </span>
              <span>
                <i className="after-dot" />
                After
              </span>
            </div>
          </div>
          <div className="comparison-rows">
            {known.slice(0, 3).map((row) => (
              <ChangeRow key={row.id} row={row} />
            ))}
          </div>
          {!known.length && (
            <p className="empty-copy">
              No supported underlying exposure could be calculated. Review unresolved instruments
              below.
            </p>
          )}
          <div className="total-line">
            <span>Portfolio value</span>
            <span>
              {money(result.before.totalValueUsd, 0)} <ArrowRight size={14} />{' '}
              <strong>{money(result.after.totalValueUsd, 0)}</strong>
            </span>
          </div>
        </div>
        <div className="panel comparison-panel">
          <div className="panel-heading">
            <h3>Issuer allocation</h3>
            <Info size={17} className="muted" />
          </div>
          <p className="field-help">
            Issuer dependence is separate from asset exposure. It is not a default-risk score.
          </p>
          <div className="comparison-rows">
            {result.issuerChanges.map((row) => (
              <ChangeRow key={row.id} row={row} />
            ))}
          </div>
          <div className="trade-facts">
            <span>
              <ArrowUpRight size={15} /> New underlying:{' '}
              <strong>{result.introducesUnderlying ? 'Yes' : 'No'}</strong>
            </span>
            <span>
              <ArrowUpRight size={15} /> New issuer:{' '}
              <strong>{result.introducesIssuer ? 'Yes' : 'No'}</strong>
            </span>
          </div>
        </div>
      </div>
      <div className="dimension-comparison">
        <div>
          <h3>Reference assets</h3>
          <strong>
            {result.before.uniqueUnderlyingCount} <ArrowRight size={14} />{' '}
            {result.after.uniqueUnderlyingCount}
          </strong>
        </div>
        <div>
          <h3>Known issuers</h3>
          <strong>
            {result.before.uniqueIssuerCount} <ArrowRight size={14} />{' '}
            {result.after.uniqueIssuerCount}
          </strong>
        </div>
        <div>
          <h3>Known underlying HHI</h3>
          <strong>
            {result.before.concentration.knownUnderlyingHhi.toFixed(4)} <ArrowRight size={14} />{' '}
            {result.after.concentration.knownUnderlyingHhi.toFixed(4)}
          </strong>
        </div>
      </div>
      <details className="category-comparison">
        <summary>Compare reference asset categories</summary>
        <p className="field-help">
          CMC asset_type groups each wrapper’s reference: stock, ETF, commodity or unknown. It does
          not infer chain dependencies or fully classify ETF constituents.
        </p>
        <div>
          {result.assetClassChanges.map((row) => (
            <ChangeRow key={row.id} row={row} />
          ))}
        </div>
      </details>
      <div className="coverage-note">
        <Info size={17} />
        <p>
          Resolved underlying coverage:{' '}
          <strong>{percent(result.before.dataCoveragePercent)}</strong> before →{' '}
          <strong>{percent(result.after.dataCoveragePercent)}</strong> after. Unresolved value:{' '}
          {money(result.before.unresolvedExposureUsd)} → {money(result.after.unresolvedExposureUsd)}
          . Includes undisclosed SPY holdings and constituents without a verified CMC mapping.
        </p>
      </div>
      <details className="change-table">
        <summary>Inspect all exposure changes, including unresolved amounts</summary>
        <div
          className="table-scroll"
          tabIndex={0}
          role="region"
          aria-label="All exposure changes, scroll horizontally for all values"
        >
          <table>
            <thead>
              <tr>
                <th>Underlying / bucket</th>
                <th>Before</th>
                <th>After</th>
                <th>Change USD</th>
                <th>Change pp</th>
              </tr>
            </thead>
            <tbody>
              {result.underlyingChanges.map((r) => (
                <tr key={r.id}>
                  <td>
                    {r.name}
                    {r.unresolved && <span className="inline-note">Unresolved</span>}
                  </td>
                  <td>{money(r.beforeUsd)}</td>
                  <td>{money(r.afterUsd)}</td>
                  <td>{money(r.changeUsd)}</td>
                  <td>{pp(r.changePp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
function ChangeRow({ row }: { row: AllocationChange }) {
  return (
    <div className="change-row">
      <div className="change-label">
        <strong>{row.symbol || row.name}</strong>
        <span className={row.changePp > 0.0001 ? 'change-positive' : 'muted'}>
          {pp(row.changePp)}
        </span>
      </div>
      <div className="bar-line">
        <div className="track">
          <span className="bar before" style={{ width: `${row.beforePercent}%` }} />
        </div>
        <span>{percent(row.beforePercent)}</span>
      </div>
      <div className="bar-line">
        <div className="track">
          <span className="bar after" style={{ width: `${row.afterPercent}%` }} />
        </div>
        <strong>{percent(row.afterPercent)}</strong>
      </div>
      <div className="bar-amounts">
        {money(row.beforeUsd)} <ArrowRight size={12} /> {money(row.afterUsd)}
      </div>
    </div>
  );
}
