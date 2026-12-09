'use client';
import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { requireRealCatalog, unavailableCatalog } from '@/lib/cmc/catalog';
import type { Catalog } from '@/lib/exposure/types';
function useCatalogState() {
  const [catalog, setCatalog] = useState<Catalog>(unavailableCatalog);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clock, setClock] = useState(0);
  const [nonce, setNonce] = useState(0);
  const refresh = useCallback(() => setNonce((n) => n + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    async function load() {
      if (pending) return;
      pending = true;
      setLoading(true);
      try {
        const response = await fetch('/api/quotes', {
          cache: 'no-store',
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(90000)]),
        });
        if (!response.ok) throw new Error('CMC_UNAVAILABLE');
        const verified = requireRealCatalog(await response.json());
        if (!controller.signal.aborted) {
          setCatalog(verified);
          setError(null);
        }
      } catch {
        if (!controller.signal.aborted)
          setError(
            'The latest CMC refresh failed. A recent verified snapshot can still be used until it expires.',
          );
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
  }, [nonce]);
  const marketReady = useMemo(() => {
    if (!clock) return false;
    try {
      requireRealCatalog(catalog, clock);
      return true;
    } catch {
      return false;
    }
  }, [catalog, clock]);
  return { catalog, loading, error, clock, marketReady, refresh };
}
const MarketContext = createContext<ReturnType<typeof useCatalogState> | null>(null);
export function MarketProvider({ children }: { children: React.ReactNode }) {
  return <MarketContext.Provider value={useCatalogState()}>{children}</MarketContext.Provider>;
}
export function useMarketCatalog() {
  const context = useContext(MarketContext);
  if (!context) throw new Error('MarketProvider is required');
  return context;
}
