'use client';
import { ArrowDownToLine, ArrowRight, Info } from 'lucide-react';
import type { AllocationChange, Catalog, SimulationResult } from '@/lib/exposure/types';
import { money, percent, pp } from '@/lib/formatting';
export function Comparison({ result, catalog }: { result: SimulationResult; catalog: Catalog }) {
  const known = result.underlyingChanges.filter((r) => !r.unresolved);
  const main = known[0];
  const headline =
    result.after.unresolvedExposureUsd > result.before.unresolvedExposureUsd
      ? 'Part of this trade’s exposure is still unknown.'
      : main && Math.abs(main.changePp) > 0.0001
        ? `${main.symbol} exposure would ${main.changePp > 0 ? 'increase' : 'decrease'}.`
        : 'Your verified underlying exposure stays the same.';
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
        'USD notionals or quantities valued with individual current CMC token quotes',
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
          <h2 id="impact-title">{headline}</h2>
          <p className="result-explanation">{result.explanation}</p>
        </div>
        <button className="button quiet" onClick={exportReport}>
          <ArrowDownToLine size={16} /> Download report
        </button>
      </div>
      <dl className="result-takeaways">
        <div>
          <dt>{main ? `${main.symbol} share of portfolio` : 'Asset mix'}</dt>
          <dd>
            {main ? (
              <>
                {percent(main.beforePercent)} <ArrowRight size={16} /> {percent(main.afterPercent)}
              </>
            ) : (
              'No verified exposure available'
            )}
          </dd>
        </div>
        <div>
          <dt>Issuer mix</dt>
          <dd>{result.introducesIssuer ? 'Adds a new issuer' : 'No new verified issuer'}</dd>
        </div>
        <div>
          <dt>Portfolio value</dt>
          <dd>
            {money(result.before.totalValueUsd, 0)} <ArrowRight size={14} />{' '}
            {money(result.after.totalValueUsd, 0)}
          </dd>
        </div>
      </dl>
      <p className="comparison-unit">Changes are shown in percentage points (pp).</p>
      <div className="comparison-grid">
        <div className="panel comparison-panel">
          <div className="panel-heading">
            <h3>Asset exposure</h3>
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
          <p className="field-help">
            The share of your portfolio linked to each stock, fund or commodity.
          </p>
          <div className="comparison-rows">
            {known.slice(0, 3).map((row) => (
              <ChangeRow key={row.id} row={row} />
            ))}
          </div>
          {known.length > 3 && (
            <p className="field-help">
              Showing 3 of {known.length} verified assets. Open detailed analysis for the full
              breakdown.
            </p>
          )}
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
            <h3>Issuer exposure</h3>
          </div>
          <p className="field-help">
            The share linked to each token provider. A different issuer can still offer exposure to
            the same asset.
          </p>
          <div className="comparison-rows">
            {result.issuerChanges.slice(0, 3).map((row) => (
              <ChangeRow key={row.id} row={row} />
            ))}
          </div>
          {result.issuerChanges.length > 3 && (
            <p className="field-help">
              Showing 3 of {result.issuerChanges.length} issuers. Open detailed analysis for the
              full breakdown.
            </p>
          )}
        </div>
      </div>
      <div className="coverage-note">
        <Info size={17} />
        <p>
          Asset coverage: <strong>{percent(result.before.dataCoveragePercent)}</strong> before →{' '}
          <strong>{percent(result.after.dataCoveragePercent)}</strong> after. Unresolved:{' '}
          {money(result.before.unresolvedExposureUsd)} → {money(result.after.unresolvedExposureUsd)}
          .{' '}
          {result.before.tokenAllocation.some((t) => t.id === '38067') ||
          result.after.tokenAllocation.some((t) => t.id === '38067')
            ? 'SPY includes undisclosed holdings and constituents without a verified CMC mapping.'
            : result.after.unresolvedExposureUsd > 0
              ? 'Positions without verified asset mappings remain unresolved.'
              : ''}
        </p>
      </div>
    </section>
  );
}
export function DetailedComparison({ result }: { result: SimulationResult }) {
  return (
    <>
      <details className="complete-issuers">
        <summary>Full issuer breakdown</summary>
        <div className="comparison-rows">
          {result.issuerChanges.map((row) => (
            <ChangeRow key={row.id} row={row} />
          ))}
        </div>
      </details>
      <details className="advanced-measures">
        <summary>Advanced: asset counts and concentration</summary>
        <p className="field-help">
          Counts track verified assets and issuers. HHI summarizes how concentrated known exposure
          is; it does not measure every risk.
        </p>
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
      </details>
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
    </>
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
        <span className="bar-phase">Before</span>
        <div className="track">
          <span className="bar before" style={{ width: `${row.beforePercent}%` }} />
        </div>
        <span>{percent(row.beforePercent)}</span>
      </div>
      <div className="bar-line">
        <span className="bar-phase">After</span>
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
