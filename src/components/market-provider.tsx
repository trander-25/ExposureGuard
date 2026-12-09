'use client';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
  useRef,
} from 'react';
import { requireRealCatalog, unavailableCatalog } from '@/lib/cmc/catalog';
import type { Catalog } from '@/lib/exposure/types';
import { QUOTE_REFRESH_MS } from '@/lib/cmc/freshness';
function useCatalogState() {
  const [catalog, setCatalog] = useState<Catalog>(unavailableCatalog);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clock, setClock] = useState(0);
  const [nonce, setNonce] = useState(0);
  const hasSnapshot = useRef(false);
  const refresh = useCallback(() => setNonce((n) => n + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    let timer: ReturnType<typeof setTimeout>;
    async function startupPause() {
      await new Promise<void>((resolve) => {
        const resume = () => {
          clearTimeout(wait);
          controller.signal.removeEventListener('abort', resume);
          resolve();
        };
        const wait = setTimeout(resume, 5000);
        controller.signal.addEventListener('abort', resume, { once: true });
      });
    }
    async function fetchCatalog() {
      for (let attempt = 0; attempt < 3; attempt++) {
        controller.signal.throwIfAborted();
        let retryable = true;
        try {
          const response = await fetch('/api/quotes', {
            cache: 'no-store',
            signal: AbortSignal.any([
              controller.signal,
              AbortSignal.timeout(attempt === 0 ? 90000 : 15000),
            ]),
          });
          retryable = [502, 503, 504].includes(response.status);
          if (!response.ok) throw new Error('CMC_UNAVAILABLE');
          retryable = false;
          return requireRealCatalog(await response.json());
        } catch (error) {
          if (hasSnapshot.current || !retryable || attempt === 2 || controller.signal.aborted)
            throw error;
          await startupPause();
        }
      }
      throw new Error('CMC_UNAVAILABLE');
    }
    function scheduleNext() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (document.visibilityState === 'visible') void load();
        else scheduleNext();
      }, QUOTE_REFRESH_MS);
    }
    async function load() {
      if (pending) return;
      clearTimeout(timer);
      pending = true;
      setLoading(true);
      try {
        const verified = await fetchCatalog();
        if (!controller.signal.aborted) {
          hasSnapshot.current = true;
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
          scheduleNext();
        }
      }
    }
    void load();
    const foregroundRefresh = () => {
      setClock(Date.now());
      if (document.visibilityState === 'visible') void load();
    };
    const ticker = setInterval(() => setClock(Date.now()), 60000);
    document.addEventListener('visibilitychange', foregroundRefresh);
    window.addEventListener('focus', foregroundRefresh);
    return () => {
      controller.abort();
      clearTimeout(timer);
      clearInterval(ticker);
      document.removeEventListener('visibilitychange', foregroundRefresh);
      window.removeEventListener('focus', foregroundRefresh);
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
