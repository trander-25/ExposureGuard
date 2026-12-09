'use client';
import { useEffect, useRef, useState } from 'react';
import { AppShell, MarketNotice } from './app-shell';
import { useInvestmentWorkspace } from '@/hooks/use-investment-workspace';
import { CurrentExposure } from './portfolio/current-exposure';
import { Holdings } from './portfolio/holdings';
import { Simulator } from './portfolio/simulator';
import { FinancialValue } from './investment/financial-value';
import { assetName } from '@/lib/exposure/labels';
import { percent } from '@/lib/formatting';
export function Workspace() {
  const w = useInvestmentWorkspace();
  const applied = useRef(false);
  const [addToken, setAddToken] = useState<number>();
  useEffect(() => {
    if (!w.marketReady || applied.current) return;
    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get('token'));
    let active = true;
    queueMicrotask(() => {
      if (active && id && w.catalog.tokens.some((t) => t.cryptoId === id)) {
        applied.current = true;
        w.changeToken(id);
        if (params.get('action') === 'add') setAddToken(id);
      }
    });
    return () => {
      active = false;
    };
  }, [w]);
  const top = w.report.underlyingAllocation.find((r) => !r.unresolved);
  const valued = w.marketReady && (w.positions.length === 0 || w.valuation.positions.length > 0);
  return (
    <AppShell>
      <main id="main-content" className="dashboard-shell">
        <header className="page-heading">
          <div>
            <h1>Portfolio overview</h1>
            <p>Understand your exposure before you invest.</p>
          </div>
        </header>
        <MarketNotice />
        {w.notice && (
          <p className="market-notice" role="status">
            {w.notice}
          </p>
        )}
        {w.valuation.unresolved.length > 0 && (
          <p className="market-notice" role="status">
            {w.valuation.unresolved.length} holding(s) lack valid current prices. Known totals
            exclude them; saved quantities are preserved.
          </p>
        )}
        <dl className="summary-grid">
          <div>
            <dt>Portfolio value</dt>
            <dd data-testid="portfolio-total">
              {valued ? (
                <FinancialValue value={w.report.totalValueUsd} />
              ) : w.loading ? (
                'Loading…'
              ) : (
                'Unavailable'
              )}
            </dd>
            <dd className="summary-note">
              {w.valuation.unresolved.length ? 'Known positions only' : 'Individual token quotes'}
            </dd>
          </div>
          <div>
            <dt>Token holdings</dt>
            <dd>{w.loading && !w.marketReady ? '—' : w.positions.length}</dd>
            <dd className="summary-note">Positions in your portfolio</dd>
          </div>
          <div>
            <dt>Unique underlying assets</dt>
            <dd>{valued ? w.report.uniqueUnderlyingCount : '—'}</dd>
            <dd className="summary-note">Assets behind your tokens</dd>
          </div>
          <div>
            <dt>Largest underlying exposure</dt>
            <dd>{valued && top ? percent(top.weightPercent, 1) : '—'}</dd>
            <dd className="summary-note">
              {w.loading && !w.marketReady
                ? 'Waiting for market data'
                : top
                  ? assetName(top.symbol, top.name)
                  : 'No known underlying exposure'}
            </dd>
          </div>
        </dl>
        <div className="portfolio-workspace" id="workspace">
          <CurrentExposure report={w.report} ready={valued} />
          <Simulator workspace={w} />
          <Holdings key={addToken || 'holdings'} workspace={w} addToken={addToken} />
        </div>
      </main>
    </AppShell>
  );
}
