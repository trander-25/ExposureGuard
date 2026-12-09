'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Download, ExternalLink } from 'lucide-react';
import { SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { InvestmentWorkspace } from '@/hooks/use-investment-workspace';
import { spySnapshot } from '@/lib/etf/registry';
import { dateTime, money, percent } from '@/lib/formatting';
import { assetName } from './asset-identity';

export function SupportingEvidence({
  workspace: w,
  onClose,
}: {
  workspace: InvestmentWorkspace;
  onClose: () => void;
}) {
  const [issuer, setIssuer] = useState<string | null>(null);
  const [allocation, setAllocation] = useState('asset');
  const result = w.analyzed ? w.proposal.result : null;
  const rows =
    allocation === 'token'
      ? w.report.tokenAllocation
      : allocation === 'issuer'
        ? w.report.issuerAllocation
        : allocation === 'category'
          ? w.report.assetClassAllocation
          : w.report.underlyingAllocation;
  const heldTokens = w.catalog.tokens.filter((t) =>
    w.positions.some((p) => p.cryptoId === t.cryptoId),
  );
  function download() {
    if (!result) return;
    const data = {
      generatedAt: new Date().toISOString(),
      type: 'Hypothetical exposure estimate',
      ...result,
      sources: {
        dataState: w.catalog.state,
        retrievedAt: w.catalog.retrievedAt,
        responseTimestamp: w.catalog.responseTimestamp,
        cmcEndpoint: w.catalog.endpoint,
        tokens: w.catalog.tokens.filter((t) =>
          result.positions.some((p) => p.cryptoId === t.cryptoId),
        ),
        etfAsOf: spySnapshot.asOfDate,
        etfSource: spySnapshot.sourceUrl,
      },
      assumptions: [
        'USD values or quantities at current individual token quotes',
        'Proportional unleveraged reference sensitivity',
        'No fees, tax or slippage',
        'Partial dated SPY snapshot; unresolved residual retained',
      ],
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'exposure-guard-impact.json';
    link.click();
    URL.revokeObjectURL(url);
  }
  return (
    <SheetContent className="evidence-sheet" aria-describedby="supporting-evidence-description">
      <SheetHeader>
        <SheetTitle>Data sources & details</SheetTitle>
        <SheetDescription id="supporting-evidence-description">
          Verify the relationships, calculations and limitations behind this comparison.
        </SheetDescription>
      </SheetHeader>
      <div className="sheet-body" id="supporting-evidence">
        <Tabs defaultValue="sources">
          <TabsList className="evidence-tabs" aria-label="Supporting information">
            <TabsTrigger value="sources">Sources</TabsTrigger>
            <TabsTrigger value="calculations">Calculations</TabsTrigger>
            <TabsTrigger value="relationships">Relationships</TabsTrigger>
            <TabsTrigger value="allocation">Allocation</TabsTrigger>
          </TabsList>
          <TabsContent value="sources">
            <section className="source-section">
              <h3>CoinMarketCap</h3>
              <dl className="source-metrics">
                <div>
                  <dt>Status</dt>
                  <dd>{w.catalog.state}</dd>
                </div>
                <div>
                  <dt>Retrieved</dt>
                  <dd>{dateTime(w.catalog.retrievedAt)}</dd>
                </div>
                <div>
                  <dt>Response timestamp</dt>
                  <dd>{dateTime(w.catalog.responseTimestamp)}</dd>
                </div>
                <div>
                  <dt>Endpoint</dt>
                  <dd>
                    <code>{w.catalog.endpoint || 'Unavailable'}</code>
                  </dd>
                </div>
                <div>
                  <dt>Original response credits</dt>
                  <dd>{w.catalog.creditCount ?? 'Unavailable'}</dd>
                </div>
              </dl>
              <p>
                Token, underlying asset and issuer relationships are verified against the actual CMC
                response. Cached responses retain their original timestamps. Catalogs expire after
                fifteen minutes.
              </p>
              <p>
                {w.catalog.assets.length} reference assets · {w.catalog.tokens.length} named tokens
                · {w.catalog.tokens.filter((t) => t.exposureSupportStatus !== 'unsupported').length}{' '}
                supported exposure models.
              </p>
              {w.catalog.message && <p>{w.catalog.message}</p>}
              <Button variant="outline" onClick={w.refresh} disabled={w.loading}>
                Refresh market data
              </Button>
              <details>
                <summary>Verified token identities and quote fields</summary>
                <pre>
                  {JSON.stringify(
                    w.catalog.tokens.map((t) => ({
                      cryptoId: t.cryptoId,
                      symbol: t.symbol,
                      rwaId: t.rwaId,
                      issuerId: t.issuerId,
                      issuer: t.issuerName,
                      priceUsd: t.marketPriceUsd,
                      sourceTimestamp: t.sourceTimestamp,
                      support: t.exposureSupportStatus,
                    })),
                    null,
                    2,
                  )}
                </pre>
              </details>
            </section>
            <section className="source-section">
              <h3>SPY fund holdings</h3>
              <p>
                State Street snapshot, as of {spySnapshot.asOfDate}. Only{' '}
                {percent(spySnapshot.disclosedWeight * 100)} is disclosed in this top-holdings
                snapshot; {percent(spySnapshot.unresolvedWeight * 100)} is undisclosed. Named
                constituents without a verified mapping also remain unresolved.
              </p>
              <a href={spySnapshot.sourceUrl} target="_blank" rel="noreferrer">
                View State Street source <ExternalLink size={14} />
              </a>
              <details>
                <summary>Source snapshot and mappings</summary>
                <pre>{JSON.stringify(spySnapshot, null, 2)}</pre>
              </details>
            </section>
            <Link href="/methodology" target="_blank">
              Read full methodology
            </Link>
          </TabsContent>
          <TabsContent value="calculations">
            <section className="source-section">
              <h3>Exposure methodology</h3>
              <p>
                Each USD holding is assigned to its verified token, underlying asset and issuer.
                Quantities use the individual token’s usable current quote. Missing quotes do not
                become invented prices. Known amounts are divided by known portfolio value for
                allocation percentages.
              </p>
              <p>
                Add new money increases portfolio value; switching a holding transfers the stated
                amount within the portfolio. Fees, tax, slippage and price changes are excluded.
              </p>
              <dl className="source-metrics">
                <div>
                  <dt>Known portfolio value</dt>
                  <dd>{money(w.report.totalValueUsd)}</dd>
                </div>
                <div>
                  <dt>Asset coverage</dt>
                  <dd>{percent(w.report.dataCoveragePercent)}</dd>
                </div>
                <div>
                  <dt>Unresolved asset value</dt>
                  <dd>{money(w.report.unresolvedExposureUsd)}</dd>
                </div>
                <div>
                  <dt>Verified assets</dt>
                  <dd>{w.report.uniqueUnderlyingCount}</dd>
                </div>
                <div>
                  <dt>Known issuers</dt>
                  <dd>{w.report.uniqueIssuerCount}</dd>
                </div>
                <div>
                  <dt>Known asset HHI</dt>
                  <dd>
                    {w.report.concentration.knownUnderlyingHhi.toFixed(4)}
                    {result ? ` → ${result.after.concentration.knownUnderlyingHhi.toFixed(4)}` : ''}
                  </dd>
                </div>
                <div>
                  <dt>Known issuer HHI</dt>
                  <dd>
                    {w.report.concentration.knownIssuerHhi.toFixed(4)}
                    {result ? ` → ${result.after.concentration.knownIssuerHhi.toFixed(4)}` : ''}
                  </dd>
                </div>
              </dl>
              <p>
                HHI sums squared fractional weights, excluding unresolved amounts without
                renormalizing. It describes known concentration and does not measure overall
                investment risk, legal ownership or issuer solvency.
              </p>
              {w.report.warnings.length > 0 && (
                <ul>
                  {w.report.warnings.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              )}
              <div className="button-row">
                <Button
                  variant="outline"
                  data-testid="load-etf-example"
                  disabled={!w.marketReady}
                  onClick={() => {
                    w.reset('etf');
                    onClose();
                  }}
                >
                  Load ETF portfolio
                </Button>
                <Button variant="outline" disabled={!result} onClick={download}>
                  <Download size={16} /> Download report
                </Button>
              </div>
            </section>
          </TabsContent>
          <TabsContent value="relationships">
            <section className="source-section">
              <h3>Token, asset and issuer relationships</h3>
              <p>Select an issuer to see its connections across the current portfolio.</p>
              <div className="issuer-filters">
                <Button
                  variant={issuer === null ? 'secondary' : 'outline'}
                  onClick={() => setIssuer(null)}
                >
                  All issuers
                </Button>
                {[...new Set(heldTokens.map((t) => t.issuerId))].map((id) => (
                  <Button
                    key={id || 'unknown'}
                    variant={issuer === id ? 'secondary' : 'outline'}
                    onClick={() => setIssuer(id)}
                  >
                    {heldTokens.find((t) => t.issuerId === id)?.issuerName || 'Unknown issuer'}
                  </Button>
                ))}
              </div>
              <div
                className="accessible-table"
                role="region"
                tabIndex={0}
                aria-label="Token identity relationships"
              >
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Token</TableHead>
                      <TableHead>Asset</TableHead>
                      <TableHead>Issuer</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {heldTokens
                      .filter((t) => !issuer || t.issuerId === issuer)
                      .map((t) => {
                        const a = w.catalog.assets.find((a) => a.rwaId === t.rwaId);
                        return (
                          <TableRow key={t.cryptoId}>
                            <TableCell>{t.symbol}</TableCell>
                            <TableCell>{a ? assetName(a.symbol, a.name) : 'Unresolved'}</TableCell>
                            <TableCell>{t.issuerName || 'Unknown'}</TableCell>
                          </TableRow>
                        );
                      })}
                  </TableBody>
                </Table>
              </div>
            </section>
          </TabsContent>
          <TabsContent value="allocation">
            <section className="source-section">
              <h3>Current portfolio allocation</h3>
              <label htmlFor="allocation-dimension">Group holdings</label>
              <select
                id="allocation-dimension"
                value={allocation}
                onChange={(e) => setAllocation(e.target.value)}
              >
                <option value="asset">By asset</option>
                <option value="issuer">By issuer</option>
                <option value="token">By token</option>
                <option value="category">By asset class</option>
              </select>
              {rows.map((row) => (
                <details key={row.id} className="contribution-row">
                  <summary>
                    <span>
                      {allocation === 'asset' ? assetName(row.symbol, row.name) : row.name}
                    </span>
                    <strong>{percent(row.weightPercent)}</strong>
                  </summary>
                  <p>
                    {money(row.valueUsd)} · {row.unresolved ? 'Unresolved' : 'Verified allocation'}
                  </p>
                  {row.contributions.map((c, i) => (
                    <p key={`${c.positionId}-${i}`}>
                      {c.tokenSymbol} · {c.type} · {money(c.valueUsd)}
                      <br />
                      <span className="secondary-copy">{c.evidence}</span>
                    </p>
                  ))}
                </details>
              ))}
            </section>
          </TabsContent>
        </Tabs>
      </div>
    </SheetContent>
  );
}
