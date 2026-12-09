'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleHelp,
  Database,
  Layers3,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { examplePositions } from '@/data/examples';
import { resolveStarterPortfolio } from '@/data/starter';
import { requireRealCatalog, unavailableCatalog } from '@/lib/cmc/catalog';
import type { Catalog, PortfolioPosition } from '@/lib/exposure/types';
import { analyzePortfolio } from '@/lib/exposure/engine';
import { simulateTrade, type Trade } from '@/lib/exposure/simulation';
import { readUsd } from '@/lib/exposure/validation';
import { compositions } from '@/lib/etf/registry';
import { dateTime, money, percent } from '@/lib/formatting';
import { usePortfolio, type PortfolioName } from '@/hooks/use-portfolio';
import { TokenPicker } from './ui/token-picker';
import { Comparison, DetailedComparison } from './exposure/comparison';
import { Explorer } from './exposure/explorer';
import { EvidencePanel } from './evidence/evidence-panel';
import { AnalystPanel } from './ai/analyst-panel';
import { IdentityMap } from './exposure/identity-map';
import { valuePositions } from '@/lib/exposure/valuation';

export function Workspace() {
  const {
    positions,
    setPositions,
    portfolioName,
    setPortfolioName,
    initializeStarter,
    ready,
    notice,
  } = usePortfolio();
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
  const [undoName, setUndoName] = useState<PortfolioName>('Portfolio');
  const [includeAi, setIncludeAi] = useState(false);
  const [aiRun, setAiRun] = useState<{ id: number; key: string } | null>(null);
  const analysisCounter = useRef(0);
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
      setAiRun(null);
      setLoading(true);
      await fetch('/api/quotes', {
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(35000)]),
        cache: 'no-store',
      })
        .then(async (r) => {
          const body = await r.json();
          if (!r.ok) throw new Error(body.error || 'Market data is unavailable.');
          const verified = requireRealCatalog(body);
          const starter = resolveStarterPortfolio(verified);
          if (starter && initializeStarter(starter.positions)) {
            setSelectedToken(starter.proposedCryptoId);
            setSourceId(starter.sourcePositionId);
          }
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
  }, [refreshKey, initializeStarter]);
  function resetAnalysis() {
    setTrade(null);
    setTradeError(null);
    setAiRun(null);
  }
  function rememberUndo() {
    setUndoPositions(positions.map((position) => ({ ...position })));
    setUndoName(portfolioName);
  }
  function loadExample(kind: 'etf' | 'ai' = 'etf') {
    const starter = kind === 'ai' ? resolveStarterPortfolio(catalog) : null;
    const example = kind === 'ai' ? starter?.positions || [] : examplePositions;
    if (
      !marketReady ||
      !example.length ||
      example.some(
        (p) => !catalog.tokens.some((t) => t.cryptoId === p.cryptoId && t.rwaId === p.rwaId),
      )
    ) {
      setPortfolioError(
        'This portfolio requires current asset data. Refresh market data to continue.',
      );
      return;
    }
    rememberUndo();
    setPositions(example.map((p) => ({ ...p })));
    setPortfolioName(kind === 'ai' ? 'Starter portfolio' : 'ETF portfolio');
    setMode('add');
    setAiRun(null);
    setSelectedToken(starter?.proposedCryptoId || 38093);
    setSourceId(starter?.sourcePositionId || 'example-nvidia');
    setAmount('2000');
    resetAnalysis();
    setPortfolioError(null);
    setSaveMessage('Portfolio reset. Undo restores your previous holdings.');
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
      rememberUndo();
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
      rememberUndo();
      setAiRun(null);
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
      setAiRun(
        includeAi
          ? {
              id: ++analysisCounter.current,
              key: JSON.stringify({
                positions,
                trade: proposal,
                timestamp: catalog.responseTimestamp,
              }),
            }
          : null,
      );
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
  const analysisKey = JSON.stringify({ positions, trade, timestamp: catalog.responseTimestamp });
  function showDataSources() {
    const details = document.getElementById('detailed-analysis') as HTMLDetailsElement | null;
    if (details) details.open = true;
    const evidence = document.querySelector('#evidence > details') as HTMLDetailsElement | null;
    if (evidence) evidence.open = true;
  }
  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Exposure Guard home">
          <span className="brand-mark">
            <ShieldCheck size={23} />
          </span>
          <span>
            exposure<span className="brand-light">guard</span>
          </span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#workspace" className="active">
            Workspace
          </a>
          <a href="#evidence" onClick={showDataSources}>
            Data sources
          </a>
        </nav>
        <a className="method-link" href="/guide" target="_blank" rel="noreferrer">
          <CircleHelp size={16} /> Help <ArrowRight size={13} />
        </a>
      </header>
      <main id="main-content" className="page-wrap">
        <section className="workspace-intro" id="top">
          <h1>Portfolio exposure</h1>
          <p>See how an investment changes the assets and issuers in your portfolio.</p>
        </section>
        <div className="data-strip">
          <span role="status">
            <span
              className={`status-dot ${loading ? 'loading' : !marketReady ? 'unavailable' : ''}`}
            />
            {loading
              ? 'Connecting to CoinMarketCap…'
              : !marketReady
                ? 'Market data unavailable'
                : `${catalog.state === 'live' ? 'Market data' : 'Cached market data'} · CoinMarketCap`}
          </span>
          <span>
            {catalog.retrievedAt
              ? `${dateTime(catalog.retrievedAt)} · ${age} min ago`
              : 'Waiting for current market data'}
          </span>
          <a href="#evidence" onClick={showDataSources}>
            Data sources <ArrowUpRight size={13} />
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
          </div>
        )}
        {stale && ['live', 'cached'].includes(catalog.state) && (
          <div className="notice" role="status">
            Some reference prices are over fifteen minutes old. Quantity values require a current
            quote.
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
        <div className="workspace-grid" id="workspace">
          <section className="panel portfolio-panel" aria-labelledby="portfolio-title">
            <div className="panel-heading">
              <div className="step-title">
                <div>
                  <h2 id="portfolio-title">Portfolio</h2>
                  <p className="portfolio-name">{portfolioName}</p>
                </div>
              </div>
              <button
                type="button"
                className="button secondary example-button"
                data-testid="try-example"
                disabled={!ready || !marketReady}
                onClick={() => loadExample('ai')}
              >
                Reset portfolio
              </button>
            </div>
            {saveMessage && (
              <div className="portfolio-feedback" role="status">
                <span>{saveMessage}</span>
                {undoPositions && (
                  <button
                    type="button"
                    className="button quiet"
                    onClick={() => {
                      setPositions(undoPositions);
                      setPortfolioName(undoName);
                      setUndoPositions(null);
                      resetAnalysis();
                      setSaveMessage('Portfolio restored.');
                    }}
                  >
                    Undo
                  </button>
                )}
              </div>
            )}
            <div className="portfolio-summary">
              <span>
                Portfolio value<strong>{money(report.totalValueUsd, 0)}</strong>
              </span>
              <span>
                {positions.length} {positions.length === 1 ? 'position' : 'positions'}
                {positions.length > 0 && (
                  <strong className="small-stat">
                    {marketReady ? percent(report.dataCoveragePercent) : '—'}{' '}
                    <small>{marketReady ? 'mapped' : 'awaiting prices'}</small>
                  </strong>
                )}
              </span>
            </div>
            <div className="portfolio-table">
              <div className="portfolio-table-head">
                <span>Token / asset</span>
                <span>Issuer / price</span>
                <span>Holding value</span>
                <span />
              </div>
              {loading && !positions.length && (
                <div className="holding-skeletons" aria-hidden="true">
                  {[0, 1, 2].map((row) => (
                    <div key={row}>
                      <span />
                      <span />
                      <span />
                    </div>
                  ))}
                </div>
              )}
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
                    rememberUndo();
                    setPositions((rows) => rows.filter((r) => r.positionId !== p.positionId));
                    resetAnalysis();
                    setSaveMessage('Holding removed. Use Undo to restore it.');
                  }}
                />
              ))}
              {!positions.length && !loading && (
                <div className="empty-portfolio">
                  <Layers3 size={31} />
                  <h3>Add your holdings.</h3>
                  <p>
                    Choose Add holding to build your portfolio, or Reset portfolio to restore the
                    starter holdings.
                  </p>
                </div>
              )}
            </div>
            <div className="portfolio-actions">
              <button
                className="button quiet"
                data-testid="build-portfolio"
                disabled={!marketReady}
                aria-expanded={adding}
                onClick={() => {
                  setAdding(!adding);
                  setPortfolioError(null);
                }}
              >
                <Plus size={17} /> Add holding
              </button>
              {positions.length > 0 && (
                <button
                  className="button quiet muted"
                  onClick={() => {
                    rememberUndo();
                    setPositions([]);
                    setPortfolioName('Portfolio');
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
                  <h3>Add holding</h3>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label="Close add holding"
                    onClick={() => setAdding(false)}
                  >
                    <X size={16} />
                  </button>
                </div>
                <TokenPicker
                  catalog={catalog}
                  value={addToken}
                  onChange={setAddToken}
                  label="Token you own"
                />
                <label htmlFor="position-input-mode">Value or quantity</label>
                <select
                  id="position-input-mode"
                  value={inputMode}
                  onChange={(e) => setInputMode(e.target.value as 'usd' | 'quantity')}
                >
                  <option value="usd">Total value in USD</option>
                  <option value="quantity">Number of tokens</option>
                </select>
                <label htmlFor="add-value">
                  {inputMode === 'usd' ? 'Holding value (USD)' : 'Number of tokens'}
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
                <button className="button secondary" data-testid="save-holding" type="submit">
                  <Plus size={16} /> Save holding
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
              <span>{notice || 'Saved on this device.'}</span>
            </div>
          </section>
          <section id="trade-panel" className="panel trade-panel" aria-labelledby="trade-title">
            <div className="panel-heading">
              <div className="step-title">
                <h2 id="trade-title">Your next investment</h2>
              </div>
            </div>
            <form onSubmit={analyze}>
              <div className="segmented" aria-label="Transaction mode">
                <button
                  type="button"
                  aria-pressed={mode === 'add'}
                  className={mode === 'add' ? 'selected' : ''}
                  onClick={() => {
                    setMode('add');
                    setAiRun(null);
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
                    setAiRun(null);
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
                    onChange={(e) => {
                      setSourceId(e.target.value);
                      setAiRun(null);
                    }}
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
                  setAiRun(null);
                  setTradeError(null);
                }}
                label="Proposed token"
              />
              {token?.exposureSupportStatus === 'unsupported' && (
                <p className="field-help">
                  This instrument’s payoff has not been reviewed. Its underlying exposure remains
                  unresolved.
                </p>
              )}
              {token?.exposureSupportStatus === 'etf' && (
                <p className="field-help">This fund uses a partial, dated holdings snapshot.</p>
              )}
              <label htmlFor="trade-amount">
                {mode === 'add' ? 'Investment amount' : 'Amount to switch'} (USD)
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
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setAiRun(null);
                  }}
                />
              </div>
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
              <label className="analysis-ai-consent">
                <input
                  type="checkbox"
                  data-testid="include-ai"
                  checked={includeAi}
                  onChange={(e) => {
                    setIncludeAi(e.target.checked);
                    if (!e.target.checked) setAiRun(null);
                  }}
                />
                <span>
                  Include investment insights{' '}
                  <small>
                    Optional. Sends this hypothetical portfolio and comparison to DeepSeek when you
                    select Analyze investment.
                  </small>
                </span>
              </label>
              <button
                data-testid="compare-trade"
                className="button primary analyze-button"
                type="submit"
                disabled={!marketReady || !positions.length || !token}
              >
                {loading ? <Loader2 size={17} className="spin" /> : <Layers3 size={17} />} Analyze
                investment <ArrowRight size={17} />
              </button>
              <p className="trade-disclaimer">Hypothetical investment. No trade is executed.</p>
            </form>
          </section>
        </div>
        {pendingEdits && (
          <div className="notice" role="status">
            Trade inputs changed. Select “Analyze investment” again to update the results below.
          </div>
        )}
        {analysis?.result && <Comparison result={analysis.result} catalog={catalog} />}
        {analysis?.result && trade && !pendingEdits && (
          <AnalystPanel
            key={analysisKey}
            autoRequestId={aiRun?.key === analysisKey ? aiRun.id : undefined}
            positions={positions}
            trade={trade}
          />
        )}
        <details id="detailed-analysis" className="detailed-analysis">
          <summary>View details</summary>
          <button
            type="button"
            className="button quiet"
            data-testid="load-etf-example"
            disabled={!ready || !marketReady}
            onClick={() => loadExample('etf')}
          >
            Load ETF portfolio <ArrowRight size={14} />
          </button>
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
          {analysis?.result && <DetailedComparison result={analysis.result} />}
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
        </details>
        <footer className="site-footer">
          <div>
            <a className="wordmark" href="#top">
              <ShieldCheck size={20} />
              <span>
                exposure<span className="brand-light">guard</span>
              </span>
            </a>
          </div>
          <p>
            Informational estimates, not investment advice. Proposed investments are hypothetical;
            no trades are executed.
          </p>
          <div className="footer-bottom">
            <a href="https://coinmarketcap.com" target="_blank" rel="noreferrer">
              Data provided by CoinMarketCap.com
            </a>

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
          Price {token?.marketPriceUsd == null ? 'unavailable' : money(token.marketPriceUsd)}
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
