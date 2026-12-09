'use client';
import { ArrowRight, ArrowDownToLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TokenPicker } from '@/components/ui/token-picker';
import { FinancialValue } from '@/components/investment/financial-value';
import { InvestmentInsights } from '@/components/investment/investment-insights';
import { assetName, assetClassName } from '@/lib/exposure/labels';
import { explainInvestment } from '@/lib/exposure/insight';
import { percent, pp } from '@/lib/formatting';
import type { InvestmentWorkspace } from '@/hooks/use-investment-workspace';
export function Simulator({ workspace: w }: { workspace: InvestmentWorkspace }) {
  const t = w.catalog.tokens.find((t) => t.cryptoId === w.selectedToken);
  const asset = w.catalog.assets.find((a) => a.rwaId === t?.rwaId);
  const result = w.proposal.result;
  const trade = w.proposal.trade;
  const target = result?.underlyingChanges.find((r) => r.id === `rwa:${t?.rwaId}`);
  const issuer = result?.issuerChanges.find((r) => r.id === (t?.issuerId || 'unknown'));
  const category = result?.assetClassChanges.find((r) => r.id === (asset?.assetType || 'unknown'));
  const largestBefore = result?.before.underlyingAllocation.find((r) => !r.unresolved);
  const largestAfter = result?.after.underlyingAllocation.find((r) => !r.unresolved);
  const insight = result && trade ? explainInvestment(result, trade, w.catalog) : null;
  const rows = result
    ? [
        {
          id: 'underlying',
          name: asset ? `${assetName(asset.symbol, asset.name)} exposure` : 'Underlying exposure',
          before: target?.beforePercent,
          after: target?.afterPercent,
        },
        {
          id: 'issuer',
          name: `${t?.issuerName || 'Unknown issuer'} exposure`,
          before: issuer?.beforePercent,
          after: issuer?.afterPercent,
        },
        {
          id: 'class',
          name: `${assetClassName(asset?.assetType || 'unknown')} exposure`,
          before: category?.beforePercent,
          after: category?.afterPercent,
        },
        {
          id: 'largest',
          name: 'Largest underlying concentration',
          before: largestBefore?.weightPercent || 0,
          after: largestAfter?.weightPercent || 0,
        },
      ]
    : [];
  function download() {
    if (!result) return;
    const payload = {
      generatedAt: new Date().toISOString(),
      type: 'Hypothetical new-capital investment',
      exposureMode: 'CMC reference asset; no fund constituent look-through',
      trade,
      result,
      unvaluedHoldings: w.valuation.unresolved,
      source: {
        endpoint: w.catalog.endpoint,
        retrievedAt: w.catalog.retrievedAt,
        responseTimestamp: w.catalog.responseTimestamp,
        state: w.catalog.state,
      },
      assumptions: [
        'No fees, tax or slippage',
        'Reviewed unleveraged proportional reference sensitivity',
        'Unknown underlying exposure is retained; no redistribution',
      ],
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = 'exposure-guard-simulation.json';
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <section className="panel simulator-panel" aria-labelledby="simulator-title">
      <div className="panel-heading">
        <h2 id="simulator-title">Simulate investment</h2>
        <span className="quiet-label">Add new capital</span>
      </div>
      <form
        className="simulation-form"
        onSubmit={(e) => {
          e.preventDefault();
          w.submit();
        }}
      >
        <div className="investment-fields">
          <TokenPicker
            showTokenName
            catalog={w.catalog}
            value={w.selectedToken}
            onChange={w.changeToken}
            label="RWA token"
          />
          <div>
            <Label htmlFor="trade-amount">Investment amount</Label>
            <div className="currency-input">
              <span aria-hidden="true">$</span>
              <Input
                id="trade-amount"
                name="investment-amount"
                autoComplete="off"
                aria-label="Investment amount (USD)"
                type="number"
                inputMode="decimal"
                min="0"
                max="1000000000000"
                step="any"
                required
                value={w.amount}
                onChange={(e) => w.changeAmount(e.target.value)}
              />
            </div>
          </div>
        </div>
        <dl className="selected-token-meta">
          <div>
            <dt>Underlying asset</dt>
            <dd>{asset ? assetName(asset.symbol, asset.name) : 'Unavailable'}</dd>
          </div>
          <div>
            <dt>Token issuer</dt>
            <dd>{t?.issuerName || 'Unknown issuer'}</dd>
          </div>
        </dl>
        {w.proposal.error && (
          <p className="field-error" role="alert">
            {w.proposal.error}
          </p>
        )}
        <Button
          type="submit"
          className="simulate-button"
          data-testid="compare-trade"
          disabled={!w.marketReady || !result}
        >
          Simulate investment <ArrowRight size={16} aria-hidden="true" />
        </Button>
        <p className="simulation-disclosure">
          Adds new money. Your holdings stay unchanged. Insights use DeepSeek when you simulate.
        </p>
      </form>
      <div className="impact-section" id="impact">
        <div className="impact-section-heading">
          <h3>Exposure impact</h3>
          {result && (
            <span className="comparison-total">
              <FinancialValue value={result.before.totalValueUsd} />
              <ArrowRight size={13} aria-hidden="true" />
              <FinancialValue value={result.after.totalValueUsd} />
            </span>
          )}
        </div>
        {result ? (
          <>
            <div className="impact-legend">
              <span>
                <i />
                Before
              </span>
              <span>
                <i />
                After
              </span>
              <small>Same 0–100% scale</small>
            </div>
            <div
              className="impact-rows"
              role="region"
              aria-label="Investment exposure before and after"
            >
              {rows.map((r) => (
                <div className="impact-row" key={r.id} data-testid={`impact-${r.id}`}>
                  <div className="impact-row-heading">
                    <span>{r.name}</span>
                    <strong>
                      {r.before === undefined || r.after === undefined ? (
                        'Unresolved'
                      ) : (
                        <>
                          {percent(r.before, 1)} <ArrowRight size={12} aria-label="to" />{' '}
                          {percent(r.after, 1)}
                          <small>{pp(r.after - r.before)}</small>
                        </>
                      )}
                    </strong>
                  </div>
                  {r.before !== undefined && r.after !== undefined && (
                    <div className="paired-bars" aria-hidden="true">
                      <div>
                        <i style={{ width: `${r.before}%` }} />
                      </div>
                      <div>
                        <i style={{ width: `${r.after}%` }} />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
            {(result.after.dataCoveragePercent < 100 || w.valuation.unresolved.length > 0) && (
              <p className="coverage-warning">
                Known underlying coverage: {percent(result.after.dataCoveragePercent, 1)}.
                Unresolved: <FinancialValue value={result.after.unresolvedExposureUsd} />. Holdings
                without valid prices are excluded from known totals.
              </p>
            )}
            <details className="full-breakdown">
              <summary>Full comparison &amp; concentration</summary>
              <p className="secondary-copy">
                Reference-asset HHI: {result.before.concentration.knownUnderlyingHhi.toFixed(4)} →{' '}
                {result.after.concentration.knownUnderlyingHhi.toFixed(4)}. HHI measures
                concentration, not overall investment risk.
              </p>
              <div
                className="table-scroll"
                role="region"
                tabIndex={0}
                aria-label="Full exposure comparison"
              >
                <table>
                  <thead>
                    <tr>
                      <th>Underlying</th>
                      <th>Before</th>
                      <th>After</th>
                      <th>Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.underlyingChanges.map((r) => (
                      <tr key={r.id}>
                        <td>{assetName(r.symbol, r.name)}</td>
                        <td>{percent(r.beforePercent, 2)}</td>
                        <td>{percent(r.afterPercent, 2)}</td>
                        <td>{pp(r.changePp)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Button type="button" variant="ghost" onClick={download}>
                <ArrowDownToLine size={15} aria-hidden="true" />
                Download report
              </Button>
            </details>
          </>
        ) : (
          <p className="empty-result">
            {w.loading
              ? 'Loading token relationships and quotes…'
              : 'Choose an available token and a valid amount to calculate its impact.'}
          </p>
        )}
      </div>
      {insight && (
        <div className="rule-insight" aria-live="polite">
          <h3>Exposure insight</h3>
          <strong data-testid="main-finding">{insight.title}</strong>
          <p>{insight.description}</p>
          <small>Concentration estimates do not establish investment safety.</small>
        </div>
      )}
      {w.currentSubmission && trade && trade.amountUsd > 0 && w.valuation.positions.length > 0 && (
        <details className="ai-details" open>
          <summary>Additional investment insights</summary>
          <InvestmentInsights
            key={`${w.currentSubmission.key}:${w.currentSubmission.id}`}
            marketTimestamp={w.catalog.responseTimestamp || undefined}
            positions={w.positions}
            trade={trade}
            autoRequestId={w.currentSubmission.id}
          />
        </details>
      )}
    </section>
  );
}
