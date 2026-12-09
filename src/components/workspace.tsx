'use client';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleHelp,
  Database,
  Layers3,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { examplePositions, aiExamplePositions } from '@/data/examples';
import { requireRealCatalog, unavailableCatalog } from '@/lib/cmc/catalog';
import type { Catalog, PortfolioPosition } from '@/lib/exposure/types';
import { analyzePortfolio } from '@/lib/exposure/engine';
import { simulateTrade, type Trade } from '@/lib/exposure/simulation';
import { readUsd } from '@/lib/exposure/validation';
import { compositions } from '@/lib/etf/registry';
import { dateTime, money, percent } from '@/lib/formatting';
import { usePortfolio } from '@/hooks/use-portfolio';
import { TokenPicker } from './ui/token-picker';
import { Comparison } from './exposure/comparison';
import { Explorer } from './exposure/explorer';
import { EvidencePanel } from './evidence/evidence-panel';
import { AnalystPanel } from './ai/analyst-panel';
import { IdentityMap } from './exposure/identity-map';
import { valuePositions } from '@/lib/exposure/valuation';
import { WorkflowGuide } from './ui/workflow-guide';

export function Workspace() {
  const { positions, setPositions, ready, notice } = usePortfolio();
  const [catalog, setCatalog] = useState<Catalog>(unavailableCatalog);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [clockNow, setClockNow] = useState(0);
  const [dataError, setDataError] = useState<string | null>(null);
  const [mode, setMode] = useState<'add' | 'replace'>('add');
  const [selectedToken, setSelectedToken] = useState(38093);
  const [amount, setAmount] = useState('2000');
  const [sourceId, setSourceId] = useState('example-nvidia');
  const [trade, setTrade] = useState<Trade | null>(null);
  const [tradeError, setTradeError] = useState<string | null>(null);
  const [portfolioError, setPortfolioError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [addToken, setAddToken] = useState(36992);
  const [addAmount, setAddAmount] = useState('1000');
  const [inputMode, setInputMode] = useState<'usd' | 'quantity'>('usd');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [undoPositions, setUndoPositions] = useState<PortfolioPosition[] | null>(null);
  const marketReady = useMemo(() => {
    if (loading || !clockNow) return false;
    try {
      requireRealCatalog(catalog, clockNow);
      return true;
    } catch {
      return false;
    }
  }, [catalog, clockNow, loading]);
  const valuation = useMemo(
    () => valuePositions(positions, catalog, clockNow),
    [positions, catalog, clockNow],
  );
  const valuedPositions = valuation.positions;
  const report = useMemo(
    () => analyzePortfolio(valuedPositions, catalog.tokens, catalog.assets, compositions),
    [valuedPositions, catalog],
  );
  const token = catalog.tokens.find((t) => t.cryptoId === selectedToken);
  const selectedAsset = catalog.assets.find((a) => a.rwaId === token?.rwaId);
  const analysis = useMemo(() => {
    if (!trade || !marketReady) return null;
    try {
      return {
        result: simulateTrade(valuedPositions, trade, catalog.tokens, catalog.assets, compositions),
        error: null,
      };
    } catch (e) {
      return {
        result: null,
        error: e instanceof Error ? e.message : 'Scenario could not be calculated.',
      };
    }
  }, [valuedPositions, catalog, trade, marketReady]);
  useEffect(() => {
    const tick = setInterval(() => setClockNow(Date.now()), 60000);
    queueMicrotask(() => setClockNow(Date.now()));
    return () => clearInterval(tick);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    async function refresh() {
      if (pending) return;
      pending = true;
      setLoading(true);
      await fetch('/api/quotes', {
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(35000)]),
        cache: 'no-store',
      })
        .then(async (r) => {
          const body = await r.json();
          if (!r.ok) throw new Error(body.error || 'Market data is unavailable.');
          const verified = requireRealCatalog(body);
          setCatalog(verified);
          setDataError(verified.message);
        })
        .catch((e) => {
          if (e.name !== 'AbortError') {
            setCatalog(unavailableCatalog);
            setDataError(e.message);
          }
        })
        .finally(() => {
          pending = false;
          if (!controller.signal.aborted) {
            setClockNow(Date.now());
            setLoading(false);
          }
        });
    }
    void refresh();
    const timer = setInterval(() => void refresh(), 5 * 60000);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [refreshKey]);
  function resetAnalysis() {
    setTrade(null);
    setTradeError(null);
  }
  function loadExample(kind: 'etf' | 'ai' = 'etf') {
    const example = kind === 'ai' ? aiExamplePositions : examplePositions;
    if (
      !marketReady ||
      example.some(
        (p) => !catalog.tokens.some((t) => t.cryptoId === p.cryptoId && t.rwaId === p.rwaId),
      )
    ) {
      setPortfolioError('The example requires verified CMC token identities. Retry market data.');
      return;
    }
    setUndoPositions(positions.map((p) => ({ ...p })));
    setPositions(example.map((p) => ({ ...p })));
    setMode('add');
    setSelectedToken(38093);
    setSourceId(kind === 'ai' ? 'ai-nvidia' : 'example-nvidia');
    setAmount('2000');
    resetAnalysis();
    setPortfolioError(null);
    setSaveMessage(
      'Sample portfolio ready. Next, try a proposed trade. Undo restores your previous holdings.',
    );
    document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function addPosition(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (!marketReady) throw new Error('Verified CMC data is required. Retry market data.');
      if (positions.length >= 100) throw new Error('The portfolio supports up to 100 positions.');
      const selected = catalog.tokens.find((t) => t.cryptoId === addToken);
      if (!selected) throw new Error('Select a token.');
      const entered = readUsd(addAmount, true);
      const raw: PortfolioPosition = {
        positionId: crypto.randomUUID(),
        cryptoId: selected.cryptoId,
        rwaId: selected.rwaId,
        valueUsd: inputMode === 'usd' ? entered : 0,
        inputMode,
        ...(inputMode === 'quantity' ? { quantity: entered } : {}),
      };
      const resolved = valuePositions([raw], catalog);
      if (resolved.unresolved.length) throw new Error(resolved.unresolved[0].reason);
      setUndoPositions(positions.map((p) => ({ ...p })));
      setPositions([...positions, resolved.positions[0]]);
      setPortfolioError(null);
      setAdding(false);
      resetAnalysis();
      setSaveMessage('Position added and saved in this browser.');
    } catch (e) {
      setPortfolioError(
        e instanceof Error && !e.message.startsWith('[')
          ? e.message
          : 'Enter a finite USD value between 0 and 1 trillion.',
      );
    }
  }
  function editPosition(positionId: string, value: string) {
    try {
      const current = positions.find((p) => p.positionId === positionId);
      if (!current) return;
      const valueUsd = readUsd(value, current.inputMode === 'quantity');
      if (valueUsd === (current.inputMode === 'quantity' ? current.quantity : current.valueUsd)) {
        setPortfolioError(null);
        return;
      }
      setUndoPositions(positions.map((p) => ({ ...p })));
      setPositions((rows) =>
        rows.map((p) =>
          p.positionId === positionId
            ? p.inputMode === 'quantity'
              ? { ...p, quantity: valueUsd }
              : { ...p, valueUsd }
            : p,
        ),
      );
      setPortfolioError(null);
      setSaveMessage('Position updated.');
    } catch {
      setPortfolioError(
        'Position value must be a finite amount from $0 to $1 trillion. The last valid value is retained.',
      );
    }
  }
  function analyze(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (!marketReady) throw new Error('Verified CMC data is required. Retry market data.');
      const proposal: Trade = {
        mode,
        cryptoId: selectedToken,
        amountUsd: readUsd(amount, true),
        sourcePositionId: sourceId,
      };
      simulateTrade(valuedPositions, proposal, catalog.tokens, catalog.assets, compositions);
      setTrade(proposal);
      setTradeError(null);
      setTimeout(
        () =>
          document.getElementById('impact')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        20,
      );
    } catch (e) {
      setTradeError(
        e instanceof Error && !e.message.startsWith('[')
          ? e.message
          : 'Enter a finite USD amount greater than zero.',
      );
    }
  }
  const age = catalog.retrievedAt
    ? Math.max(0, Math.floor((clockNow - Date.parse(catalog.retrievedAt)) / 60000))
    : null;
  const stale = catalog.tokens.some(
    (t) => t.sourceTimestamp && clockNow - Date.parse(t.sourceTimestamp) > 15 * 60000,
  );
  const sourcePosition = valuedPositions.find((p) => p.positionId === sourceId);
  const pendingEdits =
    trade &&
    (trade.mode !== mode ||
      trade.cryptoId !== selectedToken ||
      trade.amountUsd !== Number(amount) ||
      (mode === 'replace' && trade.sourcePositionId !== sourceId));
  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Exposure Guard home">
          <span className="brand-mark">
            <ShieldCheck size={23} />
          </span>
          <span>
            exposure<span className="brand-light">guard</span>
            <span className="brand-ai">AI</span>
          </span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#workspace" className="active">
            Workspace
          </a>
          <a href="#explorer">Exposure explorer</a>
          <a href="#how-it-works">How to use</a>
        </nav>
        <a className="method-link" href="#how-it-works">
          <CircleHelp size={16} /> Help <ArrowRight size={13} />
        </a>
      </header>
      <main id="main-content" className="page-wrap">
        <section className="hero" id="top">
          <div className="hero-copy">
            <h1>
              Understand your portfolio
              <br />
              <span>before your next trade.</span>
            </h1>
            <p>
              See the assets and issuers behind your tokens, then compare how a purchase or switch
              would change what your portfolio depends on.
            </p>
            <div className="hero-actions">
              <button
                className="button primary"
                data-testid="try-example"
                onClick={() => loadExample('ai')}
                disabled={!ready || !marketReady}
              >
                Try a sample portfolio <ArrowRight size={17} />
              </button>
              <button
                className="button quiet"
                data-testid="build-portfolio"
                onClick={() => {
                  setAdding(true);
                  document.getElementById('workspace')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Add my holdings <ChevronRight size={16} />
              </button>
            </div>
            <button
              className="ai-example-link"
              data-testid="load-etf-example"
              onClick={() => loadExample('etf')}
              disabled={!ready || !marketReady}
            >
              Explore the ETF overlap example <ArrowRight size={13} />
            </button>
            <div className="hero-footnote">
              <ShieldCheck size={14} /> No wallet needed. Nothing is bought or sold.
            </div>
          </div>
          <div
            className="exposure-map"
            aria-label="Example: NVDAx and NVDAon are different tokens linked to the same NVIDIA stock."
          >
            <div className="map-caption">
              <Layers3 size={16} />
              <span>Different tokens can track the same stock.</span>
            </div>
            <div className="map-tokens">
              <div>
                <strong>NVDAx</strong>
                <span>Backed Assets</span>
              </div>
              <div>
                <strong>NVDAon</strong>
                <span>Ondo Assets</span>
              </div>
            </div>
            <div className="map-connectors">
              <svg viewBox="0 0 450 64" preserveAspectRatio="none" aria-hidden="true">
                <path d="M112 0 V24 Q112 34 122 34 H215 Q225 34 225 44 V64 M338 0 V24 Q338 34 328 34 H235 Q225 34 225 44 V64" />
              </svg>
              <span>One underlying asset</span>
            </div>
            <div className="map-underlying">
              <span className="asset-glyph">N</span>
              <div>
                <strong>NVIDIA</strong>
                <span>Both tokens link to NVIDIA.</span>
              </div>
              <ArrowDown size={20} />
            </div>
            <p className="map-source">Example relationships · verified CMC identifiers</p>
          </div>
        </section>
        <div className="data-strip">
          <span>
            <span className={`status-dot ${loading ? 'loading' : !marketReady ? 'demo' : ''}`} />
            {loading
              ? 'Connecting to CoinMarketCap…'
              : !marketReady
                ? 'CMC unavailable · analysis paused'
                : `${catalog.state === 'live' ? 'Live retrieval' : 'Cached response'} · CoinMarketCap RWA`}
          </span>
          <span>
            {catalog.retrievedAt
              ? `${dateTime(catalog.retrievedAt)} · ${age} min ago`
              : 'Waiting for verified CMC data · no demo fallback'}
          </span>
          <a href="#evidence">
            Inspect sources <ArrowUpRight size={13} />
          </a>
        </div>
        {!loading && (!marketReady || dataError) && (
          <div className="notice" role="status">
            <Database size={18} />
            <p>
              We could not verify current market data. Your entered holdings are saved. Retry to
              continue with a real CoinMarketCap response.
            </p>
            <button className="button secondary" onClick={() => setRefreshKey((key) => key + 1)}>
              Retry market data
            </button>
            {dataError && (
              <details className="data-error-detail">
                <summary>Data details</summary>
                <p>{dataError}</p>
              </details>
            )}
          </div>
        )}
        {stale && catalog.state !== 'demo' && (
          <div className="notice" role="status">
            Some CMC source quotes are more than 15 minutes old. Reference prices may be stale;
            entered USD values still drive calculations.
          </div>
        )}
        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}
        {valuation.unresolved.length > 0 && (
          <div className="notice" role="status">
            {valuation.unresolved.length} quantity position(s) cannot be valued with a current
            token-specific quote. Known USD totals exclude them; no price is invented. Edit the
            quantity or use a USD-notional position.
          </div>
        )}
        <WorkflowGuide
          hasHoldings={positions.length > 0}
          hasComparison={!!analysis?.result && !pendingEdits}
          marketReady={marketReady}
        />
        <div className="workspace-grid" id="workspace">
          <section className="panel portfolio-panel" aria-labelledby="portfolio-title">
            <div className="panel-heading">
              <div className="step-title">
                <span className="step">1</span>
                <h2 id="portfolio-title">What do you hold?</h2>
              </div>
              <span className="badge neutral">Hypothetical</span>
            </div>
            <p className="panel-intro">
              Add each token you hold. Use its total USD value or the number of tokens.
            </p>
            {saveMessage && (
              <div className="portfolio-feedback" role="status">
                <span>{saveMessage}</span>
                {undoPositions && (
                  <button
                    type="button"
                    className="button quiet"
                    onClick={() => {
                      setPositions(undoPositions);
                      setUndoPositions(null);
                      resetAnalysis();
                      setSaveMessage('Your previous holdings have been restored.');
                    }}
                  >
                    Undo
                  </button>
                )}
              </div>
            )}
            <div className="portfolio-summary">
              <span>
                Known portfolio value<strong>{money(report.totalValueUsd, 0)}</strong>
              </span>
              <span>
                {positions.length} {positions.length === 1 ? 'position' : 'positions'}
                <strong className="small-stat">
                  {marketReady ? percent(report.dataCoveragePercent) : '—'}{' '}
                  <small>{marketReady ? 'resolved' : 'awaiting CMC'}</small>
                </strong>
              </span>
            </div>
            <div className="portfolio-table">
              <div className="portfolio-table-head">
                <span>Token / underlying</span>
                <span>Issuer / token price</span>
                <span>Position value</span>
                <span />
              </div>
              {positions.map((p) => (
                <PositionRow
                  key={p.positionId}
                  position={p}
                  catalog={catalog}
                  valuedUsd={
                    valuedPositions.find((v) => v.positionId === p.positionId)?.valueUsd ?? null
                  }
                  onEdit={editPosition}
                  onRemove={() => {
                    setUndoPositions(positions.map((r) => ({ ...r })));
                    setPositions((rows) => rows.filter((r) => r.positionId !== p.positionId));
                    resetAnalysis();
                    setSaveMessage('Holding removed. Use Undo to restore it.');
                  }}
                />
              ))}
              {!positions.length && (
                <div className="empty-portfolio">
                  <Layers3 size={31} />
                  <h3>Your first comparison starts here.</h3>
                  <p>
                    Add your holdings, or try a $10,000 sample with NVIDIA, Tesla and gold. Sample
                    amounts are hypothetical; token data comes from CoinMarketCap.
                  </p>
                  <button
                    className="button secondary"
                    data-testid="try-example"
                    onClick={() => loadExample('ai')}
                    disabled={!ready || !marketReady}
                  >
                    Try a sample portfolio <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </div>
            <div className="portfolio-actions">
              <button
                className="button quiet"
                disabled={!marketReady}
                aria-expanded={adding}
                onClick={() => {
                  setAdding(!adding);
                  setPortfolioError(null);
                }}
              >
                <Plus size={17} /> Add position
              </button>
              {positions.length > 0 && (
                <button
                  className="button quiet muted"
                  onClick={() => {
                    setUndoPositions(positions.map((r) => ({ ...r })));
                    setPositions([]);
                    resetAnalysis();
                    setSaveMessage('Portfolio cleared. Use Undo to restore your holdings.');
                  }}
                >
                  Clear portfolio
                </button>
              )}
            </div>
            {adding && (
              <form className="add-form" onSubmit={addPosition}>
                <div className="form-heading">
                  <h3>Add a token position</h3>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label="Close add position"
                    onClick={() => setAdding(false)}
                  >
                    <X size={16} />
                  </button>
                </div>
                <TokenPicker
                  catalog={catalog}
                  value={addToken}
                  onChange={setAddToken}
                  label="Position token"
                />
                <label htmlFor="position-input-mode">Position input mode</label>
                <select
                  id="position-input-mode"
                  value={inputMode}
                  onChange={(e) => setInputMode(e.target.value as 'usd' | 'quantity')}
                >
                  <option value="usd">Total value in USD</option>
                  <option value="quantity">Number of tokens</option>
                </select>
                <label htmlFor="add-value">
                  {inputMode === 'usd' ? 'Position value (USD)' : 'Token quantity'}
                </label>
                <input
                  id="add-value"
                  inputMode="decimal"
                  type="number"
                  min="0.01"
                  max="1000000000000"
                  step="any"
                  required
                  value={addAmount}
                  onChange={(e) => setAddAmount(e.target.value)}
                />
                <p className="field-help">
                  {inputMode === 'usd'
                    ? 'Enter the whole position’s value. For tokens worth $1,000 in total, enter 1000.'
                    : 'Enter how many tokens you hold. We multiply by the current price of this specific token. A missing or old quote cannot be used.'}
                </p>
                <button className="button primary" type="submit">
                  <Plus size={16} /> Add to portfolio
                </button>
              </form>
            )}
            {portfolioError && (
              <p className="error-message" role="alert">
                {portfolioError}
              </p>
            )}
            <div className="panel-footnote">
              <Check size={14} />
              <span>
                {notice ||
                  'Saved in this browser. Your holdings are sent to DeepSeek only if you request an AI explanation.'}
              </span>
            </div>
          </section>
          <section id="trade-panel" className="panel trade-panel" aria-labelledby="trade-title">
            <div className="panel-heading">
              <div className="step-title">
                <span className="step">2</span>
                <h2 id="trade-title">What would you change?</h2>
              </div>
              <ArrowUpRight size={18} className="muted" />
            </div>
            <p className="panel-intro">
              Try a purchase or switch. This only compares scenarios; it never executes a trade.
            </p>
            <form onSubmit={analyze}>
              <div className="segmented" aria-label="Transaction mode">
                <button
                  type="button"
                  aria-pressed={mode === 'add'}
                  className={mode === 'add' ? 'selected' : ''}
                  onClick={() => {
                    setMode('add');
                    setTradeError(null);
                  }}
                >
                  Add new money
                </button>
                <button
                  type="button"
                  aria-pressed={mode === 'replace'}
                  className={mode === 'replace' ? 'selected' : ''}
                  onClick={() => {
                    setMode('replace');
                    setTradeError(null);
                    if (!positions.some((p) => p.positionId === sourceId))
                      setSourceId(positions[0]?.positionId || '');
                  }}
                >
                  Switch a holding
                </button>
              </div>
              {mode === 'replace' && (
                <div className="source-select">
                  <label htmlFor="source-position">Position to reduce</label>
                  <select
                    id="source-position"
                    value={sourceId}
                    onChange={(e) => setSourceId(e.target.value)}
                    required
                  >
                    <option value="" disabled>
                      Select a source position
                    </option>
                    {valuedPositions.map((p) => (
                      <option key={p.positionId} value={p.positionId}>
                        {catalog.tokens.find((t) => t.cryptoId === p.cryptoId)?.symbol ||
                          p.cryptoId}{' '}
                        · {money(p.valueUsd)}
                      </option>
                    ))}
                  </select>
                  <p className="field-help">
                    Available: {money(sourcePosition?.valueUsd || 0)}. Total portfolio value stays
                    unchanged.
                  </p>
                </div>
              )}
              <TokenPicker
                catalog={catalog}
                value={selectedToken}
                onChange={(id) => {
                  setSelectedToken(id);
                  setTradeError(null);
                }}
                label="Proposed token"
              />
              {token && (
                <div className="selected-token">
                  <div className="token-monogram">{selectedAsset?.symbol.slice(0, 1) || '?'}</div>
                  <div>
                    <strong>{token.symbol}</strong>
                    <span>
                      {selectedAsset?.name} · {token.issuerName || 'Unknown issuer'}
                    </span>
                  </div>
                  <span
                    className={
                      token.exposureSupportStatus === 'unsupported'
                        ? 'support-warning'
                        : 'support-label'
                    }
                  >
                    {token.exposureSupportStatus === 'unsupported'
                      ? 'Unreviewed'
                      : token.exposureSupportStatus === 'etf'
                        ? 'ETF'
                        : 'Direct'}
                  </span>
                </div>
              )}
              <label htmlFor="trade-amount">
                {mode === 'add' ? 'New capital' : 'Amount to replace'} (USD)
              </label>
              <div className="amount-field">
                <span>$</span>
                <input
                  id="trade-amount"
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  max={mode === 'replace' ? sourcePosition?.valueUsd || 0 : 1000000000000}
                  step="any"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  aria-describedby="amount-help"
                />
              </div>
              <p id="amount-help" className="field-help">
                {mode === 'add'
                  ? 'Added to your current portfolio. No trading fees assumed.'
                  : 'Removed from the source and added to the proposed token.'}
              </p>
              {tradeError && (
                <p className="error-message" role="alert">
                  {tradeError}
                </p>
              )}
              {analysis?.error && (
                <p className="error-message" role="alert">
                  {analysis.error}
                </p>
              )}
              {token &&
                Number(amount) > 0 &&
                Number.isFinite(Number(amount)) &&
                Number(amount) <= (mode === 'replace' ? sourcePosition?.valueUsd || 0 : 1e12) && (
                  <p className="trade-preview">
                    {mode === 'add' ? (
                      <>
                        You would add <strong>{money(Number(amount))}</strong> of{' '}
                        <strong>{token.symbol}</strong>. Your known portfolio value would become{' '}
                        <strong>{money(report.totalValueUsd + Number(amount))}</strong>.
                      </>
                    ) : (
                      <>
                        You would move <strong>{money(Number(amount))}</strong> into{' '}
                        <strong>{token.symbol}</strong>. Your known portfolio value would stay{' '}
                        <strong>{money(report.totalValueUsd)}</strong>.
                      </>
                    )}
                  </p>
                )}
              <button
                data-testid="compare-trade"
                className="button primary analyze-button"
                type="submit"
                disabled={!marketReady || !positions.length || !token}
              >
                {loading ? <Loader2 size={17} className="spin" /> : <Layers3 size={17} />}{' '}
                {pendingEdits ? 'Update comparison' : 'Compare before & after'}{' '}
                <ArrowRight size={17} />
              </button>
              <p className="trade-disclaimer">Simulation only. No trade is executed.</p>
            </form>
          </section>
        </div>
        {pendingEdits && (
          <div className="notice" role="status">
            Trade inputs changed. Select “Update comparison” to refresh the results below.
          </div>
        )}
        <details className="advanced-portfolio">
          <summary>Explore portfolio counts and concentration</summary>
          <div className="portfolio-dimensions">
            <span>
              <strong>{marketReady ? report.tokenAllocation.length : '—'}</strong> token wrappers
            </span>
            <span>
              <strong>{marketReady ? report.uniqueUnderlyingCount : '—'}</strong> reference assets
            </span>
            <span>
              <strong>{marketReady ? report.uniqueIssuerCount : '—'}</strong> known issuers
            </span>
            <span>
              Known underlying HHI{' '}
              <strong>
                {marketReady ? report.concentration.knownUnderlyingHhi.toFixed(4) : '—'}
              </strong>
            </span>
            <span className="field-help">
              HHI uses squared fractional weights. Unresolved exposure is excluded without
              renormalizing; this is not a risk score.
            </span>
          </div>
        </details>
        {analysis?.result ? (
          <Comparison result={analysis.result} catalog={catalog} />
        ) : (
          <section className="awaiting-analysis">
            <div className="step-title">
              <span className="step">3</span>
              <h2>Your comparison appears here</h2>
            </div>
            <p>Add your holdings, choose a proposed trade, then select “Compare before & after.”</p>
          </section>
        )}
        {analysis?.result && trade && !pendingEdits && (
          <AnalystPanel
            key={JSON.stringify({ positions, trade, timestamp: catalog.responseTimestamp })}
            positions={positions}
            trade={trade}
          />
        )}
        {marketReady && <IdentityMap positions={valuedPositions} catalog={catalog} />}
        {marketReady && <Explorer report={report} />}
        {marketReady && report.warnings.length > 0 && (
          <details className="warnings">
            <summary>Data coverage & calculation limitations ({report.warnings.length})</summary>
            <ul>
              {report.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </details>
        )}
        <EvidencePanel catalog={catalog} report={report} />
        <footer className="site-footer">
          <div>
            <a className="wordmark" href="#top">
              <ShieldCheck size={20} />
              <span>
                exposure<span className="brand-light">guard</span>
              </span>
            </a>
            <span>See the exposure behind every token.</span>
          </div>
          <p>
            Exposure Guard provides informational estimates of economic exposure. It does not
            establish legal ownership, evaluate every investment risk, or provide personalized
            investment advice.
          </p>
          <div className="footer-bottom">
            <a href="https://coinmarketcap.com" target="_blank" rel="noreferrer">
              Data provided by CoinMarketCap.com
            </a>
            <span>Build with CMC · Real World Assets</span>
            <a href="/methodology">
              Methodology <ArrowUpRight size={12} />
            </a>
          </div>
        </footer>
      </main>
    </>
  );
}
function PositionRow({
  position,
  catalog,
  onEdit,
  onRemove,
  valuedUsd,
}: {
  position: PortfolioPosition;
  catalog: Catalog;
  onEdit: (id: string, value: string) => void;
  onRemove: () => void;
  valuedUsd: number | null;
}) {
  const token = catalog.tokens.find((t) => t.cryptoId === position.cryptoId);
  const asset = catalog.assets.find((a) => a.rwaId === position.rwaId);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  return (
    <div className="position-row">
      <div
        className={`token-monogram ${asset?.symbol === 'GOLD' ? 'gold' : asset?.symbol === 'SPY' ? 'blue' : ''}`}
      >
        {asset?.symbol === 'GOLD' ? 'Au' : asset?.symbol.slice(0, 1) || '?'}
      </div>
      <div className="position-token">
        <strong>{token?.symbol || `Token #${position.cryptoId}`}</strong>
        <span>{asset?.symbol || 'Unresolved mapping'}</span>
      </div>
      <div className="position-issuer">
        <span>{token?.issuerName || 'Unknown issuer'}</span>
        <small>
          Ref. {token?.marketPriceUsd == null ? 'unavailable' : money(token.marketPriceUsd)}
        </small>
      </div>
      <div className="position-value">
        <label
          className="sr-only"
          htmlFor={`value-${position.positionId}`}
        >{`${position.inputMode === 'quantity' ? 'Quantity' : 'USD value'} for ${token?.symbol || position.cryptoId}`}</label>
        <input
          id={`value-${position.positionId}`}
          aria-label={`${position.inputMode === 'quantity' ? 'Quantity' : 'USD value'} for ${token?.symbol || position.cryptoId}`}
          type="number"
          inputMode="decimal"
          min="0"
          max="1000000000000"
          step="any"
          value={
            editing
              ? draft
              : position.inputMode === 'quantity'
                ? position.quantity
                : position.valueUsd
          }
          onFocus={() => {
            setEditing(true);
            setDraft(
              String(position.inputMode === 'quantity' ? position.quantity : position.valueUsd),
            );
          }}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => {
            onEdit(position.positionId, draft);
            setEditing(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur();
          }}
        />
        <span>{position.inputMode === 'quantity' ? 'QTY' : 'USD'}</span>
        {position.inputMode === 'quantity' && (
          <small className="quantity-valuation">
            {valuedUsd === null ? 'Valuation unavailable' : money(valuedUsd)}
          </small>
        )}
      </div>
      <button
        className="icon-button"
        aria-label={`Remove ${token?.symbol || position.cryptoId}`}
        onClick={onRemove}
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
