'use client';
import { useCallback, useEffect, useRef, useState, type SetStateAction } from 'react';
import type { PortfolioPosition } from '@/lib/exposure/types';
import { portfolioSchema } from '@/lib/exposure/validation';
const storageKey = 'exposure-guard:portfolio:v1';
const nameKey = 'exposure-guard:portfolio-name:v1';
export type PortfolioName = 'Starter portfolio' | 'ETF portfolio' | 'Saved portfolio' | 'Portfolio';

export function usePortfolio() {
  const [positions, setPositionState] = useState<PortfolioPosition[]>([]);
  const [portfolioName, setPortfolioName] = useState<PortfolioName>('Portfolio');
  const [ready, setReady] = useState(false);
  const [shouldPersist, setShouldPersist] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const canInitialize = useRef(false);
  const storageReadable = useRef(true);
  useEffect(() => {
    let active = true;
    // Hydrate browser storage after the server snapshot; finish before any network response can initialize it.
    queueMicrotask(() => {
      if (!active) return;

      let raw: string | null;
      try {
        raw = localStorage.getItem(storageKey);
      } catch {
        // Never write over inaccessible saved data. An in-memory starter can still be used.
        storageReadable.current = false;
        canInitialize.current = true;
        setNotice('Saved holdings could not be read. Changes will stay in this session.');
        setReady(true);
        return;
      }
      canInitialize.current = raw === null;
      if (raw !== null) {
        let decoded: unknown;
        try {
          decoded = JSON.parse(raw);
        } catch {
          decoded = undefined;
        }
        const parsed = portfolioSchema.safeParse(decoded);
        // Synchronize browser-owned state after hydration; an explicitly saved [] is preserved.
        if (parsed.success) setPositionState(parsed.data);
        else
          setNotice(
            'Saved holdings could not be restored. You can reset the portfolio or add holdings.',
          );
        let name: string | null = null;
        try {
          name = localStorage.getItem(nameKey);
        } catch {
          /* Names are optional metadata. */
        }
        setPortfolioName(
          name === 'Starter portfolio' || name === 'ETF portfolio' || name === 'Portfolio'
            ? name
            : 'Saved portfolio',
        );
      }
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);
  const setPositions = useCallback((next: SetStateAction<PortfolioPosition[]>) => {
    canInitialize.current = false;
    if (storageReadable.current) setNotice(null);
    setPositionState(next);
    setShouldPersist(true);
  }, []);
  const initializeStarter = useCallback((next: PortfolioPosition[]) => {
    if (!canInitialize.current) return false;
    canInitialize.current = false;
    setPositionState(next);
    setPortfolioName('Starter portfolio');
    setShouldPersist(true);
    return true;
  }, []);
  useEffect(() => {
    if (!ready || !shouldPersist || !storageReadable.current) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(positions));
      localStorage.setItem(nameKey, portfolioName);
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setNotice('Changes could not be saved. This session works, but refreshing may lose edits.');
    }
  }, [positions, portfolioName, ready, shouldPersist]);
  return {
    positions,
    setPositions,
    portfolioName,
    setPortfolioName,
    initializeStarter,
    ready,
    notice,
  };
}
