'use client';
import { useState } from 'react';
import { ArrowRight, FileText, Layers3 } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { InvestmentWorkspace } from '@/hooks/use-investment-workspace';
import { assetName } from './asset-identity';
import { InvestmentInsights } from './investment-insights';
import { compositions } from '@/lib/etf/registry';
import { FinancialValue } from './financial-value';
import { money, percent, pp } from '@/lib/formatting';

export function ImpactPanel({
  workspace: w,
  onSources,
}: {
  workspace: InvestmentWorkspace;
  onSources: () => void;
}) {
  const [view, setView] = useState('asset');
  const result = w.analyzed ? w.proposal.result : null;
  const token = w.catalog.tokens.find((t) => t.cryptoId === w.selectedToken);
  const asset = w.catalog.assets.find((a) => a.rwaId === token?.rwaId);
  const name = asset ? assetName(asset.symbol, asset.name) : 'this asset';
  const selected = result?.underlyingChanges.find((r) => r.id === `rwa:${token?.rwaId}`);
  const main = selected || result?.underlyingChanges.find((r) => !r.unresolved);
  const sourceSymbol =
    w.mode === 'replace'
      ? w.catalog.tokens.find(
          (t) =>
            t.cryptoId ===
            w.valuation.positions.find((p) => p.positionId === w.proposal.trade?.sourcePositionId)
              ?.cryptoId,
        )?.symbol
      : null;
  const existing = result?.before.underlyingAllocation.some(
    (r) => r.id === `rwa:${token?.rwaId}` && r.valueUsd > 0,
  );
  const unresolved = token?.exposureSupportStatus === 'unsupported';
  const isFund = token?.exposureSupportStatus === 'etf';
  const fundHoldingsAvailable = compositions.some((c) => c.rwaId === token?.rwaId);
  const headline = result
    ? unresolved
      ? 'Part of this investment remains unresolved.'
      : isFund
        ? fundHoldingsAvailable
          ? 'Your fund investment changes several assets.'
          : 'This fund’s holdings are not available here.'
        : existing
          ? w.mode === 'replace' && main && Math.abs(main.changePp) < 0.00001
            ? sourceSymbol === token?.symbol
              ? 'Your asset allocation stays the same.'
              : `Different token. Same ${name} allocation.`
            : `You already invest in ${name}.`
          : result.introducesUnderlying
            ? result.introducesIssuer
              ? `You're adding ${name} and a new issuer.`
              : `New asset, existing issuer.`
            : `Some asset exposure remains unknown.`
    : '';
  const description =
    result && main
      ? unresolved
        ? 'This token’s underlying exposure has not been reviewed. Its unresolved amount remains visible.'
        : isFund
          ? !fundHoldingsAvailable
            ? 'The fund value and issuer are included. Its underlying holdings remain unresolved.'
            : `The fund changes your ${assetName(main.symbol, main.name)} allocation.${result.after.dataCoveragePercent < 100 ? ' Some fund holdings are undisclosed or unmapped.' : ''}`
          : w.mode === 'replace' && Math.abs(main.changePp) < 0.00001
            ? sourceSymbol === token?.symbol
              ? 'Switching within the same token leaves asset and issuer allocation unchanged.'
              : `Switching ${sourceSymbol || 'your holding'} to ${token?.symbol} keeps the same asset allocation while changing the token provider.`
            : existing
              ? `${w.mode === 'replace' ? 'Switching to' : 'Adding'} ${token?.symbol} ${main.changePp > 0 ? 'increases' : main.changePp < 0 ? 'decreases' : 'keeps'} your ${name} exposure${Math.abs(main.changePp) > 0.00001 ? ` by ${Math.abs(main.changePp).toFixed(2)} percentage points` : ' unchanged'}.${result.introducesIssuer ? ' It also introduces a new issuer.' : ''}`
              : `${token?.symbol} adds exposure to ${name}.${result.introducesIssuer ? ' Your portfolio gains a new token provider.' : ' The token provider is already in your portfolio.'}`
      : result?.explanation;
  const rows = result ? (view === 'asset' ? result.underlyingChanges : result.issuerChanges) : [];
  const chartRows = rows.slice(0, 5).map((r) => ({
    name: view === 'asset' ? assetName(r.symbol, r.name) : r.name,
    before: r.beforePercent,
    after: r.afterPercent,
  }));
  return (
    <section className="impact-panel surface" id="impact" aria-labelledby="impact-title">
      <div className="impact-heading">
        <h2 id="impact-title">Investment impact</h2>
        <span className="result-state">
          {!w.marketReady
            ? w.loading
              ? 'Loading market data'
              : 'Market data needed'
            : result
              ? w.currentSubmission
                ? 'Analysis ready'
                : 'Live preview'
              : 'Ready to analyze'}
        </span>
      </div>
      {result ? (
        <>
          <div className="impact-answer" role="status" aria-live="polite">
            <div className="finding-mark" aria-hidden="true">
              <Layers3 size={20} />
            </div>
            <div>
              <h3 data-testid="main-finding">{headline}</h3>
              <p>{description}</p>
            </div>
          </div>
          <dl className="impact-metrics">
            <div>
              <dt>{main ? assetName(main.symbol, main.name) : 'Known asset'} exposure</dt>
              <dd data-testid="asset-impact-value">
                {main ? (
                  <>
                    {`${main.beforePercent.toFixed(1)}%`} <ArrowRight aria-label="to" size={18} />{' '}
                    {`${main.afterPercent.toFixed(1)}%`}
                  </>
                ) : (
                  'Unresolved'
                )}
              </dd>
              <dd className="metric-note">
                {main
                  ? `${pp(main.changePp).replace(/ pp$/, '')} percentage points`
                  : 'Review data coverage'}
              </dd>
            </div>
            <div>
              <dt>Unique issuers</dt>
              <dd>
                {result.before.uniqueIssuerCount}
                <ArrowRight aria-label="to" size={18} />
                {result.after.uniqueIssuerCount}
              </dd>
              <dd className="metric-note">
                {result.introducesIssuer ? 'New token provider' : 'Same token providers'}
              </dd>
            </div>
            <div>
              <dt>Portfolio after</dt>
              <dd>
                <FinancialValue value={result.after.totalValueUsd} />
              </dd>
              <dd className="metric-note">
                From <FinancialValue value={result.before.totalValueUsd} />
              </dd>
            </div>
          </dl>
          <Tabs className="comparison-tabs" value={view} onValueChange={setView}>
            <div className="comparison-toolbar">
              <TabsList aria-label="Compare exposure">
                <TabsTrigger value="asset">By asset</TabsTrigger>
                <TabsTrigger value="issuer">By issuer</TabsTrigger>
              </TabsList>
              <div className="chart-legend">
                <span>
                  <i className="before-key" />
                  Before
                </span>
                <span>
                  <i className="after-key" />
                  After
                </span>
              </div>
            </div>
            <TabsContent value={view}>
              <div className="comparison-chart-wrap">
                <ChartContainer
                  className="comparison-chart"
                  role="region"
                  tabIndex={0}
                  config={{
                    before: { label: 'Before', color: '#8494ac' },
                    after: { label: 'After', color: '#2563eb' },
                  }}
                  style={{ height: chartRows.length * 64 + 30 }}
                  aria-label={`${view === 'asset' ? 'Asset' : 'Issuer'} exposure before and after. Exact values available below.`}
                >
                  <BarChart
                    accessibilityLayer
                    data={chartRows}
                    layout="vertical"
                    margin={{ left: 0, right: 60, top: 4, bottom: 0 }}
                    barGap={4}
                    barSize={10}
                  >
                    <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                    <XAxis
                      type="number"
                      domain={[0, 100]}
                      ticks={[0, 25, 50, 75, 100]}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `${v}%`}
                      fontSize={13}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      width={view === 'asset' ? 86 : 105}
                      fontSize={14}
                    />
                    <ChartTooltip
                      cursor={false}
                      content={
                        <ChartTooltipContent
                          formatter={(value, series) => (
                            <span>
                              {series === 'before' ? 'Before' : 'After'}: {Number(value).toFixed(2)}
                              %
                            </span>
                          )}
                        />
                      }
                    />
                    <Bar
                      dataKey="before"
                      fill="var(--color-before)"
                      radius={[0, 3, 3, 0]}
                      isAnimationActive={false}
                    >
                      <LabelList
                        dataKey="before"
                        position="right"
                        formatter={(v: unknown) => `${Number(v).toFixed(2)}%`}
                        fontSize={14}
                        fill="#475569"
                      />
                    </Bar>
                    <Bar
                      dataKey="after"
                      fill="var(--color-after)"
                      radius={[0, 3, 3, 0]}
                      isAnimationActive={false}
                    >
                      <LabelList
                        dataKey="after"
                        position="right"
                        formatter={(v: unknown) => `${Number(v).toFixed(2)}%`}
                        fontSize={14}
                        fill="#14213d"
                      />
                    </Bar>
                  </BarChart>
                </ChartContainer>
              </div>
              <details className="exact-values">
                <summary>
                  View exact values
                  {rows.length > 5 ? ` · showing five of ${rows.length} in chart` : ''}
                </summary>
                <div
                  className="accessible-table"
                  tabIndex={0}
                  role="region"
                  aria-label="Exact before and after exposure"
                >
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{view === 'asset' ? 'Asset' : 'Issuer'}</TableHead>
                        <TableHead>Before</TableHead>
                        <TableHead>After</TableHead>
                        <TableHead>Change (pp)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rows.map((r) => (
                        <TableRow key={r.id}>
                          <TableCell>
                            {view === 'asset' ? assetName(r.symbol, r.name) : r.name}
                          </TableCell>
                          <TableCell>{percent(r.beforePercent)}</TableCell>
                          <TableCell>{percent(r.afterPercent)}</TableCell>
                          <TableCell>{pp(r.changePp)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </details>
            </TabsContent>
          </Tabs>
          {(result.after.dataCoveragePercent < 100 || result.before.dataCoveragePercent < 100) && (
            <p className="coverage-warning">
              Asset coverage: {percent(result.before.dataCoveragePercent)} before →{' '}
              {percent(result.after.dataCoveragePercent)} after. Unresolved:{' '}
              {money(result.before.unresolvedExposureUsd)} →{' '}
              {money(result.after.unresolvedExposureUsd)}. Undisclosed or unmapped holdings remain
              unresolved.
            </p>
          )}
          {w.currentSubmission && w.proposal.trade ? (
            <InvestmentInsights
              key={`${w.currentSubmission.key}:${w.currentSubmission.id}`}
              positions={w.positions}
              trade={w.proposal.trade}
              autoRequestId={w.currentSubmission.id}
            />
          ) : (
            <div className="preview-insights">
              <h3>Investment insights</h3>
              <p>Preview updated. Select Analyze impact to request insights for these inputs.</p>
            </div>
          )}
          <div className="impact-footer">
            <Button variant="ghost" onClick={onSources}>
              <FileText size={16} /> View supporting evidence
            </Button>
          </div>
        </>
      ) : (
        <div className="impact-empty">
          <h3>
            {w.marketReady
              ? 'Check for overlapping investments'
              : 'Your comparison will appear here'}
          </h3>
          <p>
            {w.marketReady && w.proposal.trade
              ? `Compare a ${money(w.proposal.trade.amountUsd, 0)} investment in ${name} with your holdings. See which assets and token providers it adds.`
              : 'Once current market data and your holdings are available, choose an investment to compare.'}
          </p>
          {w.marketReady && w.proposal.result && (
            <div className="ready-values">
              <span>
                Current portfolio
                <strong>
                  <FinancialValue value={w.report.totalValueUsd} />
                </strong>
              </span>
              <ArrowRight size={20} aria-hidden="true" />
              <span>
                After investment
                <strong>
                  <FinancialValue value={w.proposal.result.after.totalValueUsd} />
                </strong>
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
