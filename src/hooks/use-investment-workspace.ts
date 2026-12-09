'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { usePortfolio, type PortfolioName } from './use-portfolio';
import { requireRealCatalog, unavailableCatalog } from '@/lib/cmc/catalog';
import type { Catalog, PortfolioPosition } from '@/lib/exposure/types';
import { resolveStarterPortfolio } from '@/data/starter';
import { examplePositions } from '@/data/examples';
import { valuePositions } from '@/lib/exposure/valuation';
import { analyzePortfolio } from '@/lib/exposure/engine';
import { simulateTrade, type Trade } from '@/lib/exposure/simulation';
import { readUsd } from '@/lib/exposure/validation';
import { compositions } from '@/lib/etf/registry';

export function useInvestmentWorkspace() {
  const portfolio = usePortfolio();
  const { positions, setPositions, portfolioName, setPortfolioName, initializeStarter } = portfolio;
  const [catalog, setCatalog] = useState<Catalog>(unavailableCatalog);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const [clock, setClock] = useState(0);
  const [selectedToken, setSelectedToken] = useState(38093);
  const [amount, setAmount] = useState('2000');
  const [mode, setMode] = useState<'add' | 'replace'>('add');
  const [sourceId, setSourceId] = useState('');
  const [includeAi, setIncludeAi] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);
  const [submission, setSubmission] = useState<{
    key: string;
    id: number;
    includeAi: boolean;
  } | null>(null);
  const sequence = useRef(0);
  const [undo, setUndo] = useState<{ positions: PortfolioPosition[]; name: PortfolioName } | null>(
    null,
  );
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    async function load() {
      if (pending) return;
      pending = true;
      setLoading(true);
      setSubmission(null);
      try {
        const response = await fetch('/api/quotes', {
          cache: 'no-store',
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(35000)]),
        });
        const data = await response.json();
        if (!response.ok) throw new Error('Market data unavailable');
        const verified = requireRealCatalog(data);
        if (controller.signal.aborted) return;
        const starter = resolveStarterPortfolio(verified);
        if (starter && initializeStarter(starter.positions)) {
          setSelectedToken(starter.proposedCryptoId);
          setSourceId(starter.sourcePositionId);
        }
        setCatalog(verified);
      } catch {
        if (!controller.signal.aborted) setCatalog(unavailableCatalog);
      } finally {
        pending = false;
        if (!controller.signal.aborted) {
          setClock(Date.now());
          setLoading(false);
        }
      }
    }
    void load();
    const timer = setInterval(() => void load(), 300000);
    const ticker = setInterval(() => setClock(Date.now()), 60000);
    return () => {
      controller.abort();
      clearInterval(timer);
      clearInterval(ticker);
    };
  }, [refresh, initializeStarter]);
  const marketReady = useMemo(() => {
    if (loading || !clock) return false;
    try {
      requireRealCatalog(catalog, clock);
      return true;
    } catch {
      return false;
    }
  }, [catalog, loading, clock]);
  const valuation = useMemo(
    () => valuePositions(positions, catalog, clock),
    [positions, catalog, clock],
  );
  const report = useMemo(
    () => analyzePortfolio(valuation.positions, catalog.tokens, catalog.assets, compositions),
    [valuation, catalog],
  );
  const proposal = useMemo(() => {
    if (!marketReady || !valuation.positions.length)
      return { trade: null, result: null, error: null };
    try {
      const trade: Trade = {
        mode,
        cryptoId: selectedToken,
        amountUsd: readUsd(amount, true),
        ...(mode === 'replace'
          ? {
              sourcePositionId: valuation.positions.some((p) => p.positionId === sourceId)
                ? sourceId
                : valuation.positions[0].positionId,
            }
          : {}),
      };
      return {
        trade,
        result: simulateTrade(
          valuation.positions,
          trade,
          catalog.tokens,
          catalog.assets,
          compositions,
        ),
        error: null,
      };
    } catch (e) {
      return {
        trade: null,
        result: null,
        error:
          e instanceof Error && !e.message.startsWith('[')
            ? e.message
            : 'Enter a valid investment amount.',
      };
    }
  }, [amount, selectedToken, mode, sourceId, marketReady, valuation, catalog]);
  const scenarioKey = JSON.stringify({
    positions,
    trade: proposal.trade,
    timestamp: catalog.responseTimestamp,
  });
  const currentSubmission = submission?.key === scenarioKey ? submission : null;
  function invalidate() {
    setSubmission(null);
    setError(null);
  }
  function changeToken(id: number) {
    invalidate();
    setSelectedToken(id);
  }
  function changeAmount(value: string) {
    invalidate();
    setAmount(value);
  }
  function changeMode(value: 'add' | 'replace') {
    invalidate();
    setMode(value);
  }
  function changeSource(value: string) {
    invalidate();
    setSourceId(value);
  }
  function commit(next: PortfolioPosition[], name = portfolioName, feedback = 'Portfolio saved.') {
    setUndo({ positions: positions.map((p) => ({ ...p })), name: portfolioName });
    setPositions(next);
    setPortfolioName(name);
    setMessage(feedback);
    invalidate();
  }
  function reset(kind: 'starter' | 'etf' = 'starter') {
    if (!marketReady) return;
    const starter = resolveStarterPortfolio(catalog);
    const next = kind === 'starter' ? starter?.positions : examplePositions;
    if (
      !next?.length ||
      next.some(
        (p) => !catalog.tokens.some((t) => t.cryptoId === p.cryptoId && t.rwaId === p.rwaId),
      )
    ) {
      setError('This portfolio needs current supported market data.');
      return;
    }
    commit(
      next.map((p) => ({ ...p })),
      kind === 'starter' ? 'Starter portfolio' : 'ETF portfolio',
      'Portfolio reset.',
    );
    setSelectedToken(starter?.proposedCryptoId || 38093);
    setAmount('2000');
    setMode('add');
    setSourceId(next[0].positionId);
    setAnalyzed(false);
  }
  function edit(positionId: string, input: string) {
    try {
      const current = positions.find((p) => p.positionId === positionId);
      if (!current) return;
      const value = readUsd(input, current.inputMode === 'quantity');
      if (value === (current.inputMode === 'quantity' ? current.quantity : current.valueUsd))
        return;
      commit(
        positions.map((p) =>
          p.positionId === positionId
            ? { ...p, ...(p.inputMode === 'quantity' ? { quantity: value } : { valueUsd: value }) }
            : p,
        ),
      );
    } catch {
      setError('Enter a valid holding value between zero and one trillion.');
    }
  }
  function add(cryptoId: number, input: string, inputMode: 'usd' | 'quantity') {
    if (!marketReady) throw new Error('Retry market data before adding a holding.');
    if (positions.length >= 100) throw new Error('A portfolio supports up to 100 holdings.');
    const token = catalog.tokens.find((t) => t.cryptoId === cryptoId);
    if (!token) throw new Error('Choose an available token.');
    const value = readUsd(input, true);
    const next: PortfolioPosition = {
      positionId: crypto.randomUUID(),
      cryptoId,
      rwaId: token.rwaId,
      valueUsd: inputMode === 'usd' ? value : 0,
      inputMode,
      ...(inputMode === 'quantity' ? { quantity: value } : {}),
    };
    const resolved = valuePositions([next], catalog);
    if (resolved.unresolved.length) throw new Error(resolved.unresolved[0].reason);
    commit([...positions, resolved.positions[0]], portfolioName, 'Holding added.');
  }
  return {
    ...portfolio,
    catalog,
    loading,
    marketReady,
    clock,
    valuation,
    report,
    proposal,
    selectedToken,
    amount,
    mode,
    sourceId,
    includeAi,
    setIncludeAi,
    analyzed,
    currentSubmission,
    scenarioKey,
    message,
    error,
    changeToken,
    changeAmount,
    changeMode,
    changeSource,
    reset,
    edit,
    add,
    refresh: () => setRefresh((n) => n + 1),
    remove: (id: string) =>
      commit(
        positions.filter((p) => p.positionId !== id),
        portfolioName,
        'Holding removed.',
      ),
    clear: () => commit([], 'Portfolio', 'Portfolio cleared.'),
    canUndo: !!undo,
    undo: () => {
      if (!undo) return;
      setPositions(undo.positions);
      setPortfolioName(undo.name);
      setUndo(null);
      setMessage('Previous holdings restored.');
      invalidate();
    },
    submit: () => {
      if (!proposal.result || !proposal.trade) return;
      setAnalyzed(true);
      setSubmission({ key: scenarioKey, id: ++sequence.current, includeAi });
      setError(null);
    },
  };
}
export type InvestmentWorkspace = ReturnType<typeof useInvestmentWorkspace>;
