'use client';
import { useState } from 'react';
import { CircleHelp, Database, ShieldCheck, Undo2 } from 'lucide-react';
import { useInvestmentWorkspace } from '@/hooks/use-investment-workspace';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Sheet, SheetTrigger } from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { PortfolioCard } from './investment/portfolio-card';
import { InvestmentForm } from './investment/investment-form';
import { ImpactPanel } from './investment/impact-panel';
import { SupportingEvidence } from './investment/supporting-evidence';
import { dateTime } from '@/lib/formatting';

export function Workspace() {
  const w = useInvestmentWorkspace();
  const [sources, setSources] = useState(false);
  const stale = w.catalog.tokens.some(
    (t) => t.sourceTimestamp && w.clock - Date.parse(t.sourceTimestamp) > 900000,
  );
  return (
    <Sheet open={sources} onOpenChange={setSources}>
      <header className="app-header">
        <a className="brand" href="#workspace" aria-label="ExposureGuard home">
          <span className="brand-symbol">
            <ShieldCheck size={22} />
          </span>
          ExposureGuard
        </a>
        <nav aria-label="Main navigation">
          <a href="#workspace" aria-current="page">
            Workspace
          </a>
          <SheetTrigger asChild>
            <Button variant="ghost" aria-label="Data sources">
              <Database size={16} /> <span className="nav-source-label">Data sources</span>
            </Button>
          </SheetTrigger>
        </nav>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" asChild>
              <a href="/guide" target="_blank" rel="noreferrer" aria-label="Help">
                <CircleHelp size={20} />
              </a>
            </Button>
          </TooltipTrigger>
          <TooltipContent>How to use ExposureGuard</TooltipContent>
        </Tooltip>
      </header>
      <main className="workspace-shell" id="main-content">
        <div className="workspace-intro">
          <div>
            <h1>See what your next token adds</h1>
            <p>
              Different tokens can track the same asset. Compare tokenized stocks, funds and gold
              before you invest.
            </p>
          </div>
          <div className="market-status" role="status">
            <span className={`market-dot ${!w.marketReady ? 'pending' : ''}`} />
            <span>
              {w.loading
                ? 'Checking market data'
                : w.marketReady
                  ? 'CoinMarketCap data'
                  : 'Market data unavailable'}
              <small>
                {w.marketReady ? dateTime(w.catalog.retrievedAt) : 'Current data is required'}
              </small>
            </span>
          </div>
        </div>
        {!w.loading && !w.marketReady && (
          <Alert className="market-alert">
            <AlertTitle>We couldn’t verify current market data.</AlertTitle>
            <AlertDescription>
              Your saved holdings are preserved. Retry to continue.
              <Button variant="outline" onClick={w.refresh}>
                Retry market data
              </Button>
            </AlertDescription>
          </Alert>
        )}
        {w.notice && (
          <Alert className="market-alert">
            <AlertDescription>{w.notice}</AlertDescription>
          </Alert>
        )}
        {stale && w.marketReady && (
          <Alert className="market-alert">
            <AlertDescription>
              Some token prices are over fifteen minutes old. Quantity holdings require a current
              quote.
            </AlertDescription>
          </Alert>
        )}
        {w.valuation.unresolved.length > 0 && (
          <Alert className="market-alert">
            <AlertDescription>
              {w.valuation.unresolved.length} quantity holding(s) cannot be valued with a current
              token quote. Known portfolio totals exclude these holdings.
            </AlertDescription>
          </Alert>
        )}
        <div className="split-workspace" id="workspace">
          <div className="input-workspace">
            <PortfolioCard workspace={w} />
            <InvestmentForm workspace={w} />
            {w.message && (
              <div className="portfolio-feedback" role="status">
                <span>{w.message}</span>
                {w.canUndo && (
                  <Button variant="ghost" onClick={w.undo}>
                    <Undo2 size={15} /> Undo
                  </Button>
                )}
              </div>
            )}
          </div>
          <ImpactPanel workspace={w} onSources={() => setSources(true)} />
        </div>
        <footer className="workspace-footer">
          <span>Informational estimates, not investment advice. No trades are executed.</span>
          <a href="https://coinmarketcap.com/" target="_blank" rel="noreferrer">
            Data provided by CoinMarketCap
          </a>
        </footer>
      </main>
      <SupportingEvidence workspace={w} onClose={() => setSources(false)} />
    </Sheet>
  );
}
